import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.mjs';
import { createApi, seasonOf } from '../server/api.mjs';
import { createWeb } from '../server/http.mjs';
import { createNet, newKey, readKey, showKey, tokenOf } from '../js/net.js';
import { mergeStates } from '../js/merge.js';
import { clean, createStore, empty } from '../js/store.js';
import { createPod, joinPod } from '../js/pod.js';

const DAY = 86400000;
function setup() {
  let time = Date.UTC(2027, 0, 10), n = 0;
  const db = openDb(), api = createApi(db, { now: () => time });
  const ask = (u, method, path, body, query = '') => api.handle({ method, path, body, query: new URLSearchParams(query), token: u?.token ?? '' });
  const person = (name = '', old = true) => { const token = (++n).toString(16).padStart(64, '0'), me = ask(null, 'POST', '/account', { token }), u = { token, id: me.id }; if (name) ask(u, 'POST', '/account/name', { name, agreed: true }); if (old) db.run('UPDATE users SET created = created - ? WHERE id = ?', 40 * DAY, me.id); return u; };
  return { db, api, ask, person, later: (ms) => { time += ms; } };
}
const refuses = (fn, code) => assert.throws(fn, (e) => e.message === code, code);
const storage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

test('an account key survives sloppy typing, and mistakes are caught', () => {
  for (let i = 0; i < 200; i++) {
    const k = newKey(); assert.equal(readKey(showKey(k).toLowerCase().replaceAll('-', ' ')), k);
    const at = i % 26, wrong = k.slice(0, at) + (k[at] === '7' ? '8' : '7') + k.slice(at + 1); assert.equal(readKey(wrong), '');
  }
  assert.equal(readKey(''), ''); assert.equal(readKey(null), '');
});

test('the server never keeps the token, and nobody gets in without it', () => {
  const { db, ask, person } = setup(), u = person('Mira');
  assert.ok(!JSON.stringify(db.all('SELECT * FROM users')).includes(u.token));
  refuses(() => ask({ token: 'f'.repeat(64) }, 'GET', '/copy'), 'sign-in');
  for (const [m, p] of [['GET', '/copy'], ['PUT', '/copy'], ['GET', '/account'], ['DELETE', '/account'], ['POST', '/posts'], ['GET', '/votes'], ['GET', '/team/reports'], ['GET', `/room/${'a'.repeat(64)}`]]) refuses(() => ask(null, m, p, {}), 'sign-in');
});

test('two devices never overwrite each other', () => {
  const { ask, person } = setup(), u = person();
  assert.deepEqual(ask(u, 'PUT', '/copy', { v: 0, data: 'a' }), { v: 1 });
  refuses(() => ask(u, 'PUT', '/copy', { v: 0, data: 'b' }), 'newer');
  ask(u, 'PUT', '/copy', { v: 1, data: 'c' }); refuses(() => ask(u, 'PUT', '/copy', { v: 1, data: 'd' }), 'newer');
  assert.equal(ask(u, 'GET', '/copy').data, 'c');
  assert.equal(ask(person(), 'GET', '/copy').data, '');
});

test('writing in public needs a name and the house rules', () => {
  const { ask, person } = setup(), u = person();
  refuses(() => ask(u, 'POST', '/posts', { kind: 'talk', title: 'Hi', body: 'Hello' }), 'name-first');
  refuses(() => ask(u, 'POST', '/account/name', { name: 'Mira' }), 'rules-first');
  refuses(() => ask(u, 'POST', '/account/name', { name: 'Peasful Team', agreed: true }), 'name-taken');
});

test('posts, answers, search and pages', () => {
  const { ask, person, later } = setup(), u = person('Mira'), v = person('Jonas');
  const p = ask(u, 'POST', '/posts', { kind: 'question', title: 'How do I  make\nbeans soft?', body: '100% <b>hard</b>\n\n\n\nhelp' });
  assert.equal(p.title, 'How do I make beans soft?'); assert.equal(p.body, '100% <b>hard</b>\n\nhelp');
  ask(v, 'POST', `/posts/${p.id}/replies`, { body: 'Soak them.' });
  const full = ask(null, 'GET', `/posts/${p.id}`); assert.equal(full.replies[0].by.name, 'Jonas'); assert.equal(full.post.replies, 1);
  assert.equal(ask(null, 'GET', '/posts', {}, 'q=100%25').posts.length, 1); assert.equal(ask(null, 'GET', '/posts', {}, 'q=5%25').posts.length, 0);
  for (let i = 0; i < 25; i++) { ask(u, 'POST', '/posts', { kind: 'talk', title: `t${i}`, body: 'x' }); later(DAY); }
  const one = ask(null, 'GET', '/posts', {}, 'kind=talk'); assert.equal(one.posts.length, 20);
  const two = ask(null, 'GET', '/posts', {}, `kind=talk&before=${one.next}`); assert.equal(two.posts.length, 5); assert.equal(two.next, 0);
});

