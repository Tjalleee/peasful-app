import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.mjs';
import { createApi } from '../server/api.mjs';
import { boxFor, lockLetter, newCircle, newPair, openLetter } from '../js/circle.js';

const DAY = 86400000, S = `${'A'.repeat(16)}.${'B'.repeat(400)}`, I = (n) => n.toString(16).padStart(16, '0');
function setup() {
  let time = Date.UTC(2027, 0, 10, 12), n = 0; const rung = [], db = openDb(), api = createApi(db, { now: () => time, bell: (x) => rung.push(x) }), ask = (u, method, path, body, q = '') => api.handle({ method, path, body, query: new URLSearchParams(q), token: u?.token ?? '' });
  const person = (name) => { const token = (++n).toString(16).padStart(64, '0'), { id } = ask(null, 'POST', '/account', { token }), u = { token, id }; ask(u, 'POST', '/account/name', { name, agreed: true }); db.run('UPDATE users SET created = 0, pub = ? WHERE id = ?', `${'A'.repeat(87)}=`, id); return u; };
  const friends = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) ask(x, 'POST', `/friends/${y.id}`, { kid: I(1), box: S.slice(0, 80) }); };
  return { db, api, ask, person, friends, rung, later: (ms) => { time += ms; } };
}
const refuses = (fn, code) => assert.throws(fn, (e) => e.message === code, code);

