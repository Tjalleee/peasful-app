import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { openDb } from '../server/db.mjs';
import { createApi, goodSign } from '../server/api.mjs';
import { createFediverse, isInside, outside, plainWords, reach, signRequest } from '../server/fediverse.mjs';
import { createWeb } from '../server/http.mjs';
import { createFollower, createLeader } from '../server/mirror.mjs';
import { createNet } from '../js/net.js';
import { createStore } from '../js/store.js';
import { isSigned, newSigner, signPost } from '../js/signed.js';

const DAY = 86400000, PUBLIC = 'https://www.w3.org/ns/activitystreams#Public', JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 7)]).toString('base64');
const refuses = (fn, code) => assert.throws(fn, (e) => e.message === code, code);
const storage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const pair = generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });

function setup(domain = 'peas.example') {
  let time = Date.UTC(2027, 0, 10), n = 0, answer = 202; const db = openDb(), posted = [], world = new Map(), bells = [];
  const fetcher = async (url, o) => { if (o.method === 'POST') { posted.push({ url, body: JSON.parse(o.body), headers: o.headers }); return { status: answer, text: '' }; } const a = world.get(url); return a ? { status: 200, text: JSON.stringify(a) } : { status: 410, text: '' }; };
  const fedi = createFediverse(db, { domain, now: () => time, fetcher, tell: (...a) => bells.push(a) }), api = createApi(db, { now: () => time, domain, fedi });
  const ask = (u, method, path, body, query = '') => api.handle({ method, path, body, query: new URLSearchParams(query), token: u?.token ?? '' });
  const person = (name, handle) => { const token = (++n).toString(16).padStart(64, '0'), me = ask(null, 'POST', '/account', { token }), u = { token, id: me.id }; ask(u, 'POST', '/account/name', { name, agreed: true }); if (handle) ask(u, 'POST', '/account/handle', { handle }); db.run('UPDATE users SET created = created - ? WHERE id = ?', 40 * DAY, me.id); return u; };
  const writer = (name, handle) => { const u = person(name, handle); db.run('UPDATE users SET fediok = 1 WHERE id = ?', u.id); ask(u, 'POST', '/account/fedi', { on: true, known: true }); return u; };
  const stranger = (name, host = 'mastodon.example') => { const id = `https://${host}/users/${name}`; world.set(id, { id, type: 'Person', preferredUsername: name, name: `<b>${name}</b>`, inbox: `${id}/inbox`, endpoints: { sharedInbox: `https://${host}/inbox` }, url: `https://${host}/@${name}`, publicKey: { id: `${id}#main-key`, owner: id, publicKeyPem: pair.publicKey } }); return id; };
  const knock = (actor, activity, { path = '/inbox', host = domain, twist = (x) => x, at = time } = {}) => { const raw = JSON.stringify({ '@context': 'https://www.w3.org/ns/activitystreams', id: `${actor}#${Math.random()}`, actor, ...activity }), headers = signRequest({ url: `https://${host}${path}`, method: 'POST', body: raw, priv: pair.privateKey, keyId: `${actor}#main-key`, at }); return fedi.take(twist({ method: 'POST', path, headers, raw: Buffer.from(raw) })); };
  const reply = (actor, post, content, more = {}) => ({ type: 'Create', object: { id: `${actor}/${Math.random()}`, type: 'Note', attributedTo: actor, inReplyTo: `https://${domain}/p/${post}`, content, to: [PUBLIC], ...more } });
  return { db, api, fedi, ask, person, writer, stranger, knock, reply, posted, world, bells, later: (ms) => { time += ms; }, now: () => time, answers: (v) => { answer = v; } };
}