test('spam runs into limits', () => {
  const { ask, person } = setup(), fresh = person('New', false), u = person('Old');
  refuses(() => ask(fresh, 'POST', '/posts', { kind: 'talk', title: 'Buy', body: 'https://spam.example' }), 'links-later');
  for (let i = 0; i < 2; i++) ask(fresh, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }); refuses(() => ask(fresh, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }), 'enough-today');
  for (let i = 0; i < 5; i++) ask(u, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }); refuses(() => ask(u, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }), 'enough-today');
});

test('shared recipes are plant-based and freely licensed', () => {
  const { ask, person } = setup(), u = person('Mira'), data = { name: 'Dal', serves: 2, min: 30, items: ['200 g lentils'], steps: ['Cook.'], own: true };
  refuses(() => ask(u, 'POST', '/posts', { kind: 'recipe', share: true, data: { ...data, items: ['butter'] } }), 'animals');
  refuses(() => ask(u, 'POST', '/posts', { kind: 'recipe', data }), 'licence-first');
  const p = ask(u, 'POST', '/posts', { kind: 'recipe', share: true, data }); assert.equal(p.data.by, 'Mira'); assert.equal(p.title, 'Dal');
});

test('everyone has the same 100 points, whatever they send', () => {
  const { ask, person, later, api } = setup(), u = person('Mira'), v = person('Jonas'), idea = () => ask(person('Someone'), 'POST', '/posts', { kind: 'idea', title: 'x', body: 'y' }).id, a = idea(), b = idea();
  assert.deepEqual(ask(u, 'POST', `/votes/${a}`, { n: 8 }), { left: 36, myVotes: 8, votes: 8 });
  refuses(() => ask(u, 'POST', `/votes/${b}`, { n: 7 }), 'points'); assert.equal(ask(u, 'GET', '/votes').left, 36);
  for (const n of [-1, 1.5, 11, '3', null]) refuses(() => ask(u, 'POST', `/votes/${b}`, { n }), 'bad-number');
  ask(u, 'POST', `/votes/${b}`, { n: 6 }); assert.equal(ask(v, 'POST', `/votes/${a}`, { n: 1 }).votes, 9);
  assert.deepEqual(ask(null, 'GET', '/posts', {}, 'kind=idea&sort=votes').posts.map((p) => p.votes), [9, 6]);
  assert.ok(!JSON.stringify(ask(v, 'GET', `/posts/${b}`)).includes(u.id));
  later(90 * DAY); api.tidy(); assert.equal(ask(u, 'GET', '/votes').left, 100); assert.equal(ask(null, 'GET', `/posts/${a}`).post.votes, 0);
});

test('a plain vote: one person, one vote, and no peeking', () => {
  const { db, ask, person, later } = setup(), t = person('Boss'), u = person('Mira'), v = person('Jonas');
  refuses(() => ask(u, 'POST', '/posts', { kind: 'vote', title: 'x', body: 'y', closes: Date.UTC(2027, 0, 20) }), 'team-only');
  db.run("UPDATE users SET role = 'team' WHERE id = ?", t.id);
  const p = ask(t, 'POST', '/posts', { kind: 'vote', title: 'x', body: 'y', closes: Date.UTC(2027, 0, 20) });
  ask(u, 'POST', `/ballots/${p.id}`, { choice: 'yes' }); ask(u, 'POST', `/ballots/${p.id}`, { choice: 'no' }); const now = ask(v, 'POST', `/ballots/${p.id}`, { choice: 'no' });
  assert.equal(now.voters, 2); assert.equal(now.result, null);
  later(11 * DAY); refuses(() => ask(v, 'POST', `/ballots/${p.id}`, { choice: 'yes' }), 'vote-closed'); assert.deepEqual(ask(null, 'GET', `/posts/${p.id}`).post.result, { yes: 0, no: 2, blank: 0 });
});