test('a message can only be opened by the two people, and nobody can change what is around it', async () => {
  const a = await newPair(), b = await newPair(), c = await newPair(), at = { from: I(1), to: I(2), id: I(3), days: 7 }, sealed = await lockLetter(a, b.pub, at, { t: 'Soup at seven?' });
  assert.ok(!sealed.includes('Soup')); assert.deepEqual(await openLetter(b, a.pub, at, sealed, false), { t: 'Soup at seven?' }); assert.deepEqual(await openLetter(a, b.pub, at, sealed, true), { t: 'Soup at seven?' });
  await assert.rejects(openLetter(c, a.pub, at, sealed, false)); for (const x of [{ from: I(2), to: I(1) }, { id: I(4) }, { days: 30 }]) await assert.rejects(openLetter(b, a.pub, { ...at, ...x }, sealed, false));
  await assert.rejects(openLetter(b, a.pub, at, sealed, true), 'a message from them can not pass as mine');
  const size = async (t) => (await lockLetter(a, b.pub, at, { t })).length; assert.equal(await size('hi'), await size('a much longer message than hi')); assert.ok(await size('x'.repeat(600)) > await size('hi')); await boxFor(a, b.pub, newCircle());
});
test('messages: only between friends, gone on their day, and only the writer takes them back', () => {
  const { db, ask, person, friends, later, api } = setup(), m = person('Mira'), j = person('Jonas'), s = person('Ada'); const send = (u, to, n, days = 7) => ask(u, 'POST', `/mail/${to.id}`, { id: I(n), sealed: S, days });
  refuses(() => send(m, j, 1), 'not-friends'); friends(m, j); assert.ok(send(m, j, 1).sent); send(j, m, 2, 1); refuses(() => send(m, j, 1), 'bad-copy'); refuses(() => send(m, j, 3, 90), 'bad-copy'); refuses(() => ask(m, 'POST', `/mail/${j.id}`, { id: I(9), sealed: 'open words', days: 7 }), 'bad-copy'); refuses(() => ask(null, 'GET', '/mail'), 'sign-in');
  assert.equal(ask(m, 'GET', '/mail').mail.length, 2); assert.equal(ask(j, 'GET', '/mail').mail.length, 2); assert.equal(ask(s, 'GET', '/mail').mail.length, 0); assert.equal(ask(m, 'GET', '/mail', undefined, 'after=1').mail.length, 1);
  assert.equal(ask(j, 'GET', '/news').news.filter((x) => x.what === 'mail').length, 1); assert.ok(!JSON.stringify(ask(j, 'GET', '/news')).includes('BBBB'));
  refuses(() => ask(j, 'DELETE', `/mail/${I(1)}`), 'not-found'); refuses(() => ask(s, 'DELETE', `/mail/${I(1)}`), 'not-found'); later(DAY + 1); assert.deepEqual(ask(m, 'GET', '/mail').mail.map((x) => x.id), [I(1)]); assert.ok(ask(m, 'DELETE', `/mail/${I(1)}`).gone); assert.equal(ask(j, 'GET', '/mail').mail.length, 0);
  send(m, j, 5); later(8 * DAY); api.tidy(); assert.equal(db.get('SELECT count(*) AS n FROM mail').n, 0); send(m, j, 6); ask(m, 'DELETE', `/friends/${j.id}`); refuses(() => send(m, j, 7), 'not-friends'); ask(j, 'DELETE', '/account'); assert.equal(db.get('SELECT count(*) AS n FROM mail').n, 0);
});
test('asking the team: private, answered, and also open to who was stopped', () => {
  const { db, ask, person, later, api } = setup(), m = person('Mira'), j = person('Jonas'), t = person('Lena'); db.run("UPDATE users SET role = 'team' WHERE id = ?", t.id);
  refuses(() => ask(m, 'POST', '/help', { topic: 'nope', body: 'x' }), 'bad-choice'); refuses(() => ask(m, 'POST', '/help', { topic: 'question', body: ' ' }), 'empty'); const q = ask(m, 'POST', '/help', { topic: 'question', body: 'How do I leave?' });
  assert.equal(q.turn, 'team'); refuses(() => ask(j, 'POST', `/help/${q.id}`, { body: 'hello' }), 'not-found'); refuses(() => ask(j, 'GET', '/team/help'), 'team-only'); assert.equal(ask(j, 'GET', '/help').asked.length, 0);
  assert.equal(ask(t, 'GET', '/team/help').asked[0].by.name, 'Mira'); assert.equal(ask(t, 'POST', `/help/${q.id}`, { body: 'Under My account.' }).turn, 'you'); assert.deepEqual(ask(m, 'GET', '/help').asked[0].lines.map((x) => x.team), [false, true]); assert.ok(ask(m, 'GET', '/news').news.some((x) => x.what === 'help'));
  ask(m, 'POST', `/help/${q.id}/done`); assert.equal(ask(t, 'GET', '/team/help').asked.length, 0); later(181 * DAY); api.tidy(); assert.equal(ask(m, 'GET', '/help').asked.length, 0);
  const p = ask(m, 'POST', '/posts', { kind: 'talk', title: 'Hello', body: 'Soup' }); refuses(() => ask(m, 'POST', '/help', { topic: 'appeal', ref: p.id, body: 'why' }), 'not-yours'); ask(t, 'POST', `/team/check/${p.id}`, { hide: true, why: 'Selling' }); refuses(() => ask(j, 'POST', '/help', { topic: 'appeal', ref: p.id, body: 'x' }), 'not-found'); ask(t, 'POST', `/team/stop/${m.id}`, { on: true, why: 'Selling' }); const a = ask(m, 'POST', '/help', { topic: 'appeal', ref: p.id, body: 'I did not sell anything.' }); assert.equal(a.topic, 'appeal');
  for (let i = 0; i < 4; i++) ask(m, 'POST', '/help', { topic: 'other', body: 'x' }); refuses(() => ask(m, 'POST', '/help', { topic: 'other', body: 'x' }), 'enough-today'); assert.ok(ask(m, 'DELETE', `/help/${a.id}`).gone);
});
test('the open numbers are totals, never people', () => { const { ask, person } = setup(); person('Mira'); const o = ask(null, 'GET', '/open'); assert.equal(o.people, 1); assert.ok(Object.values(o).every((v) => Number.isInteger(v))); assert.ok(!JSON.stringify(o).includes('Mira')); });
test('every screen says who can see it', async () => {
  const { readFileSync } = await import('node:fs'), { LEVELS, SCREENS, TABLE } = await import('../js/who.js'), src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), a = src.indexOf('const views = {'), names = [...src.slice(a, src.indexOf('\n};', a)).matchAll(/^  (?:async )?(?:'([\w-]+)'|([\w-]+))\(/gm)].map((m) => m[1] ?? m[2]);
  for (const f of ['community', 'food', 'helper', 'kitchen-view', 'wiki', 'plus', 'social', 'fit', 'plans', 'wild', 'health', 'loved', 'sources', 'learned']) { const t = readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8'); names.push(...[...t.slice(t.indexOf('views = {')).matchAll(/^    (?:async )?(?:'([\w-]+)'|([\w-]+))\([\w, =']*\) \{/gm)].map((m) => m[1] ?? m[2])); }
  assert.ok(names.length > 110); for (const n of names) assert.ok(Object.hasOwn(SCREENS, n), `no label for the screen "${n}"`); for (const k of Object.values(SCREENS)) assert.ok(k === '' || LEVELS[k], k); for (const [, k] of TABLE) assert.ok(LEVELS[k]);
});
test('the help bot answers from written answers, and admits it when it has none', async () => {
  const { ask, cleanMute, muted } = await import('../js/social.js'); assert.equal(ask('can you read my messages', 'en')[0].id, 'read'); assert.equal(ask('wachtwoord vergeten', 'nl')[0].id, 'code'); assert.equal(ask('Ich will mein Konto löschen', 'de').some((x) => x.id === 'delete'), true); assert.equal(ask('quién puede ver', 'es')[0].id, 'who'); assert.deepEqual(ask('xyzzy', 'en'), []); assert.deepEqual(ask('', 'en'), []);
  assert.deepEqual(cleanMute('Diet\n diet , x\nweight loss'), ['diet', 'weight loss']); assert.ok(muted({ title: 'My weight-loss week' }, ['weight loss'])); assert.ok(!muted({ title: 'A hamlet' }, ['ham'])); assert.ok(muted({ body: 'x', tags: ['diet'] }, ['diet'])); assert.ok(!muted({ title: 'x' }, []));
});
test('version, money book and drafts', async () => {
  const { readFileSync } = await import('node:fs'), c = await import('../js/config.js'), { clean } = await import('../js/store.js'), { GOALS } = await import('../js/goals.js'); assert.equal(c.APP, JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version);
  for (const x of c.LEDGER) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(x.on) && Number.isFinite(x.eur) && x.what); assert.equal(GOALS.reduce((n, g) => n + g.got, 0), c.LEDGER.filter((x) => x.eur > 0).reduce((n, x) => n + x.eur, 0), 'gifts per goal and the money book must agree');
  const s = clean({ read: { [I(1)]: 4, bad: 2 }, mute: ['Diet', 5], draft: { kind: 'talk', aud: 'friends', title: '', body: 'Soup', tags: '' } }); assert.deepEqual(s.read, { [I(1)]: 4 }); assert.deepEqual(s.mute, ['diet']); assert.equal(s.draft.body, 'Soup'); assert.equal(clean({ draft: { body: '' } }).draft, null); assert.deepEqual(clean(s), s);
});