test('a signed post proves who wrote it, on the phone and on the server', async () => {
  const s = setup(), u = s.person('Mira', 'mira'), signer = await newSigner(); s.ask(u, 'POST', '/account/sign', { sign: signer.pub });
  const p = s.ask(u, 'POST', '/posts', { kind: 'question', title: ' Soft  beans? ', body: 'How', tags: 'beans' }), sig = await signPost(signer, p);
  s.ask(u, 'POST', `/sign/${p.id}`, { sig }); const seen = s.ask(null, 'GET', `/posts/${p.id}`).post; assert.equal(await isSigned(seen), true); assert.equal(goodSign(seen, signer.pub, seen.sig), true);
  for (const change of [{ title: 'Hard beans?' }, { body: 'How?' }, { created: 1 }, { tags: [] }, { free: true }]) assert.equal(await isSigned({ ...seen, ...change }), false);
  refuses(() => s.ask(u, 'POST', `/sign/${p.id}`, { sig: `${'A'.repeat(86)}==` }), 'bad-sign'); refuses(() => s.ask(s.person('Eve'), 'POST', `/sign/${p.id}`, { sig }), 'not-yours');
  assert.equal(s.ask(u, 'PUT', `/posts/${p.id}`, { title: 'Soft beans', body: 'x' }).sig, ''); // changed words need a new signature
});

test('photos for friends leave the server after 30 days, public ones stay', () => {
  const s = setup(), u = s.person('Mira'), box = `${'A'.repeat(16)}.${'B'.repeat(40)}`;
  const locked = s.ask(u, 'POST', '/photos', { locked: true, data: box }).id, open = s.ask(u, 'POST', '/photos', { alt: 'soup', data: JPG }).id;
  s.ask(u, 'POST', '/posts', { circle: 'friends', kid: 'a'.repeat(16), sealed: box, photo: locked }); s.ask(u, 'POST', '/posts', { kind: 'talk', body: 'soup', photo: open });
  s.later(29 * DAY); s.api.tidy(); assert.equal(s.ask(u, 'GET', `/locked/${locked}`).data, box); s.later(2 * DAY); s.api.tidy(); refuses(() => s.ask(u, 'GET', `/locked/${locked}`), 'not-found'); assert.ok(s.api.photo(open));
  assert.equal(s.ask(u, 'GET', '/friends/posts').posts.length, 1);
});

test('an account moves to another server with its signed posts, and nothing else can sneak in', async () => {
  const serve = (s) => async (url, o = {}) => { const [path, q] = url.replace('/api', '').split('?'); if (path.startsWith('/photos/') && o.method !== 'POST') { const f = s.api.photo(path.slice(8)); return { ok: !!f, arrayBuffer: async () => new Uint8Array(f.data).buffer }; } try { const v = s.api.handle({ method: o.method, path, query: new URLSearchParams(q), body: o.body ? JSON.parse(o.body) : {}, token: o.headers?.authorization?.slice(7) ?? '' }); return { ok: true, json: async () => v }; } catch (e) { return { ok: false, status: e.status, json: async () => ({ error: e.message }) }; } };
  const a = setup('old.example'), b = setup('new.example'), one = createStore(storage()), two = createStore(storage());
  const from = createNet({ storage: storage(), store: one, server: '/api', fetcher: serve(a) }), to = createNet({ storage: storage(), store: two, server: '/api', fetcher: serve(b) });
  await from.create('code-one'); a.later(2 * DAY); b.later(5 * DAY); from.set(await from.call('POST', '/account/name', { name: 'Mira', agreed: true })); from.set(await from.call('POST', '/account/handle', { handle: 'mira' })); one.update((x) => { x.diary.push({ id: 'd'.repeat(16), at: 1, body: 'my note' }); }); await from.sync(); await from.load();
  const photo = (await from.call('POST', '/photos', { alt: 'soup', data: JPG })).id, p = await from.sign(await from.call('POST', '/posts', { kind: 'question', title: 'Soup?', body: 'Which one', photo })); assert.ok(p.sig);
  const { box, left } = await from.pack(); assert.equal(left, 0); assert.equal(box.from, '@mira@old.example'); assert.equal(box.posts.length, 1); assert.ok(!JSON.stringify(box).includes('my note')); assert.ok(!JSON.stringify(box).includes(from.key()));
  await to.create('code-two'); to.set(await to.call('POST', '/account/name', { name: 'Mira', agreed: true })); await to.sync();
  await assert.rejects(to.unpack(box, from.key(), 'wrong-code'), /unknown-key/); const r = await to.unpack(box, from.key(), 'code-one'); assert.deepEqual([r.done, r.missed], [1, 0]); assert.equal(two.get().diary[0].body, 'my note');
  const there = b.ask(null, 'GET', `/people/${to.me().id}`); assert.equal(there.posts[0].title, 'Soup?'); assert.equal(await isSigned(b.ask(null, 'GET', `/posts/${p.id}`).post), true); assert.equal(b.ask(null, 'GET', '/posts').posts.length, 0, 'not in the news');
  await assert.rejects(to.call('POST', '/move/post', { ...box.posts[0], post: { ...box.posts[0].post, id: 'e'.repeat(16) } }), /bad-sign/);
  from.set(await from.call('POST', '/account/moved', { to: '@mira@new.example' })); assert.equal(a.ask(null, 'GET', `/people/${from.me().id}`).moved, '@mira@new.example'); await assert.rejects(from.call('POST', '/account/moved', { to: '@mira@old.example' }), /bad-address/);
});