test('Ripe: a thank-you never costs, never fades and can’t be farmed', () => {
  const { ask, person, later } = setup(), u = person('Mira'), v = person('Jonas');
  const a = ask(u, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }).id, b = ask(u, 'POST', '/posts', { kind: 'talk', title: 'c', body: 'd' }).id;
  refuses(() => ask(u, 'POST', `/thanks/${a}`), 'yourself');
  assert.deepEqual(ask(v, 'POST', `/thanks/${a}`), { thanks: 1, thanked: true }); refuses(() => ask(v, 'POST', `/thanks/${b}`), 'same-person');
  later(700 * DAY); assert.equal(ask(u, 'GET', '/account').thanks, 1);
});

test('reports hide until a person has looked, and that look is final', () => {
  const { db, ask, person } = setup(), t = person('Boss'), u = person('Mira'), three = [person('A'), person('B'), person('C')], more = [person('D'), person('E'), person('F')];
  db.run("UPDATE users SET role = 'team' WHERE id = ?", t.id);
  const p = ask(u, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' });
  for (const r of three) ask(r, 'POST', `/report/${p.id}`, { reason: 'spam' });
  refuses(() => ask(null, 'GET', `/posts/${p.id}`), 'not-found'); assert.equal(ask(u, 'GET', `/posts/${p.id}`).post.hidden, 'waiting'); assert.equal(ask(null, 'GET', '/posts').posts.length, 0);
  assert.equal(ask(t, 'GET', '/team/reports').reports[0].n, 3); refuses(() => ask(u, 'GET', '/team/reports'), 'team-only');
  ask(t, 'POST', `/team/check/${p.id}`, { hide: false }); for (const r of more) ask(r, 'POST', `/report/${p.id}`, { reason: 'spam' }); assert.equal(ask(null, 'GET', `/posts/${p.id}`).post.id, p.id);
  refuses(() => ask(t, 'POST', `/team/check/${p.id}`, { hide: true }), 'say-why'); ask(t, 'POST', `/team/stop/${u.id}`, { on: true, why: 'Spam' }); refuses(() => ask(u, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }), 'stopped');
  assert.equal(ask(u, 'GET', '/copy').v, 0); // syncing your own data always stays possible
});

test('leaving removes every trace of a person', () => {
  const { db, ask, person } = setup(), u = person('Mira'), v = person('Jonas'), secret = 'only mine';
  const p = ask(u, 'POST', '/posts', { kind: 'idea', title: secret, body: secret }), q = ask(v, 'POST', '/posts', { kind: 'idea', title: 'q', body: 'q' });
  ask(v, 'POST', `/posts/${p.id}/replies`, { body: 'nice' }); ask(u, 'POST', `/posts/${q.id}/replies`, { body: secret }); ask(u, 'POST', `/votes/${q.id}`, { n: 3 }); ask(u, 'PUT', '/copy', { v: 0, data: 'x' }); ask(u, 'POST', `/thanks/${q.id}`);
  assert.ok(JSON.stringify(ask(u, 'GET', '/account/all')).includes(secret));
  ask(u, 'DELETE', '/account');
  const all = JSON.stringify(['users', 'copies', 'posts', 'replies', 'votes', 'thanks'].map((t) => db.all(`SELECT * FROM ${t}`)));
  assert.ok(!all.includes(secret) && !all.includes(u.id)); const left = ask(null, 'GET', `/posts/${q.id}`).post; assert.equal(left.votes, 0); assert.equal(left.replies, 0); assert.equal(ask(null, 'GET', `/posts/${p.id}`).replies.length, 1);
});

test('seasons are quarters', () => { assert.equal(seasonOf(Date.UTC(2027, 0, 1)), '2027-1'); assert.equal(seasonOf(Date.UTC(2026, 11, 31)), '2026-4'); });

test('merging keeps what both devices did, and what one removed stays removed', () => {
  const base = clean({ ...empty(), saved: ['a', 'b'], checkins: { '2026-12-01': 'all' }, peas: 4, places: [{ id: 'aaaaaaaa1', name: 'Old', note: '' }] }), one = structuredClone(base), two = structuredClone(base);
  one.saved = ['a', 'b', 'c']; one.checkins['2026-12-02'] = 'some'; one.peas = 5; one.places[0].note = 'soup';
  two.saved = ['b', 'd']; two.checkins['2026-12-03'] = 'no'; two.peas = 6;
  const m = mergeStates(base, one, two);
  assert.deepEqual([...m.saved].sort(), ['b', 'c', 'd']); assert.equal(Object.keys(m.checkins).length, 3); assert.equal(m.peas, 7); assert.equal(m.places[0].note, 'soup');
  assert.deepEqual(clean(m), m);
});

