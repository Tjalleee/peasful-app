// The door to the Fediverse (ActivityPub): people on Mastodon and other servers can follow a writer here, like and answer.
// Three rules: a writer turns it on, only what they send leaves, and an answer from outside waits until the writer says yes.
// We don't bring in other people's posts. That keeps our storage small and other people's words where they belong.
import { createHash, createPublicKey, createSign, createVerify, generateKeyPairSync, randomBytes } from 'node:crypto';
import { lookup } from 'node:dns';
import { request } from 'node:https';
import { BlockList, isIP } from 'node:net';

const DAY = 86400000, PUBLIC = 'https://www.w3.org/ns/activitystreams#Public', TYPE = 'application/activity+json';
const CONTEXT = ['https://www.w3.org/ns/activitystreams', 'https://w3id.org/security/v1', { toot: 'http://joinmastodon.org/ns#', discoverable: 'toot:discoverable', manuallyApprovesFollowers: 'as:manuallyApprovesFollowers', Hashtag: 'as:Hashtag', alsoKnownAs: { '@id': 'as:alsoKnownAs', '@type': '@id' }, movedTo: { '@id': 'as:movedTo', '@type': '@id' } }];
// What makes sense outside Peasful. Votes, polls and ideas are about Peasful itself, and giving things away is for people nearby.
export const AWAY = ['talk', 'question', 'recipe', 'challenge', 'event'];

