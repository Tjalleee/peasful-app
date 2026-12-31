import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.mjs';
import { createApi } from '../server/api.mjs';
import { createFollower, createLeader } from '../server/mirror.mjs';
import { createLetter, newLetterKeys, openAddress, worked } from '../server/letter.mjs';
import { isMail, message } from '../server/mail.mjs';
import { newVapid, ring } from '../server/push.mjs';
import { createWeb } from '../server/http.mjs';
import { createNet, newKey, readKey, showKey } from '../js/net.js';
import { boxFor, checkNumber, lockPost, newCircle, newPair, openBox, openPost } from '../js/circle.js';
import { mergeStates } from '../js/merge.js';
import { clean, createStore, empty } from '../js/store.js';
import { lockFile, openFile, sendBackup } from '../server/backup.mjs';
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
  for (const [m, p] of [['GET', '/copy'], ['PUT', '/copy'], ['GET', '/account'], ['DELETE', '/account'], ['POST', '/posts'], ['GET', '/team/reports'], ['GET', `/room/${'a'.repeat(64)}`]]) refuses(() => ask(null, m, p, {}), 'sign-in');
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

test('one vote per person, for posts and answers, and the writer gets one Ripe', () => {
  const { ask, person, later } = setup(), u = person('Mira'), v = person('Jonas'), w = person(), a = ask(u, 'POST', '/posts', { kind: 'idea', title: 'a', body: 'b' }).id, b = ask(v, 'POST', '/posts', { kind: 'talk', title: 'c', body: 'd' }).id;
  for (let i = 0; i < 3; i++) assert.deepEqual(ask(v, 'POST', `/votes/${a}`, { on: true }), { votes: 1, voted: true }); // pressing often changes nothing
  assert.equal(ask(w, 'POST', `/votes/${a}`, { on: true }).votes, 2); refuses(() => ask(u, 'POST', `/votes/${a}`, { on: true }), 'yourself'); refuses(() => ask(null, 'POST', `/votes/${a}`, { on: true }), 'sign-in');
  const r = ask(u, 'POST', `/posts/${b}/replies`, { body: 'yes' }).id; ask(v, 'POST', `/votes/${r}`, { on: true }); assert.equal(ask(u, 'GET', '/account').points, 3); assert.equal(ask(null, 'GET', `/posts/${b}`).replies[0].votes, 1);
  assert.deepEqual(ask(null, 'GET', '/posts', {}, 'sort=top').posts.map((p) => p.id), [a, b]); assert.deepEqual(ask(null, 'GET', '/posts').posts.map((p) => p.id), [b, a]);
  assert.deepEqual(ask(w, 'POST', `/votes/${a}`, { on: false }), { votes: 1, voted: false }); ask(w, 'POST', `/votes/${a}`, { on: false }); assert.equal(ask(u, 'GET', '/account').points, 2);
  later(700 * DAY); ask(v, 'DELETE', '/account'); assert.equal(ask(u, 'GET', '/account').points, 2, 'points never fade'); assert.equal(ask(null, 'GET', `/posts/${a}`).post.votes, 0);
});
test('a profile shows points and a badge people can hide, and nothing private', () => {
  const { db, ask, person } = setup(), u = person('Mira'), quiet = person();
  db.run('UPDATE users SET supporter = 1 WHERE id = ?', u.id); assert.equal(ask(null, 'GET', `/people/${u.id}`).supporter, true); ask(u, 'POST', '/account/badge', { on: false }); const p = ask(null, 'GET', `/people/${u.id}`); assert.equal(p.supporter, false);
  assert.deepEqual(Object.keys(p).sort(), ['address', 'created', 'handle', 'id', 'moved', 'name', 'points', 'posts', 'pub', 'show', 'sign', 'supporter', 'team', 'words']); refuses(() => ask(null, 'GET', `/people/${quiet.id}`), 'not-found');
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
  ask(v, 'POST', `/posts/${p.id}/replies`, { body: 'nice' }); ask(u, 'POST', `/posts/${q.id}/replies`, { body: secret }); ask(u, 'POST', `/votes/${q.id}`, { on: true }); ask(u, 'PUT', '/copy', { v: 0, data: 'x' });
  assert.ok(JSON.stringify(ask(u, 'GET', '/account/all')).includes(secret));
  ask(u, 'DELETE', '/account');
  const all = JSON.stringify(['users', 'copies', 'posts', 'replies', 'votes'].map((t) => db.all(`SELECT * FROM ${t}`)));
  assert.ok(!all.includes(secret) && !all.includes(u.id)); const left = ask(null, 'GET', `/posts/${q.id}`).post; assert.equal(left.votes, 0); assert.equal(left.replies, 0); assert.equal(ask(null, 'GET', `/posts/${p.id}`).replies.length, 1);
});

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
    await phone.net.create('soup-1234'); await phone.net.sync(); assert.equal(phone.net.state().error, '');
    tablet.store.update((s) => { s.saved.push('lentil-soup'); }); await assert.rejects(tablet.net.enter(showKey(phone.net.key()), 'soup-1235'), /unknown-key/); await tablet.net.enter(showKey(phone.net.key()), ' soup-1234 '); await tablet.net.sync();
    assert.equal(tablet.store.get().me.name, 'Mira'); assert.equal(tablet.store.get().me.id, phone.store.get().me.id); assert.deepEqual(tablet.store.get().saved, ['lentil-soup']);
    friend.store.update((s) => { s.me.name = 'Jonas'; s.pod = joinPod(phone.store.get().pod, s.me); s.pod.members[s.me.id].done = [0]; }); await friend.net.create('beans-99'); await friend.net.sync();
    // Both own devices change something before they meet again.
    phone.store.update((s) => { s.peas = 1; const m = s.pod.members[s.me.id]; m.done = [0]; m.at++; }); tablet.store.update((s) => { s.peas = 1; const m = s.pod.members[s.me.id]; m.done = [0]; m.at++; s.saved = []; });
    await phone.net.sync(); await tablet.net.sync(); await phone.net.sync(); await friend.net.sync();
    assert.equal(phone.store.get().peas, 1); assert.deepEqual(phone.store.get().saved, []); assert.deepEqual(phone.store.get().pod.members[friend.store.get().me.id].done, [0]); assert.deepEqual(friend.store.get().pod.members[phone.store.get().me.id].done, [0]);
    // A new code: the tablet has to sign in again, and keeps its own data.
    await assert.rejects(phone.net.change('wrong!', 'lentils-77'), /wrong-code/); await assert.rejects(phone.net.change('soup-1234', 'kort'), /short-code/); const old = phone.net.key(); await phone.net.change('soup-1234', 'lentils-77', true); assert.notEqual(phone.net.key(), old);
    await tablet.net.sync(); assert.equal(tablet.net.on(), false); assert.equal(tablet.net.state().error, 'signed-out'); assert.equal(tablet.store.get().me.name, 'Mira'); await tablet.net.enter(phone.net.key(), 'lentils-77'); await tablet.net.sync(); assert.equal(tablet.net.state().error, '');
    const kept = JSON.stringify([db.all('SELECT * FROM copies'), db.all('SELECT * FROM rooms'), db.all('SELECT * FROM users')]);
    for (const word of ['Mira', 'Jonas', 'Soup', 'Mood', phone.net.key(), 'lentils-77']) assert.ok(!kept.includes(word), word);
    await assert.rejects(device().net.enter(newKey(), 'soup-1234'), /unknown-key/); await phone.net.erase(); assert.equal(db.all('SELECT * FROM users').length, 1); assert.equal(phone.store.get().me.name, 'Mira');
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