test('phone, tablet and a friend stay in step over a real connection, and the server sees only locks', async () => {
  const db = openDb(), web = createWeb(createApi(db)); await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
  const server = `http://127.0.0.1:${web.address().port}/api`, device = () => { const box = storage(), store = createStore(box); return { store, net: createNet({ storage: box, store, server }) }; };
  try {
    const phone = device(), tablet = device(), friend = device();
    phone.store.update((s) => { s.me.name = 'Mira'; s.feel['2026-12-01'] = { Mood: 'Low' }; s.pod = createPod('Soup club', 50, s.me, { kind: 'meal', days: 7, start: '2026-12-30' }); });
    await phone.net.create(); await phone.net.sync(); assert.equal(phone.net.state().error, '');
    tablet.store.update((s) => { s.saved.push('lentil-soup'); }); await tablet.net.enter(showKey(phone.net.key())); await tablet.net.sync();
    assert.equal(tablet.store.get().me.name, 'Mira'); assert.equal(tablet.store.get().me.id, phone.store.get().me.id); assert.deepEqual(tablet.store.get().saved, ['lentil-soup']);
    friend.store.update((s) => { s.me.name = 'Jonas'; s.pod = joinPod(phone.store.get().pod, s.me); s.pod.members[s.me.id].done = [0]; }); await friend.net.create(); await friend.net.sync();
    // Both own devices change something before they meet again.
    phone.store.update((s) => { s.peas = 1; const m = s.pod.members[s.me.id]; m.done = [0]; m.at++; }); tablet.store.update((s) => { s.peas = 1; const m = s.pod.members[s.me.id]; m.done = [0]; m.at++; s.saved = []; });
    await phone.net.sync(); await tablet.net.sync(); await phone.net.sync(); await friend.net.sync();
    assert.equal(phone.store.get().peas, 1); assert.deepEqual(phone.store.get().saved, []); assert.deepEqual(phone.store.get().pod.members[friend.store.get().me.id].done, [0]); assert.deepEqual(friend.store.get().pod.members[phone.store.get().me.id].done, [0]);
    const kept = JSON.stringify([db.all('SELECT * FROM copies'), db.all('SELECT * FROM rooms'), db.all('SELECT * FROM users')]);
    for (const word of ['Mira', 'Jonas', 'Soup', 'Mood', phone.net.key(), await tokenOf(phone.net.key())]) assert.ok(!kept.includes(word), word);
    await assert.rejects(device().net.enter(newKey()), /unknown-key/); await phone.net.erase(); assert.equal(db.all('SELECT * FROM users').length, 1); assert.equal(phone.store.get().me.name, 'Mira');
  } finally { web.closeAllConnections(); web.close(); }
});

test('the web side serves the app only, and refuses other sites', async () => {
  const web = createWeb(createApi(openDb()), { perMinute: 40 }); await new Promise((ok) => web.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${web.address().port}`;
  try {
    assert.match(await (await fetch(`${at}/js/config.js`)).text(), /SERVER = '\/api'/); assert.equal((await fetch(at)).status, 200);
    for (const p of ['/package.json', '/server/main.mjs', '/js/..%2fpackage.json', '/.git/config', '/data/peasful.db', '/%ff']) assert.equal((await fetch(at + p)).status, 404, p);
    assert.equal((await fetch(`${at}/api/status`, { headers: { origin: 'https://evil.example' } })).status, 403);
    assert.equal((await fetch(`${at}/api/account`, { method: 'POST', body: '{oops' })).status, 400);
    let last; for (let i = 0; i < 45; i++) last = await fetch(`${at}/api/status`); assert.equal(last.status, 429);
  } finally { web.closeAllConnections(); web.close(); }
});

test('leaving a pod on one device holds on the other', () => {
  const base = clean({ ...empty() }); base.pod = createPod('A', 5, { ...base.me, name: 'Mira' }); const m = structuredClone(base), t = structuredClone(base);
  t.pod = null; m.pod.members[m.me.id].meals = 3; assert.equal(mergeStates(base, m, t).pod, null); assert.equal(mergeStates(base, t, m).pod, null);
  t.pod = createPod('B', 5, { ...base.me, name: 'Mira' }); assert.equal(mergeStates(base, { ...m, pod: null }, t).pod, null); assert.equal(mergeStates(base, m, t).pod.name, 'B');
});