// Never let a stranger make our server knock on doors inside our own network.
const INSIDE = new BlockList(), INSIDE6 = new BlockList(); // apart, because a rule for mapped addresses would catch every old one
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]]) INSIDE.addSubnet(a, n, 'ipv4');
for (const [a, n] of [['::', 96], ['::ffff:0:0', 96], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64], ['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) INSIDE6.addSubnet(a, n, 'ipv6');
export const isInside = (ip) => { const v = isIP(ip); return !v || (v === 6 ? INSIDE6.check(ip, 'ipv6') : INSIDE.check(ip, 'ipv4')); };
const carefully = (host, opts, done) => lookup(host, { ...opts, all: true }, (e, list) => { if (e) { done(e); return; } if (!list.length || list.some((x) => isInside(x.address))) { done(new Error('address-inside')); return; } if (opts.all) done(null, list); else done(null, list[0].address, list[0].family); });
export const outside = (v) => { try { const u = new URL(v); return u.protocol === 'https:' && !u.port && !u.username && !u.password && !isIP(u.hostname.replace(/^\[|\]$/g, '')) && u.hostname.includes('.') && !/\.(local|localhost|internal|lan|home|onion)$/.test(u.hostname) && v.length < 2000 ? u : null; } catch { return null; } };
// One request, no redirects, small answers only.
export const reach = (url, { method = 'GET', headers = {}, body = '' } = {}) => new Promise((ok, bad) => {
  const r = request(url, { method, headers: { ...headers, ...(body ? { 'content-length': Buffer.byteLength(body) } : {}) }, lookup: carefully, timeout: 8000, signal: AbortSignal.timeout(15000) }, (res) => { const parts = []; let size = 0; res.on('data', (c) => { size += c.length; if (size > 262144) r.destroy(new Error('too-big')); else parts.push(c); }); res.on('end', () => ok({ status: res.statusCode, text: Buffer.concat(parts).toString('utf8') })); res.on('error', bad); });
  r.on('timeout', () => r.destroy(new Error('too-slow'))); r.on('error', bad); r.end(body);
});

const digest = (body) => `SHA-256=${createHash('sha256').update(body).digest('base64')}`;
export function signRequest({ url, method, body = '', priv, keyId, at = Date.now() }) {
  const u = new URL(url), date = new Date(at).toUTCString(), lines = [['(request-target)', `${method.toLowerCase()} ${u.pathname}${u.search}`], ['host', u.host], ['date', date], ...(body ? [['digest', digest(body)]] : [])];
  const signature = createSign('sha256').update(lines.map(([k, v]) => `${k}: ${v}`).join('\n')).sign(priv, 'base64');
  return { host: u.host, date, ...(body ? { digest: digest(body) } : {}), signature: `keyId="${keyId}",algorithm="rsa-sha256",headers="${lines.map(([k]) => k).join(' ')}",signature="${signature}"` };
}

const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// From someone else's HTML we keep only the words.
export const plainWords = (html, most = 2000) => String(html ?? '').slice(0, 60000).replace(/<(script|style)\b[^]*?<\/\1\s*>/gi, '').replace(/<br\s*\/?>|<\/(p|li|div|blockquote|h\d)>/gi, '\n').replace(/<[^>]*>?/g, '')
  .replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|lt|gt|quot|apos|nbsp|amp);/gi, (_, x) => { const k = x.toLowerCase(), n = k.startsWith('#x') ? parseInt(k.slice(2), 16) : k[0] === '#' ? Number(k.slice(1)) : 0; return n ? (n > 0x10ffff || (n >= 0xd800 && n < 0xe000) ? '' : String.fromCodePoint(n)) : { lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', amp: '&' }[k] ?? ''; })
  .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[^\S\n]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, most);
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => (typeof x === 'string' ? x : x?.id)).filter((x) => typeof x === 'string');
const idOf = (v) => (typeof v === 'string' ? v : typeof v?.id === 'string' ? v.id : '');

export function createFediverse(db, { domain, now = Date.now, fetcher = reach, tell = () => {}, log = console.error }) {
  const base = `https://${domain}`, newId = () => randomBytes(8).toString('hex'), known = new Map(), newKeys = () => generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  let own = JSON.parse(db.get("SELECT v FROM settings WHERE k = 'fediverse'")?.v ?? 'null');
  const ours = () => { if (!own) { const k = newKeys(); own = { pub: k.publicKey, priv: k.privateKey }; db.run("INSERT INTO settings(k, v) VALUES('fediverse', ?)", JSON.stringify(own)); } return own; };
  const home = (u) => `${base}/u/${u.handle}`, at = (id) => `${base}/p/${id}`;
  const writer = (handle) => db.get("SELECT * FROM users WHERE handle = ? AND name <> '' AND fedi = 1 AND fediok = 1", String(handle).toLowerCase());
  const keysOf = (id) => { let k = db.get('SELECT * FROM fkeys WHERE user = ?', id); if (!k) { const n = newKeys(); db.run('INSERT INTO fkeys(user, pub, priv, actor, created) VALUES(?, ?, ?, ?, ?)', id, n.publicKey, n.privateKey, home(db.get('SELECT handle FROM users WHERE id = ?', id)), now()); k = db.get('SELECT * FROM fkeys WHERE user = ?', id); } return k; };
  const banned = (host) => !!db.get("SELECT 1 FROM hosts WHERE ?1 = host OR ?1 LIKE '%.' || host", host);

  const actor = (u) => ({ '@context': CONTEXT, id: home(u), type: 'Person', preferredUsername: u.handle, name: u.name, summary: u.words ? `<p>${esc(u.words).replace(/\n+/g, '<br>')}</p>` : '', url: `${base}/#person-${u.id}`, inbox: `${home(u)}/inbox`, outbox: `${home(u)}/outbox`, followers: `${home(u)}/followers`, following: `${home(u)}/following`, endpoints: { sharedInbox: `${base}/inbox` }, manuallyApprovesFollowers: false, discoverable: true, published: new Date(u.created).toISOString(), publicKey: { id: `${home(u)}#main-key`, owner: home(u), publicKeyPem: keysOf(u.id).pub }, ...(u.aka ? { alsoKnownAs: [u.aka] } : {}), ...(u.moved ? { movedTo: awayHome(u.moved) } : {}) });
  const awayHome = (address) => { const [, name, host] = /^@([^@]+)@(.+)$/.exec(address) ?? []; return `https://${host}/u/${name}`; };
  const words = (p) => {
    const d = p.data ? JSON.parse(p.data) : {}, para = (v) => v.split('\n').filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join(''), rows = (v) => `<p>${v.map(esc).join('<br>')}</p>`, tags = p.tags.split(' ').filter(Boolean);
    return [p.kind === 'talk' && p.body.startsWith(p.title.replace(/…$/, '')) ? '' : `<p><strong>${esc(p.title)}</strong></p>`, p.kind === 'event' ? rows([`${d.date}, ${d.time}`, [p.area, p.town].filter(Boolean).join(', ')]) : '', para(p.body), p.kind === 'recipe' ? `${rows(d.items)}${rows(d.steps.map((x, i) => `${i + 1}. ${x}`))}<p>CC BY-SA 4.0, ${esc(d.by ?? '')}</p>` : '',
      `<p><a href="${base}/#post-${p.id}">${esc(domain)}</a></p>`, tags.length ? `<p>${tags.map((t) => `<a href="${base}/#community" class="mention hashtag" rel="tag">#<span>${esc(t.replaceAll('-', ''))}</span></a>`).join(' ')}</p>` : ''].join('');
  };
  const note = (p, u) => ({ id: at(p.id), type: 'Note', attributedTo: home(u), content: words(p), url: `${base}/#post-${p.id}`, published: new Date(p.created).toISOString(), ...(p.edited ? { updated: new Date(now()).toISOString() } : {}), to: [PUBLIC], cc: [`${home(u)}/followers`],
    tag: p.tags.split(' ').filter(Boolean).map((t) => ({ type: 'Hashtag', name: `#${t.replaceAll('-', '')}`, href: `${base}/#community` })), ...(p.photo ? { attachment: [{ type: 'Image', mediaType: 'image/jpeg', url: `${base}/api/photos/${p.photo}`, name: db.get('SELECT alt FROM photos WHERE id = ?', p.photo)?.alt ?? '' }] } : {}) });
  const sent = (id) => { const p = /^[a-f0-9]{16}$/.test(id) && db.get("SELECT * FROM posts WHERE id = ? AND fedi = 1 AND hidden = '' AND title <> '' AND circle = '' AND author IS NOT NULL", id); return p || null; };

  // Outgoing post goes into a queue in the database, so nothing is lost when either side is away for a while.
  const mail = (user, inbox, activity) => { if (!outside(inbox) || banned(new URL(inbox).hostname)) return; keysOf(user); db.run('INSERT INTO outq(id, user, inbox, body, tries, due) VALUES(?, ?, ?, ?, 0, ?)', newId(), user, inbox, JSON.stringify({ '@context': CONTEXT, ...activity }), now()); };
  const toFollowers = (user, activity) => { for (const { box } of db.all("SELECT DISTINCT CASE shared WHEN '' THEN inbox ELSE shared END AS box FROM followers WHERE user = ?", user)) mail(user, box, activity); };
  const about = (type, p, u, object = note(p, u)) => ({ id: `${at(p.id)}#${type.toLowerCase()}-${newId()}`, type, actor: home(u), to: [PUBLIC], cc: [`${home(u)}/followers`], published: new Date(now()).toISOString(), object });
  const userOf = (id) => db.get('SELECT * FROM users WHERE id = ?', id);

  async function fetchActor(id, fresh = false) {
    const old = known.get(id); if (old && !fresh && now() - old.at < 3600000) return old;
    const u = outside(id); if (!u) throw new Error('bad-actor');
    const url = new URL(id); url.hash = '';
    const r = await fetcher(url.href, { method: 'GET', headers: { accept: `${TYPE}, application/ld+json; profile="https://www.w3.org/ns/activitystreams"`, 'user-agent': `Peasful (+${base}/)`, ...signRequest({ url: url.href, method: 'GET', priv: ours().priv, keyId: `${base}/actor#main-key`, at: now() }) } });
    if (r.status === 410 || r.status === 404) { const e = new Error('gone'); e.gone = true; throw e; }
    if (r.status !== 200) throw new Error(`actor ${r.status}`);
    const a = JSON.parse(r.text), key = Array.isArray(a.publicKey) ? a.publicKey[0] : a.publicKey, same = (v) => outside(v)?.host === u.host;
    if (a.id !== id || !outside(a.inbox) || !same(a.inbox) || typeof key?.publicKeyPem !== 'string' || key.owner !== id) throw new Error('bad-actor');
    if (createPublicKey(key.publicKeyPem).asymmetricKeyType !== 'rsa') throw new Error('bad-key');
    const name = plainWords(a.preferredUsername, 60).replace(/[\s@]/g, '') || 'someone', out = { id, at: now(), key: key.publicKeyPem, keyId: key.id, inbox: a.inbox, shared: same(a.endpoints?.sharedInbox) ? a.endpoints.sharedInbox : '', name: plainWords(a.name, 40).replace(/\n/g, ' ') || name, address: `@${name}@${u.hostname}`, url: same(typeof a.url === 'string' ? a.url : '') ? a.url : id };
    if (known.size > 2000) known.clear();
    known.set(id, out); return out;
  }
  // Who really sent this? Returns the sender, or throws.
  async function check({ method, path, headers, raw }, sender) {
    const sig = Object.fromEntries([...String(headers.signature ?? '').matchAll(/([a-zA-Z]+)="([^"]*)"/g)].map((m) => [m[1], m[2]])), names = (sig.headers ?? '').toLowerCase().split(' ');
    if (!sig.keyId || !sig.signature || !['(request-target)', 'host', 'date', 'digest'].every((x) => names.includes(x)) || new Set(names).size !== names.length) throw new Error('no-signature');
    if (sig.algorithm && !['rsa-sha256', 'hs2019'].includes(sig.algorithm)) throw new Error('bad-algorithm');
    if (!(Math.abs(now() - Date.parse(headers.date)) < DAY / 2)) throw new Error('old');
    if (!String(headers.digest ?? '').split(',').some((x) => /^sha-256=/i.test(x.trim()) && x.trim().slice(8) === digest(raw).slice(8))) throw new Error('bad-digest');
    // Our own name, not the one in the request: a message for another server can't be used here.
    const text = names.map((k) => `${k}: ${k === '(request-target)' ? `${method.toLowerCase()} ${path}` : k === 'host' ? domain : headers[k] ?? ''}`).join('\n');
    for (const fresh of [false, true]) { const a = await fetchActor(sender, fresh); if (a.keyId === sig.keyId && createVerify('sha256').update(text).verify(a.key, sig.signature, 'base64')) return a; if (a.at === now() && !fresh) break; }
    throw new Error('bad-signature');
  }
  const says = (user, id) => db.get('SELECT say FROM awaypeople WHERE user = ? AND actor = ?', user, id)?.say ?? '';
  const mineOf = (url) => (typeof url === 'string' && url.startsWith(`${base}/p/`) ? sent(url.slice(base.length + 3)) : null);
  const whom = (url) => (typeof url === 'string' && url.startsWith(`${base}/u/`) ? writer(url.slice(base.length + 3)) : null);
  const handlers = {
    Follow(a, from) { const u = whom(idOf(a.object)); if (!u || u.stopped || says(u.id, from.id) === 'never') return;
      if (db.get('SELECT count(*) AS n FROM followers WHERE user = ?', u.id).n >= 100000) return;
      db.run('INSERT INTO followers(user, actor, inbox, shared, created) VALUES(?1, ?2, ?3, ?4, ?5) ON CONFLICT(user, actor) DO UPDATE SET inbox = ?3, shared = ?4', u.id, from.id, from.inbox, from.shared, now());
      mail(u.id, from.inbox, { id: `${home(u)}#accept-${newId()}`, type: 'Accept', actor: home(u), object: { id: idOf(a), type: 'Follow', actor: from.id, object: home(u) } }); },
    Like(a, from) { const p = mineOf(idOf(a.object)); if (p && says(p.author, from.id) !== 'never') db.run('INSERT INTO likes(post, actor, created) VALUES(?, ?, ?) ON CONFLICT DO NOTHING', p.id, from.id, now()); },
    Undo(a, from) { const o = a.object, type = typeof o === 'object' ? o?.type : ''; if (typeof o === 'object' && idOf(o?.actor) && idOf(o.actor) !== from.id) return;
      if (type === 'Follow') { const u = whom(idOf(o.object)); if (u) db.run('DELETE FROM followers WHERE user = ? AND actor = ?', u.id, from.id); }
      if (type === 'Like') { const p = mineOf(idOf(o.object)); if (p) db.run('DELETE FROM likes WHERE post = ? AND actor = ?', p.id, from.id); } },
    Create(a, from) { const o = a.object; if (typeof o !== 'object' || !['Note', 'Article', 'Page'].includes(o?.type) || idOf(o.attributedTo) !== from.id || outside(idOf(o))?.host !== new URL(from.id).host) return;
      const p = mineOf(idOf(o.inReplyTo)); if (!p) return;
      // A private message must never end up on a public page.
      if (![...list(o.to), ...list(o.cc)].some((x) => [PUBLIC, 'as:Public', 'Public'].includes(x))) return;
      const u = userOf(p.author), say = says(u.id, from.id), body = plainWords(o.content).replace(/^(@\S+\s+)+/, ''); if (!body || u.fedireplies === 'off' || say === 'never') return;
      if (db.get('SELECT count(*) AS n FROM away WHERE actor = ? AND created > ?', from.id, now() - DAY).n >= 20 || db.get('SELECT count(*) AS n FROM away WHERE post = ? AND ok = 0', p.id).n >= 200) return;
      const r = db.run('INSERT INTO away(id, uri, post, actor, name, address, url, body, created, ok) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(uri) DO NOTHING', newId(), idOf(o), p.id, from.id, from.name, from.address, outside(o.url)?.host === new URL(from.id).host ? o.url : idOf(o), body, now(), say === 'always' ? 1 : 0);
      if (r.changes) tell(u.id, 'away'); },
    // Changed words have to be looked at again.
    Update(a, from) { const o = a.object; if (typeof o !== 'object') return; const old = db.get('SELECT * FROM away WHERE uri = ? AND actor = ?', idOf(o), from.id), body = plainWords(o?.content).replace(/^(@\S+\s+)+/, ''); if (!old || !body || body === old.body) return; const p = db.get('SELECT author FROM posts WHERE id = ?', old.post); db.run('UPDATE away SET body = ?, ok = ? WHERE id = ?', body, says(p?.author ?? '', from.id) === 'always' ? 1 : 0, old.id); },
    Delete(a, from) { const id = idOf(a.object); if (id === from.id) leave(from.id); else db.run('DELETE FROM away WHERE uri = ? AND actor = ?', id, from.id); },
  };
  const leave = (id) => { for (const t of ['followers', 'away', 'likes']) db.run(`DELETE FROM ${t} WHERE actor = ?`, id); known.delete(id); };

  let busy = false;
  const self = {
    domain, sent, words,
    likes: (id) => db.get('SELECT count(*) AS n FROM likes WHERE post = ?', id).n,
    followers: (id) => db.get('SELECT count(*) AS n FROM followers WHERE user = ?', id).n,
    publish(id) { const p = sent(id), u = p && userOf(p.author); if (p && !u.stopped) toFollowers(u.id, about('Create', p, u)); },
    update(id) { const p = sent(id), u = p && userOf(p.author); if (p && !u.stopped) toFollowers(u.id, about('Update', p, u)); },
    // Ask everyone who got it to throw it away. We can ask, we can't make them.
    remove(p) { const u = p?.fedi && userOf(p.author); if (u?.handle) toFollowers(u.id, about('Delete', p, u, { id: at(p.id), type: 'Tombstone' })); },
    goodbye(u) { if (u.handle && db.get('SELECT 1 FROM fkeys WHERE user = ?', u.id)) toFollowers(u.id, { id: `${home(u)}#delete-${newId()}`, type: 'Delete', actor: home(u), to: [PUBLIC], object: home(u) }); },
    moved(u) { if (u.fedi && u.handle) toFollowers(u.id, { id: `${home(u)}#move-${newId()}`, type: 'Move', actor: home(u), object: home(u), target: awayHome(u.moved), to: [`${home(u)}/followers`] }); },
    ban(host, on, why = '') { if (on) db.together(() => { db.run('INSERT INTO hosts(host, why, created) VALUES(?1, ?2, ?3) ON CONFLICT(host) DO UPDATE SET why = ?2', host, why, now()); for (const t of ['followers', 'away', 'likes']) for (const { actor: x } of db.all(`SELECT DISTINCT actor FROM ${t}`)) { const h = new URL(x).hostname; if (h === host || h.endsWith(`.${host}`)) db.run(`DELETE FROM ${t} WHERE actor = ?`, x); } }); else db.run('DELETE FROM hosts WHERE host = ?', host); },
    // Pages other servers read. Returns undefined when it isn't ours.
    look(path, query, accept = '') {
      const json = (value, type = TYPE) => ({ status: 200, type, value }), wants = /application\/(activity\+json|ld\+json)/.test(accept), none = { status: 404, type: 'application/json', value: { error: 'not-found' } };
      if (path === '/.well-known/webfinger') { const m = /^acct:@?([^@]+)@([^@]+)$/i.exec(query.get('resource') ?? ''), by = m ? (m[2].toLowerCase() === domain ? writer(m[1]) : null) : whom(query.get('resource') ?? ''); return by ? json({ subject: `acct:${by.handle}@${domain}`, aliases: [home(by)], links: [{ rel: 'self', type: TYPE, href: home(by) }, { rel: 'http://webfinger.net/rel/profile-page', type: 'text/html', href: `${base}/#person-${by.id}` }] }, 'application/jrd+json') : none; }
      if (path === '/.well-known/nodeinfo') return json({ links: [{ rel: 'http://nodeinfo.diaspora.software/ns/schema/2.1', href: `${base}/nodeinfo/2.1` }] }, 'application/json');
      if (path === '/nodeinfo/2.1') return json({ version: '2.1', software: { name: 'peasful', version: '1', repository: 'https://github.com/Tjalleee/peasful-app' }, protocols: ['activitypub'], services: { inbound: [], outbound: [] }, openRegistrations: true, usage: { users: { total: db.get('SELECT count(*) AS n FROM users WHERE fedi = 1 AND fediok = 1').n }, localPosts: db.get("SELECT count(*) AS n FROM posts WHERE fedi = 1 AND hidden = ''").n }, metadata: {} }, 'application/json');
      if (path === '/actor') return json({ '@context': CONTEXT, id: `${base}/actor`, type: 'Application', preferredUsername: domain, name: 'Peasful', inbox: `${base}/inbox`, outbox: `${base}/actor/outbox`, publicKey: { id: `${base}/actor#main-key`, owner: `${base}/actor`, publicKeyPem: ours().pub } });
      let m = /^\/p\/([a-f0-9]{16})$/.exec(path);
      if (m) { const p = sent(m[1]); if (!p) return none; return wants ? json({ '@context': CONTEXT, ...note(p, userOf(p.author)) }) : { status: 302, to: `/#post-${p.id}` }; }
      m = /^\/u\/([a-z0-9_]{3,20})(\/(outbox|followers|following))?$/i.exec(path); if (!m) return undefined;
      const u = writer(m[1]); if (!u) return none;
      if (!m[2]) return wants ? json(actor(u)) : { status: 302, to: `/#person-${u.id}` };
      const id = `${home(u)}/${m[3]}`;
      if (m[3] === 'outbox') { const posts = db.all("SELECT * FROM posts WHERE author = ? AND fedi = 1 AND hidden = '' AND title <> '' ORDER BY n DESC LIMIT 20", u.id); return json({ '@context': CONTEXT, id, type: 'OrderedCollection', totalItems: posts.length, orderedItems: posts.map((p) => ({ id: `${at(p.id)}#create`, type: 'Create', actor: home(u), published: new Date(p.created).toISOString(), to: [PUBLIC], cc: [`${home(u)}/followers`], object: note(p, u) })) }); }
      // Only how many, never who.
      return json({ '@context': CONTEXT, id, type: 'OrderedCollection', totalItems: m[3] === 'followers' ? self.followers(u.id) : 0 });
    },
    isInbox: (path) => path === '/inbox' || /^\/u\/[a-z0-9_]{3,20}\/inbox$/i.test(path),
    async take(req) {
      let a; try { a = JSON.parse(req.raw); } catch { return 400; }
      const sender = idOf(a?.actor), u = outside(sender); if (!a || !u || typeof a.type !== 'string') return 400;
      if (banned(u.hostname)) return 202; // no word about it: they needn't know
      let from; try { from = await check(req, sender); } catch (e) { if (e.gone && a.type === 'Delete' && idOf(a.object) === sender) { leave(sender); return 202; } return 401; }
      if (Object.hasOwn(handlers, a.type)) handlers[a.type](a, from);
      return 202;
    },
    async post() {
      if (busy) return; busy = true;
      try {
        await Promise.all(db.all('SELECT * FROM outq WHERE due <= ? ORDER BY due LIMIT 20', now()).map(async (m) => {
          const k = db.get('SELECT * FROM fkeys WHERE user = ?', m.user); let status = 0;
          if (k) try { status = (await fetcher(m.inbox, { method: 'POST', body: m.body, headers: { 'content-type': TYPE, accept: TYPE, 'user-agent': `Peasful (+${base}/)`, ...signRequest({ url: m.inbox, method: 'POST', body: m.body, priv: k.priv, keyId: `${k.actor}#main-key`, at: now() }) } })).status; } catch (e) { status = e.message === 'address-inside' ? 400 : 0; }
          if (status === 410) db.run('DELETE FROM followers WHERE inbox = ?1 OR shared = ?1', m.inbox);
          // Wait longer each time: a minute, four, a quarter of an hour, and so on for about three days.
          if (!k || (status >= 200 && status < 300) || (status >= 400 && status < 500 && ![401, 408, 429].includes(status)) || m.tries >= 6) db.run('DELETE FROM outq WHERE id = ?', m.id);
          else db.run('UPDATE outq SET tries = tries + 1, due = ? WHERE id = ?', now() + 60000 * 4 ** m.tries, m.id);
        }));
      } catch (e) { log(`Fediverse: ${e.message}`); } finally { busy = false; }
    },
    tidy() { db.run('DELETE FROM away WHERE ok = 0 AND created < ?', now() - 60 * DAY); db.run('DELETE FROM fkeys WHERE user NOT IN (SELECT id FROM users) AND user NOT IN (SELECT user FROM outq)'); },
  };
  return self;
}