test('nothing goes to the Fediverse unless the team, the writer and the post all say so', () => {
  const s = setup(), u = s.person('Mira', 'mira'), post = { kind: 'question', title: 'Beans', body: 'x', fedi: true };
  refuses(() => s.ask(u, 'POST', '/account/fedi', { on: true, known: true }), 'fedi-small'); assert.equal(s.ask(u, 'POST', '/posts', post).fedi, false); assert.equal(s.fedi.look('/u/mira', new URLSearchParams(), 'application/activity+json').status, 404);
  s.db.run('UPDATE users SET fediok = 1'); refuses(() => s.ask(u, 'POST', '/account/fedi', { on: true }), 'fedi-know'); s.ask(u, 'POST', '/account/fedi', { on: true, known: true });
  assert.equal(s.ask(u, 'POST', '/posts', { ...post, fedi: undefined }).fedi, false); const p = s.ask(u, 'POST', '/posts', post); assert.equal(p.fedi, true); assert.equal(s.ask(u, 'POST', '/posts', { ...post, kind: 'idea' }).fedi, false);
  const act = { kind: 'event', fedi: true, public: true, title: 'Walk', area: 'Square', town: 'Utrecht', data: { what: 'action', date: '2027-02-01', time: '12:00', seats: 0 } }; refuses(() => s.ask(u, 'POST', '/posts', act), 'fedi-action'); assert.equal(s.ask(u, 'POST', '/posts', { ...act, sure: true }).fedi, true);
  assert.match(s.fedi.look(`/p/${p.id}`, new URLSearchParams(), 'application/activity+json').value.content, /Beans/); assert.deepEqual(s.fedi.look(`/p/${p.id}`, new URLSearchParams(), 'text/html'), { status: 302, to: `/#post-${p.id}` });
  const finger = (r) => s.fedi.look('/.well-known/webfinger', new URLSearchParams({ resource: r })); assert.equal(finger('acct:mira@peas.example').value.links[0].href, 'https://peas.example/u/mira'); assert.equal(finger('acct:mira@other.example').status, 404);
  refuses(() => s.ask(u, 'POST', '/account/handle', { handle: 'mira2' }), s.fedi.look('/u/mira', new URLSearchParams(), 'application/activity+json').status === 200 ? 'handle-known' : '');
});