test('guessing codes stops after ten tries', async () => {
  const web = createWeb(createApi(openDb())); await new Promise((ok) => web.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${web.address().port}/api/account`, last = [];
  try { for (let i = 0; i < 12; i++) last.push((await fetch(at, { headers: { authorization: `Bearer ${String(i).padStart(64, '0')}` } })).status); assert.deepEqual(last.slice(8), [401, 401, 429, 429]); } finally { web.closeAllConnections(); web.close(); }
});
test('dinners: public places only, seats never run over, names stay with the table', () => {
  const { ask, person, later } = setup(), h = person('Mira'), a = person('Jonas'), b = person('Ada'), good = { kind: 'event', title: 'Lentil curry', area: 'Huis van de Wijk', town: 'Amsterdam', public: true, data: { date: '2027-01-20', time: '19:00', contains: 'mustard', seats: 4 } };
  refuses(() => ask(h, 'POST', '/posts', { ...good, public: false }), 'public-place'); refuses(() => ask(h, 'POST', '/posts', { ...good, title: 'Cheese fondue' }), 'animals'); refuses(() => ask(h, 'POST', '/posts', { ...good, data: { ...good.data, date: '2026-01-01' } }), 'bad-dinner-date');
  const p = ask(h, 'POST', '/posts', good); ask(a, 'POST', `/seats/${p.id}`, { n: 3 }); later(1000); refuses(() => ask(b, 'POST', `/seats/${p.id}`, { n: 2 }), 'full'); assert.equal(ask(b, 'POST', `/seats/${p.id}`, { n: 1 }).taken, 4); refuses(() => ask(h, 'POST', `/seats/${p.id}`, { n: 1 }), 'yourself');
  assert.equal(ask(null, 'GET', `/posts/${p.id}`).post.going, null); assert.deepEqual(ask(h, 'GET', `/posts/${p.id}`).post.going.map((x) => x.name), ['Jonas', 'Ada']);
  assert.equal(ask(null, 'GET', '/posts', {}, 'kind=event').posts.length, 1); assert.equal(ask(h, 'GET', '/news').fresh, 2); ask(h, 'POST', '/news'); assert.equal(ask(h, 'GET', '/news').fresh, 0);
  later(11 * DAY); assert.equal(ask(null, 'GET', '/posts', {}, 'kind=event').posts.length, 0); refuses(() => ask(b, 'POST', `/seats/${p.id}`, { n: 0 }), 'over');
});
test('sharing is without money', () => {
  const { ask, person } = setup(), u = person('Mira'), p = { kind: 'share', title: 'Sourdough starter', body: 'Bring a jar.', area: 'Amsterdam Noord', data: { way: 'offer' } };
  refuses(() => ask(u, 'POST', '/posts', { ...p, body: 'Only €5' }), 'no-money'); refuses(() => ask(u, 'POST', '/posts', { ...p, area: '' }), 'no-area'); ask(u, 'POST', '/posts', p); assert.equal(ask(null, 'GET', '/posts', {}, 'q=noord').posts.length, 1);
});
test('photos: described, clean, and gone with the post', () => {
  const { ask, api, person } = setup(), u = person('Mira'), v = person('Jonas'), jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(200)]), send = (data, alt = 'A bowl') => ask(u, 'POST', '/photos', { alt, data: data.toString('base64') });
  refuses(() => send(jpg, ''), 'no-alt'); refuses(() => send(Buffer.concat([jpg, Buffer.from('Exif\0\0')])), 'bad-photo'); refuses(() => send(Buffer.from('<svg onload=alert(1)>'.repeat(9))), 'bad-photo'); refuses(() => send(Buffer.concat([jpg, Buffer.alloc(400000)])), 'photo-big');
  const { id } = send(jpg), post = { kind: 'talk', title: 'Dinner', body: 'Look', photo: id }; assert.equal(api.photo(id), undefined); refuses(() => ask(v, 'POST', '/posts', post), 'bad-photo');
  const p = ask(u, 'POST', '/posts', post); assert.equal(p.photo.alt, 'A bowl'); assert.equal(api.photo(id).type, 'image/jpeg'); refuses(() => ask(u, 'POST', '/posts', post), 'bad-photo'); ask(u, 'DELETE', `/posts/${p.id}`); assert.equal(api.photo(id), undefined);
});
test('people correct their own words, choose the answer that helped, and follow others', () => {
  const { ask, person } = setup(), u = person('Mira'), v = person('Jonas'), p = ask(u, 'POST', '/posts', { kind: 'question', title: 'Beens?', body: 'x' }), r = ask(v, 'POST', `/posts/${p.id}/replies`, { body: 'Soak' }).id;
  refuses(() => ask(v, 'PUT', `/posts/${p.id}`, { title: 'x', body: 'y' }), 'not-yours'); const e = ask(u, 'PUT', `/posts/${p.id}`, { title: 'Beans?', body: 'x' }); assert.equal(e.title, 'Beans?'); assert.equal(e.edited, true);
  refuses(() => ask(v, 'POST', `/best/${r}`), 'not-yours'); assert.equal(ask(u, 'POST', `/best/${r}`).best, r); ask(v, 'DELETE', `/posts/${r}`); assert.equal(ask(u, 'GET', `/posts/${p.id}`).post.best, '');
  assert.equal(ask(null, 'GET', '/posts', {}, `by=${u.id}`).posts.length, 1); assert.equal(ask(null, 'GET', '/posts', {}, `by=${v.id}`).posts.length, 0); assert.equal(ask(null, 'GET', '/posts', {}, 'by=').posts.length, 0);
});
test('a server backup is locked, and opens again', async () => {
  const { db, person } = setup(); person('Mira'); let sent; await sendBackup(db, { url: 'https://storage.example/zone/', key: 'k', password: 'a long password' }, { now: new Date('2027-01-05'), fetcher: async (url, o) => { sent = { url, ...o }; return { ok: true }; } });
  assert.equal(sent.url, 'https://storage.example/zone/peasful-05.backup'); assert.ok(!sent.body.includes('Mira')); assert.ok(openFile(sent.body, 'a long password').includes('Mira')); assert.throws(() => openFile(sent.body, 'something else')); assert.throws(() => openFile(Buffer.from('x'), 'y')); assert.ok(lockFile(Buffer.from('a'), 'b').length);
});

test('a thought needs no title, and people choose how their profile looks', () => {
  const { ask, person } = setup(), u = person('Mira'); assert.equal(ask(u, 'POST', '/posts', { kind: 'talk', body: 'Soup again today.\nNo regrets.' }).title, 'Soup again today.'); refuses(() => ask(u, 'POST', '/posts', { kind: 'question', body: 'x' }), 'empty');
  ask(u, 'POST', '/account/profile', { words: 'I like soup', show: 'grid' }); const p = ask(null, 'GET', `/people/${u.id}`); assert.equal(p.show, 'grid'); assert.equal(p.words, 'I like soup'); refuses(() => ask(u, 'POST', '/account/profile', { show: 'loud' }), 'bad-choice');
});

const sealed = (n = 60) => `${'A'.repeat(16)}.${'B'.repeat(n)}`, PUB = `${'C'.repeat(87)}=`, KID = 'a'.repeat(16);
test('usernames are unique, and nobody can pretend to be the team', () => {
  const { ask, person } = setup(), u = person('Mira'), v = person('Jonas');
  assert.equal(ask(u, 'POST', '/account/handle', { handle: '@Mira_Cooks' }).handle, 'mira_cooks'); refuses(() => ask(v, 'POST', '/account/handle', { handle: 'MIRA_cooks' }), 'handle-taken'); refuses(() => ask(v, 'POST', '/account/handle', { handle: 'peasful_team' }), 'handle-taken');
  for (const x of ['ab', 'a b c', '<b>', 'x'.repeat(21), '']) refuses(() => ask(v, 'POST', '/account/handle', { handle: x }), 'bad-handle');
  assert.equal(ask(null, 'GET', '/handle/Mira_cooks').id, u.id); refuses(() => ask(null, 'GET', '/handle/nobody'), 'no-such-person');
});
test('friends posts reach friends only: not strangers, not the team, not after goodbye', () => {
  const { db, ask, api, person } = setup(), u = person('Mira'), f = person('Jonas'), x = person('Ada'), t = person('Boss'); db.run("UPDATE users SET role = 'team' WHERE id = ?", t.id); for (const p of [u, f, x]) ask(p, 'POST', '/account/pub', { pub: PUB });
  ask(u, 'POST', `/friends/${f.id}`, { kid: KID, box: sealed() }); refuses(() => ask(f, 'GET', '/friends/posts') && ask(f, 'POST', `/boxes/${u.id}`, { kid: KID, box: sealed() }), 'not-friends'); assert.equal(ask(f, 'GET', '/friends').friends[0].state, 'asked-you'); assert.deepEqual(ask(f, 'GET', '/friends').friends[0].boxes, []);
  const photo = ask(u, 'POST', '/photos', { locked: true, data: sealed(500) }).id, p = ask(u, 'POST', '/posts', { circle: 'friends', kid: KID, sealed: sealed(), photo });
  assert.equal(ask(f, 'GET', '/friends/posts').posts.length, 0); refuses(() => ask(f, 'GET', `/posts/${p.id}`), 'not-found');
  assert.equal(ask(f, 'POST', `/friends/${u.id}`, { kid: KID, box: sealed() }).state, 'friend'); assert.equal(ask(f, 'GET', '/friends/posts').posts.length, 1); assert.equal(ask(f, 'GET', `/locked/${photo}`).data, sealed(500)); ask(f, 'POST', `/posts/${p.id}/replies`, { sealed: sealed() }); refuses(() => ask(f, 'POST', `/posts/${p.id}/replies`, { body: 'open words' }), 'empty');
  const r = ask(u, 'GET', `/posts/${p.id}`).replies[0].id;
  for (const who of [null, x, t]) { refuses(() => ask(who, 'GET', `/posts/${p.id}`), 'not-found'); if (who) { refuses(() => ask(who, 'GET', `/locked/${photo}`), 'not-found'); for (const id of [p.id, r]) { refuses(() => ask(who, 'POST', `/votes/${id}`, { on: true }), 'not-found'); refuses(() => ask(who, 'POST', `/report/${id}`, { reason: 'spam' }), 'not-found'); } refuses(() => ask(who, 'POST', `/posts/${p.id}/replies`, { sealed: sealed() }), 'not-found'); } }
  assert.equal(api.photo(photo), undefined); assert.equal(ask(t, 'GET', '/posts').posts.length, 0); assert.equal(ask(f, 'GET', `/people/${u.id}`).posts.length, 0); assert.equal(ask(t, 'GET', '/posts', {}, `by=${u.id}`).posts.length, 0); refuses(() => ask(t, 'POST', `/team/check/${p.id}`, { hide: true, why: 'x' }), 'not-found');
  ask(u, 'DELETE', `/friends/${f.id}`); refuses(() => ask(f, 'GET', `/posts/${p.id}`), 'not-found'); refuses(() => ask(f, 'GET', `/locked/${photo}`), 'not-found'); assert.equal(db.all('SELECT * FROM boxes').length, 0);
});
test('boxes open for the right friend only, and locked posts can’t change hands', async () => {
  const [a, b, c] = await Promise.all([newPair(), newPair(), newPair()]), ring = newCircle(), box = await boxFor(a, b.pub, ring);
  assert.equal(await openBox(b, a.pub, ring.kid, box), ring.key); await assert.rejects(openBox(c, a.pub, ring.kid, box)); await assert.rejects(openBox(b, c.pub, ring.kid, box), 'someone else can’t claim to have sent it'); await assert.rejects(openBox(b, a.pub, newCircle().kid, box));
  const post = await lockPost(ring.key, 'mira', { body: 'soup' }); assert.deepEqual(await openPost(ring.key, 'mira', post), { body: 'soup' }); await assert.rejects(openPost(ring.key, 'jonas', post)); await assert.rejects(openPost(newCircle().key, 'mira', post)); assert.ok(!post.includes('soup'));
  assert.equal(await checkNumber(a.pub, b.pub), await checkNumber(b.pub, a.pub)); assert.notEqual(await checkNumber(a.pub, b.pub), await checkNumber(a.pub, c.pub)); assert.match(await checkNumber(a.pub, b.pub), /^(\d{5} ){5}\d{5}$/);
  const s = clean({ pair: a, rings: { [ring.kid]: ring.key }, circle: { kid: ring.kid }, friends: [{ id: 'b'.repeat(16), name: 'J', pub: b.pub, keys: { [ring.kid]: ring.key, bad: 1 } }, { id: 'x' }] }); assert.deepEqual(s.pair, a); assert.equal(s.circle.kid, ring.kid); assert.equal(s.friends.length, 1); assert.deepEqual(clean(s), s);
});

test('people choose what they hear about, and the phone rings rarely and never at night', () => {
  let time = Date.UTC(2027, 0, 10, 12); const rung = [], db = openDb(), api = createApi(db, { now: () => time, bell: (x) => rung.push(x) }), ask = (u, method, path, body) => api.handle({ method, path, body, token: u?.token ?? '' });
  const make = (n, name) => { const token = String(n).padStart(64, '0'), { id } = ask(null, 'POST', '/account', { token }); const u = { token, id }; ask(u, 'POST', '/account/name', { name, agreed: true }); return u; }, u = make(1, 'Mira'), v = make(2, 'Jonas'), at = 'https://web.push.apple.com/abc';
  const p = ask(u, 'POST', '/posts', { kind: 'talk', title: 'a', body: 'b' }), answer = () => ask(v, 'POST', `/posts/${p.id}/replies`, { body: 'x' });
  refuses(() => ask(u, 'POST', '/account/push', { on: true, endpoint: 'https://evil.example/x' }), 'bad-push'); refuses(() => ask(u, 'POST', '/account/push', { on: true, endpoint: 'https://evil.example/push.apple.com/' }), 'bad-push'); ask(u, 'POST', '/account/push', { on: true, endpoint: at, minutes: 60 });
  answer(); assert.deepEqual(rung, [], 'off until chosen'); ask(u, 'POST', '/account/notify', { app: ['vote'], phone: ['answer', 'nonsense'] }); answer(); answer(); assert.deepEqual(rung, [at]); time += 2 * 3600000; answer(); assert.equal(rung.length, 2);
  time = Date.UTC(2027, 0, 10, 21, 30); answer(); assert.equal(rung.length, 2, 'half past ten at night in Amsterdam'); assert.equal(ask(u, 'GET', '/news').news.length, 0); ask(v, 'POST', `/votes/${p.id}`, { on: true }); const n = ask(u, 'GET', '/news').news; assert.equal(n[0].many, 1); assert.equal(n[0].by, null, 'who voted stays private');
});
test('a push message carries no words', async () => {
  const v = newVapid(); let sent; assert.equal(await ring('https://fcm.googleapis.com/fcm/send/x', v, 'https://x.y', async (u, o) => { sent = o; return { status: 201 }; }), true); assert.equal(sent.body, undefined);
  const [, t, k] = /^vapid t=(.*), k=(.*)$/.exec(sent.headers.authorization), [head, body, sig] = t.split('.'), raw = Buffer.from(k, 'base64url'), key = await crypto.subtle.importKey('raw', raw, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, Buffer.from(sig, 'base64url'), Buffer.from(`${head}.${body}`))); assert.equal(JSON.parse(Buffer.from(body, 'base64url')).aud, 'https://fcm.googleapis.com');
  assert.equal(await ring('https://fcm.googleapis.com/x', v, 'https://x.y', async () => ({ status: 410 })), false);
});

test('the second server follows every change, also after trouble, and only listens to its leader', async () => {
  const a = openDb(), b = openDb(), key = 'k'.repeat(24), api = createApi(a), ask = (u, method, path, body) => api.handle({ method, path, body, token: u ?? '' }); let up = true, lose = false; const f = createFollower(b, { key });
  const lead = createLeader(a, { url: 'https://second', key, log: () => {}, fetcher: async (_, o) => { if (!up) throw new Error('down'); const status = f.take(o.headers, o.body); if (lose) { lose = false; throw new Error('answer lost'); } return { status, ok: status === 200 }; } });
  const T = 'a'.repeat(64), me = ask(null, 'POST', '/account', { token: T }), same = () => { for (const t of ['users', 'posts', 'replies', 'copies', 'photos']) assert.deepEqual(b.all(`SELECT * FROM ${t}`), a.all(`SELECT * FROM ${t}`), t); };
  await lead.send(); same(); ask(T, 'POST', '/account/name', { name: 'Mira', agreed: true }); const p = ask(T, 'POST', '/posts', { kind: 'talk', title: 'Soup', body: 'x' }); ask(T, 'POST', `/posts/${p.id}/replies`, { body: 'y' }); ask(T, 'PUT', '/copy', { v: 0, data: 'locked' }); ask(T, 'POST', '/photos', { alt: 'x', data: Buffer.concat([Buffer.from([0xff, 0xd8]), Buffer.alloc(200)]).toString('base64') }); await lead.send(); same(); assert.equal(b.all('SELECT * FROM posts').length, 1);
  up = false; ask(T, 'POST', '/posts', { kind: 'talk', title: 'Two', body: 'x' }); await lead.send(); up = true; ask(T, 'DELETE', `/posts/${p.id}`); await lead.send(); await lead.send(); same();
  lose = true; ask(T, 'POST', '/account/name', { name: 'Ada' }); await lead.send(); await lead.send(); same(); const g = createFollower(b, { key }); assert.equal(g.take({ 'x-at': String(Date.now()), 'x-sign': 'f'.repeat(64) }, Buffer.from('x')), 401);
  b.raw.exec('DELETE FROM posts'); ask(T, 'DELETE', '/account'); await lead.send(); await lead.send(); await lead.send(); same(); assert.ok(me.id);
});
test('the second server reads, and never writes', async () => {
  const db = openDb(), web = createWeb(createApi(db), { follower: createFollower(db, { key: 'k'.repeat(24) }) }); await new Promise((ok) => web.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${web.address().port}/api`;
  try { assert.equal((await (await fetch(`${at}/status`)).json()).role, 'second'); const r = await fetch(`${at}/account`, { method: 'POST', body: JSON.stringify({ token: 'a'.repeat(64) }) }); assert.equal(r.status, 503); assert.equal((await fetch(`${at}/mirror`, { method: 'POST', body: 'x' })).status, 401); } finally { web.closeAllConnections(); web.close(); }
});
test('the newsletter: only after a yes, unreadable on the server, and gone with one tap', async () => {
  const db = openDb(), keys = newLetterKeys(), mails = []; let time = Date.now(); const l = createLetter(db, { pub: keys.pub, secret: 's'.repeat(24), site: 'https://p.example', send: async (m) => { mails.push(m); }, now: () => time });
  const solve = (mail) => { const at = time; let n = 0; while (!worked(mail, at, n)) n++; return { mail, at, n, lang: 'nl' }; }, link = () => new URL(/https:\S+/.exec(mails.at(-1).text)[0]).searchParams.get('t');
  assert.equal((await l.ask({ mail: 'mira@example.org', at: time, n: 0 })).error ?? 'lucky', 'try-again'); assert.equal((await l.ask({ ...solve('nope'), mail: 'nope' })).error, 'bad-mail'); assert.ok((await l.ask({ ...solve('bot@example.org'), website: 'x' })).ok); assert.equal(mails.length, 0);
  await l.ask(solve('mira@example.org')); await l.ask(solve('mira@example.org')); assert.equal(mails.length, 1); assert.equal(db.all('SELECT * FROM letters').length, 0, 'nothing kept before the yes'); const t = link(); assert.match(l.look(t).button, /Ja/); assert.equal(db.all('SELECT * FROM letters').length, 0, 'looking is not saying yes');
  l.act(t); l.act(t); const rows = db.all('SELECT * FROM letters'); assert.equal(rows.length, 1); assert.ok(!JSON.stringify(rows).includes('mira')); assert.equal(openAddress(keys.priv, rows[0].box).mail, 'mira@example.org');
  const bye = new URL(l.bye('mira@example.org', 'nl')).searchParams.get('t'); time += 900 * DAY; assert.match(l.look(t).text, /verlopen/); l.act(bye); assert.equal(db.all('SELECT * FROM letters').length, 0); assert.match(l.act('nonsense').text, /expired/);
});
test('mail headers can’t be broken into', () => {
  const m = message({ from: 'Peasful <a@b.nl>', to: 'x@y.nl', subject: 'Hoi\r\nBcc: z@z.nl', text: 'Héé' }); assert.ok(!/^Bcc:/m.test(m)); assert.ok(m.includes(Buffer.from('Héé').toString('base64'))); for (const x of ['a@b', 'a b@c.nl', 'a@b.nl\r\nX: y', '<a@b.nl>', '']) assert.equal(isMail(x), false, x); assert.ok(isMail('Mira.K+x@voor-beeld.nl'));
});

test('the newsletter is written per language, says who sends it, and lets people leave with one tap', async () => {
  const { prepare, parts } = await import('../tools/send-letter.mjs'); const db = openDb(), keys = newLetterKeys(), mails = [], secret = 's'.repeat(24), site = 'https://p.example', l = createLetter(db, { pub: keys.pub, secret, site, send: async (m) => { mails.push(m); } });
  for (const [mail, lang] of [['a@example.org', 'nl'], ['b@example.org', 'de']]) { const at = Date.now(); let n = 0; while (!worked(mail, at, n)) n++; await l.ask({ mail, lang, at, n }); l.act(new URL(/https\S+/.exec(mails.at(-1).text)[0]).searchParams.get('t')); }
  const list = db.all('SELECT box FROM letters').map((x) => x.box).join('\n'), letter = '[en] Soup\nHello\n\nSoup time.\n\n[nl] Soep\nHallo', base = { letter, list: `${list}\n${list}`, priv: keys.priv, secret, site, sender: 'Peasful, Street 1, Town' };
  assert.deepEqual(Object.keys(parts(letter)), ['en', 'nl']); const out = prepare(base); assert.deepEqual(out.map((m) => m.subject).sort(), ['Soep', 'Soup']); assert.ok(out.every((m) => m.text.includes('Street 1')));
  assert.throws(() => prepare({ ...base, sender: '' }), /SENDER/);
  const off = new URL(out[0].headers['List-Unsubscribe'].slice(1, -1)); assert.equal(off.pathname, '/api/letter/act'); l.act(off.searchParams.get('t')); assert.equal(db.all('SELECT 1 FROM letters').length, 1);
});
test('anyone can ask a small poll, and people see the result after they choose', () => {
  const { ask, person, later } = setup(), u = person('Mira'), v = person('Jonas');
  refuses(() => ask(u, 'POST', '/posts', { kind: 'poll', title: 'x', data: { choices: ['Sweet', 'Sweet'] } }), 'bad-choices');
  const p = ask(u, 'POST', '/posts', { kind: 'poll', title: 'Breakfast?', data: { choices: ['Sweet', ' Salty ', ''] } }); assert.deepEqual(p.choices, ['Sweet', 'Salty']); assert.equal(p.result, null);
  refuses(() => ask(v, 'POST', `/ballots/${p.id}`, { choice: '2' }), 'bad-choice'); refuses(() => ask(v, 'POST', `/ballots/${p.id}`, { choice: 'yes' }), 'bad-choice');
  assert.deepEqual(ask(v, 'POST', `/ballots/${p.id}`, { choice: '0' }).result, [1, 0]); assert.deepEqual(ask(v, 'POST', `/ballots/${p.id}`, { choice: '1' }).result, [0, 1]); assert.equal(ask(u, 'GET', `/posts/${p.id}`).post.result, null);
  later(8 * DAY); refuses(() => ask(u, 'POST', `/ballots/${p.id}`, { choice: '0' }), 'vote-closed'); assert.deepEqual(ask(null, 'GET', `/posts/${p.id}`).post.result, [0, 1]);
});
test('events: any town, any kind, and tags people can follow', async () => {
  const { cleanTags } = await import('../server/api.mjs'); assert.deepEqual(cleanTags('#Amsterdam, zero-waste  Größe <b> a #amsterdam'), ['amsterdam', 'zero-waste', 'größe']); assert.equal(cleanTags('aa bb cc dd ee ff').length, 5); assert.deepEqual(cleanTags("' OR 1=1 --"), ['or', '11']);
  const { ask, person } = setup(), h = person('Mira'), a = person('Jonas'), base = { kind: 'event', public: true, tags: '#walk Utrecht', area: 'Central station', town: 'Utrecht', title: 'Walk to the chicken sanctuary', data: { what: 'walk', date: '2027-01-20', time: '11:00', seats: 0 } };
  const p = ask(h, 'POST', '/posts', base); assert.equal(p.data.what, 'walk'); assert.deepEqual(p.tags, ['walk', 'utrecht']); assert.equal(ask(a, 'POST', `/seats/${p.id}`, { n: 6 }).taken, 6); // no limit
  refuses(() => ask(h, 'POST', '/posts', { ...base, town: '' }), 'bad-dinner'); refuses(() => ask(h, 'POST', '/posts', { ...base, data: { ...base.data, what: 'eat' } }), 'bad-dinner'); refuses(() => ask(h, 'POST', '/posts', { ...base, data: { ...base.data, what: 'eat', contains: 'soy' } }), 'animals');
  const list = (q) => ask(null, 'GET', '/posts', {}, q).posts.length;
  assert.equal(list('kind=event&town=utrecht'), 1); assert.equal(list('kind=event&town=Gouda'), 0); assert.equal(list('tags=walk'), 1); assert.equal(list('tags=wal'), 0); assert.equal(list('tags=%25'), 1); assert.equal(list('q=Utrecht'), 1); assert.equal(list(`by=&tags=utrecht`), 1); assert.equal(list('by='), 0); assert.equal(list(`by=${h.id}&tags=nothing`), 1);
  assert.deepEqual(ask(null, 'GET', '/tags').tags.map((t) => t.tag), ['utrecht', 'walk']);
});
test('the food guide of everyone: three more yes than no, and care where it matters', () => {
  const { db, api, ask, person, later } = setup(), u = person('Mira'), v = ['Jon', 'Ada', 'Sam', 'Eve'].map((n) => person(n)), t = person('Boss'); db.run("UPDATE users SET role = 'team' WHERE id = ?", t.id);
  const send = (more, by = u) => ask(by, 'POST', '/guide', { kind: 'tip', about: 'food:pumpkin', lang: 'en', body: 'Roast it with sage and oil.', share: true, ...more }), vote = (x, l, ok = true) => ask(x, 'POST', `/guide/${l.id}`, { ok }), book = (after = 0) => ask(null, 'GET', '/guide', {}, `after=${after}`);
  refuses(() => send({ share: false }), 'licence-first'); refuses(() => send({ about: 'food:unicorn' }), 'not-found'); refuses(() => send({ body: 'see www.spam.shop now' }), 'no-links'); refuses(() => send({ about: 'food:<b>' }), 'bad-line');
  const l = send(); refuses(() => send(), 'line-there'); refuses(() => vote(u, l), 'yourself'); refuses(() => vote(person('New', false), l), 'vote-later'); assert.equal(book().lines.length, 0); assert.equal(ask(null, 'GET', '/guide/open', {}, 'lang=en').lines.length, 1);
  vote(v[0], l); vote(v[0], l); vote(v[1], l); vote(v[2], l, false); assert.equal(vote(v[3], l).state, 'open'); assert.equal(vote(v[2], l).state, 'in'); assert.equal(book().lines[0].body, 'Roast it with sage and oil.'); assert.equal(ask(u, 'GET', '/account').points, 4); refuses(() => vote(v[0], l), 'vote-closed'); refuses(() => ask(u, 'DELETE', `/guide/${l.id}`), 'vote-closed');
  const danger = send({ body: 'Rauw eten is prima voor je baby.', lang: 'nl' }); assert.equal(danger.careful, true); for (const x of v) vote(x, danger); assert.equal(ask(u, 'GET', '/guide/open', {}, 'lang=nl').lines[0].state, 'open'); assert.equal(send({ body: 'Peel the harder kinds first.' }).careful, false); assert.equal(send({ body: 'Niet geven aan een kind onder de vier.', lang: 'nl' }).careful, true); later(DAY); refuses(() => ask(u, 'POST', `/team/guide/${danger.id}`, { to: 'in' }), 'team-only'); assert.equal(ask(t, 'POST', `/team/guide/${danger.id}`, { to: 'no' }).state, 'no');
  const pass = (more) => { const x = send(more); for (const y of v.slice(0, 3)) vote(y, x); later(1000); return x; }; pass({ kind: 'fix', body: 'First better text.' }); const at = book().at; pass({ kind: 'fix', body: 'Second better text.' }); assert.deepEqual(book(at).lines.filter((x) => x.kind === 'fix').map((x) => x.body), ['Second better text.']); assert.equal(book().lines.filter((x) => x.state === 'no').length, 2);
  refuses(() => send({ kind: 'pair', more: ['pumpkin'] }), 'line-food'); refuses(() => send({ kind: 'pair', more: ['sage', 'hazelnut'] }), 'line-there'); const p = send({ kind: 'pair', more: ['apple'], body: 'ignored' }); assert.deepEqual([p.about, p.more, p.body], ['food:apple', ['pumpkin'], '']);
  refuses(() => send({ kind: 'new', about: 'food:new', name: 'Chicken wings', more: ['veg'] }), 'animals'); refuses(() => send({ kind: 'new', about: 'food:new', name: 'Pompoen', more: ['veg'] }), 'line-there'); later(DAY); const n = pass({ kind: 'new', about: 'tool:new', name: 'Tagine', more: ['heat'], body: 'Slow stews with little water.' }); assert.equal(send({ about: `tool:x-${n.id}`, body: 'Warm it up slowly.' }).state, 'open'); refuses(() => send({ about: `food:x-${n.id}` }), 'not-found');
  for (const x of v.slice(0, 3)) ask(x, 'POST', `/report/${l.id}`, { reason: 'other' }); assert.equal(book().lines.find((x) => x.id === l.id).state, 'no'); const r = ask(t, 'GET', '/team/reports').reports[0]; assert.equal(r.guide, true); ask(t, 'POST', `/team/guide/${l.id}`, { to: 'in' }); assert.equal(book().lines.find((x) => x.id === l.id).state, 'in'); assert.equal(ask(t, 'GET', '/team/reports').reports.length, 0);
  refuses(() => ask(v[0], 'POST', `/votes/${l.id}`, { on: true }), 'not-found'); refuses(() => ask(u, 'PUT', `/posts/${l.id}`, { body: 'x' }), 'not-yours'); refuses(() => ask(u, 'DELETE', `/posts/${l.id}`), 'not-yours');
  ask(u, 'DELETE', '/account'); assert.equal(book().lines.find((x) => x.id === l.id).by, null, 'the text stays, the name goes'); api.tidy();
});