test('people outside follow, like and answer, and an answer waits for the writer', async () => {
  const s = setup(), u = s.writer('Mira', 'mira'), jon = s.stranger('jon'), p = s.ask(u, 'POST', '/posts', { kind: 'question', title: 'Beans', body: '<script>x</script>', fedi: true });
  assert.equal(await s.knock(jon, { type: 'Follow', object: 'https://peas.example/u/mira' }, { path: '/u/mira/inbox' }), 202); assert.equal(s.fedi.followers(u.id), 1); await s.fedi.post(); assert.equal(s.posted[0].url, `${jon}/inbox`); assert.equal(s.posted[0].body.type, 'Accept');
  const q = s.ask(u, 'POST', '/posts', { kind: 'talk', body: 'Soup & bread', fedi: true, tags: 'soup' }); await s.fedi.post(); const sent = s.posted.at(-1); assert.equal(sent.url, 'https://mastodon.example/inbox'); assert.equal(sent.body.type, 'Create'); assert.match(sent.body.object.content, /Soup &amp; bread/); assert.ok(!sent.body.object.content.includes('<script'));
  await s.knock(jon, { type: 'Like', object: `https://peas.example/p/${p.id}` }); assert.equal(s.ask(null, 'GET', `/posts/${p.id}`).post.likes, 1);
  await s.knock(jon, s.reply(jon, p.id, '<p><a href="x">@mira</a> Soak&nbsp;them<br>overnight &lt;3</p><script>bad()</script>')); assert.equal(s.ask(null, 'GET', `/posts/${p.id}`).away.length, 0); assert.deepEqual(s.bells.at(-1), [u.id, 'away']);
  const w = s.ask(u, 'GET', '/away').waiting; assert.equal(w[0].body, 'Soak them\novernight <3'); assert.equal(w[0].address, '@jon@mastodon.example'); assert.equal(w[0].name, 'jon'); refuses(() => s.ask(s.person('Eve'), 'POST', `/away/${w[0].id}`, { say: 'yes' }), 'not-found');
  s.ask(u, 'POST', `/away/${w[0].id}`, { say: 'yes' }); assert.equal(s.ask(null, 'GET', `/posts/${p.id}`).away.length, 1);
  await s.knock(jon, s.reply(jon, p.id, 'secret', { to: ['https://peas.example/u/mira'] })); assert.equal(s.ask(u, 'GET', '/away').waiting.length, 0, 'a private message is never kept');
  await s.knock(jon, s.reply(jon, p.id, 'rude')); s.ask(u, 'POST', `/away/${s.ask(u, 'GET', '/away').waiting[0].id}`, { say: 'never' }); assert.equal(s.ask(null, 'GET', `/posts/${p.id}`).away.length, 0); assert.equal(s.fedi.followers(u.id), 0); await s.knock(jon, s.reply(jon, p.id, 'again')); await s.knock(jon, { type: 'Follow', object: 'https://peas.example/u/mira' }); assert.equal(s.ask(u, 'GET', '/away').waiting.length, 0); assert.equal(s.fedi.followers(u.id), 0);
  assert.ok(q.fedi);
});

test('a message is only believed from who really sent it, now, and to us', async () => {
  const s = setup(), u = s.writer('Mira', 'mira'), jon = s.stranger('jon'), eve = s.stranger('eve', 'evil.example'), follow = { type: 'Follow', object: 'https://peas.example/u/mira' };
  assert.equal(await s.knock(jon, follow, { twist: (r) => ({ ...r, raw: Buffer.from(String(r.raw).replace('Follow', 'Follow ')) }) }), 401); assert.equal(await s.knock(jon, follow, { at: s.now() - DAY }), 401); assert.equal(await s.knock(jon, follow, { host: 'other.example' }), 401);
  assert.equal(await s.knock(jon, follow, { twist: (r) => ({ ...r, headers: { ...r.headers, signature: r.headers.signature.replace(' digest', '') } }) }), 401); assert.equal(await s.knock(eve, { ...follow, actor: jon }), 401);
  assert.equal(s.fedi.followers(u.id), 0); const p = s.ask(u, 'POST', '/posts', { kind: 'question', title: 'a', body: 'b', fedi: true });
  await s.knock(eve, s.reply(jon, p.id, 'I am jon')); assert.equal(s.ask(u, 'GET', '/away').waiting.length, 0);
  await s.knock(jon, s.reply(jon, p.id, 'real')); const uri = s.db.get('SELECT uri FROM away').uri; await s.knock(eve, { type: 'Delete', object: uri }); assert.equal(s.ask(u, 'GET', '/away').waiting.length, 1); await s.knock(jon, { type: 'Delete', object: uri }); assert.equal(s.ask(u, 'GET', '/away').waiting.length, 0);
  assert.equal(await s.knock(jon, { type: 'constructor' }), 202); assert.equal(await s.fedi.take({ method: 'POST', path: '/inbox', headers: {}, raw: Buffer.from('{') }), 400);
});

test('removing, leaving and blocking servers', async () => {
  const s = setup(), u = s.writer('Mira', 'mira'), t = s.person('Boss'), jon = s.stranger('jon', 'a.bad.example'); s.db.run("UPDATE users SET role = 'team' WHERE id = ?", t.id); const follow = () => s.knock(jon, { type: 'Follow', object: 'https://peas.example/u/mira' });
  await follow(); await s.fedi.post(); const p = s.ask(u, 'POST', '/posts', { kind: 'question', title: 'a', body: 'b', fedi: true }); await s.fedi.post(); s.ask(u, 'DELETE', `/posts/${p.id}`); await s.fedi.post(); assert.deepEqual([s.posted.at(-1).body.type, s.posted.at(-1).body.object.type], ['Delete', 'Tombstone']); assert.equal(s.fedi.look(`/p/${p.id}`, new URLSearchParams(), 'application/activity+json').status, 404);
  refuses(() => s.ask(t, 'POST', '/team/hosts', { host: 'bad.example', on: true }), 'say-why'); assert.equal(s.ask(t, 'POST', '/team/hosts', { host: 'https://Bad.example/', on: true, why: 'spam' }).hosts[0].host, 'bad.example'); assert.equal(s.fedi.followers(u.id), 0); await follow(); assert.equal(s.fedi.followers(u.id), 0);
  s.ask(t, 'POST', '/team/hosts', { host: 'bad.example', on: false }); await follow(); assert.equal(s.fedi.followers(u.id), 1); await s.fedi.post();
  s.answers(500); s.ask(u, 'POST', '/posts', { kind: 'question', title: 'c', body: 'd', fedi: true }); const before = s.posted.length; await s.fedi.post(); await s.fedi.post(); assert.equal(s.posted.length, before + 1, 'waits before it tries again'); s.answers(202); s.later(61000); await s.fedi.post(); assert.equal(s.posted.length, before + 2);
  s.ask(u, 'DELETE', '/account'); await s.fedi.post(); assert.equal(s.posted.at(-1).body.object, 'https://peas.example/u/mira'); s.fedi.tidy(); assert.equal(s.db.all('SELECT * FROM fkeys').length, 0);
});

test('our server never knocks on doors inside', async () => {
  await assert.rejects(reach('https://localhost/'), /address-inside/);
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '172.20.0.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '64:ff9b::7f00:1', '2002:7f00:1::', 'nonsense']) assert.equal(isInside(ip), true, ip);
  for (const ip of ['1.1.1.1', '185.206.224.1', '2606:4700::1111']) assert.equal(isInside(ip), false, ip);
  for (const u of ['http://a.example', 'https://localhost/x', 'https://127.0.0.1/', 'https://[::1]/', 'https://a.example:8080/', 'https://u:p@a.example/', 'https://db.internal/', 'https://0x7f000001/', 'x']) assert.equal(outside(u), null, u); assert.ok(outside('https://a.example/x'));
  assert.equal(plainWords('<p>a</p><p>b &amp;lt; <img src=x onerror=y>c</p>&#x202e;'), 'a\n\nb &lt; c'.replace('\n\n', '\n')); assert.equal(plainWords('x'.repeat(9999)).length, 2000);
});

test('the doors for other servers work over the web, and the second server only reads', async () => {
  const s = setup(), u = s.writer('Mira', 'mira'), copy = openDb(), follower = createFollower(copy, { key: 'k'.repeat(24) }), quiet = { log: () => {} };
  const leader = createLeader(s.db, { url: 'http://x', key: 'k'.repeat(24), fetcher: async (_, o) => { const st = follower.take(o.headers, o.body); return { status: st, ok: st === 200 }; } }); await leader.send(); assert.equal(copy.get('SELECT count(*) AS n FROM users').n, 1);
  for (const second of [false, true]) {
    const fedi = second ? createFediverse(copy, { domain: 'peas.example' }) : s.fedi, web = createWeb(second ? createApi(copy, { domain: 'peas.example', fedi }) : s.api, { fedi, ...quiet, ...(second ? { follower } : {}) }); await new Promise((r) => web.listen(0, r)); const at = `http://127.0.0.1:${web.address().port}`;
    try {
      const a = await fetch(`${at}/u/mira`, { headers: { accept: 'application/activity+json' } }); assert.match(a.headers.get('content-type'), /activity\+json/); assert.equal((await a.json()).preferredUsername, 'mira');
      const h = await fetch(`${at}/u/mira`, { redirect: 'manual' }); assert.equal(h.status, 302); assert.equal(h.headers.get('location'), `/#person-${u.id}`);
      assert.equal((await fetch(`${at}/inbox`, { method: 'POST', body: '{}' })).status, second ? 503 : 400); assert.equal((await fetch(`${at}/`)).status, 200); assert.equal((await fetch(`${at}/api/status`)).status, 200);
    } finally { web.closeAllConnections(); await new Promise((r) => web.close(r)); }
  }
});
