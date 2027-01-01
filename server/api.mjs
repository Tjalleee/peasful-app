// What the server can do. It never sees a password, an email address or anything people track about themselves:
// synced data arrives locked, and only the person's own devices have the key.
import { createHash, createPublicKey, randomBytes, verify } from 'node:crypto';
import { animalWords, cleanDish } from '../js/cookbook.js';
import { cleanChallenge } from '../js/challenge.js';

import { builtIn, cleanLine } from '../js/wiki.js';
import { loadRecipes } from '../js/recipes.js';
import { postText } from '../js/signed.js';
import { AWAY } from './fediverse.mjs';
import { HOSTS } from './push.mjs';
await loadRecipes(); // tips may be about a recipe

const DAY = 86400000;
// What people can choose to hear about. In the app everything is on except votes, on the phone everything is off.
export const NEWS = ['answer', 'seat', 'ask', 'friend', 'vote', 'away', 'mail', 'help'];
const choices = (v) => { let x = {}; try { x = JSON.parse(v || '{}'); } catch { /* start again */ } return { app: Array.isArray(x.app) ? x.app : ['answer', 'seat', 'ask', 'friend', 'away', 'mail', 'help'], phone: Array.isArray(x.phone) ? x.phone : [] }; };
export const LIMITS = { copy: 1500000, room: 60000, posts: 5, firstDayPosts: 2, replies: 40, votes: 200, reports: 20, hideAfter: 3, page: 20, roomDays: 180, photo: 400000, photoDays: 30, moved: 300, lines: 10, firstDayLines: 3, right: 3, mail: 300, mailSize: 12000, mailKept: 500, help: 5, helpLines: 20, helpDays: 180 };
// Words that ask for an extra pair of eyes, in five languages. Too many hits is fine, a miss is not.
const CAREFUL = /alerg|celía|cœliaque|coeliaque|veneno|tóxic|toxique|\bcrud[oa]|\bcrue?s?\b|beb[eé]|niñ[oa]|enfant|embaraz|enceinte|lactan|allait|medicamento|médicament|salud|santé|\bcura|guéri|enferm|malad|segur|sécurité|danger|conserv|cáncer|sangre|\bsang\b|corazón|cœur|hierro|\bfer\b|proteín|protéin|calcio|yodo|\biode|silvestre|sauvage|moho|moisi|fuego|\bfeu\b|nuez|nueces|noix|cacahu|allerg|intoler|gluten|coeliac|celia|zöliak|poison|toxic|giftig|vergift|\braw\b|rauw|\broh|baby|child|\bkind(er|ern|eren|je|jes)\b|\b(je|jouw|een|het|ein|dein|das|dem) kind\b|pregnan|zwanger|schwanger|breastfe|borstvoed|stillen|medicin|medicijn|medikament|health|gezond|gesund|\bcure|genees|heil|vitamin|disease|illness|ziek|krank|\bsafe|unsafe|veilig|sicher|botul|preserv|\bcann|inmaak|einmach|wecken|ferment|diabet|suikerziek|cancer|kanker|krebs|blood|bloed|\bblut|heart|\bhart|herz|\biron|ijzer|eisen|protein|eiwit|eiweiß|calci|iod|jood|\bjod|wild|forag|pluk|sammel|mould|mold|schimmel|fire|brand|\bnuts?\b|noten|nüsse|soja|\bsoy/i;
// What people can organise. Food is in it for the first two only.
export const EVENTS = ['eat', 'cook', 'garden', 'walk', 'market', 'film', 'help', 'action', 'left', 'animals'];
// What a host can say about getting in and joining in.
export const ACCESS = ['level', 'toilet', 'seat', 'quiet', 'sign', 'caption', 'loop', 'dog'];
export const KINDS = ['talk', 'question', 'idea', 'recipe', 'challenge', 'vote', 'event', 'share', 'poll'];
// What someone can ask the team about. An appeal is about something the team hid or someone it stopped.
export const TOPICS = ['question', 'broken', 'account', 'safety', 'appeal', 'privacy', 'money', 'access', 'hands', 'other'];
const STATUS = ['', 'looking', 'planned', 'built', 'no'];
const REASONS = ['unkind', 'animals', 'unsafe', 'spam', 'private', 'illegal', 'other'];
const hash = (v) => createHash('sha256').update(v).digest('hex');
const newId = () => randomBytes(8).toString('hex');

export class Refused extends Error { constructor(status, code) { super(code); this.status = status; } }
const no = (status, code) => { throw new Refused(status, code); };
const line = (v, max) => (typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200d' ? c : ' ')).replace(/\s+/g, ' ').trim().slice(0, max) : '');
const lines = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '');
const isId = (v) => typeof v === 'string' && /^[a-f0-9]{16}$/.test(v);
const HEX64 = /^[a-f0-9]{64}$/;
const SEALED = /^[A-Za-z0-9+/=]{16}\.[A-Za-z0-9+/=]{20,}$/;
const HANDLE = /^[a-z0-9_]{3,20}$/;
const LINK = /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|ru|shop|xyz|info|biz|top)\b/i;

const ADDRESS = /^@[a-z0-9_]{3,20}@([a-z0-9-]+\.)+[a-z]{2,}$/;
// Was this post signed with this key, exactly as it stands here?
export function goodSign(p, pub, sig) {
  try { const raw = Buffer.from(pub, 'base64'); if (raw.length !== 65 || raw[0] !== 4 || !/^[A-Za-z0-9+/]{86}==$/.test(sig)) return false;
    const key = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') } });
    return verify('sha256', Buffer.from(postText(p, pub)), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64')); } catch { return false; }
}
const tidy = (v) => String(v ?? '').trim();
// "#Vegan Amsterdam, zero-waste" becomes three plain words. Letters of any language, no spaces.
export const cleanTags = (v) => [...new Set((Array.isArray(v) ? v.join(' ') : String(v ?? '')).slice(0, 400).normalize('NFC').toLowerCase().split(/[\s,#]+/).map((x) => x.replace(/[^\p{L}\p{N}-]/gu, '').replace(/^-+|-+$/g, '').slice(0, 30)).filter((x) => x.length > 1))].slice(0, 5);
export function createApi(db, { now = () => Date.now(), bell = () => {}, vapid = '', domain = '', fedi = null } = {}) {
  const who = (token) => (token && HEX64.test(token) ? db.get('SELECT * FROM users WHERE auth = ?', hash(token)) : undefined);
  const since = (table, user, column = 'author') => db.get(`SELECT count(*) AS n FROM ${table} WHERE ${column} = ? AND created > ?`, user, now() - DAY).n;
  const member = (u) => { if (!u) no(401, 'sign-in'); return u; };
  // To write in public you need a name, and not be stopped by the team.
  const speaker = (u) => { member(u); if (u.stopped) no(403, 'stopped'); if (!u.name) no(403, 'name-first'); return u; };
  const team = (u) => { member(u); if (u.role !== 'team') no(403, 'team-only'); return u; };
  const noSpam = (u, text) => { if (now() - u.created < DAY && u.role !== 'team' && LINK.test(text)) no(422, 'links-later'); };
  // Rings at most once an hour per phone, and never between ten at night and eight in the morning where that person is.
  const tell = (id, what) => {
    const u = db.get('SELECT notify FROM users WHERE id = ?', id);
    if (!u || !choices(u.notify).phone.includes(what)) return;
    for (const p of db.all('SELECT * FROM pushes WHERE user = ?', id)) { const h = new Date(now() + p.hours * 60000).getUTCHours(); if (h >= 22 || h < 8 || now() - p.last < 3600000) continue; db.run('UPDATE pushes SET last = ? WHERE endpoint = ?', now(), p.endpoint); bell(p.endpoint); }
  };
  const areFriends = (x, y) => !!db.get('SELECT 1 FROM friends WHERE ok = 1 AND ((a = ?1 AND b = ?2) OR (a = ?2 AND b = ?1))', x, y);
  // Friends posts are for the writer and their friends. Not even for the team.
  const visible = (row, u) => (row.circle ? !!u && (u.id === row.author || areFriends(u.id, row.author)) : !row.hidden || (u && (u.id === row.author || u.role === 'team')));
  const findPost = (id, u) => { const p = isId(id) && db.get('SELECT * FROM posts WHERE id = ?', id); if (!p || !visible(p, u)) no(404, 'not-found'); return p; };
  const target = (id, u) => {
    if (!isId(id)) no(404, 'not-found');
    const post = db.get('SELECT * FROM posts WHERE id = ?', id), reply = post ? undefined : db.get('SELECT * FROM replies WHERE id = ?', id), row = post ?? reply ?? db.get('SELECT *, NULL AS author FROM away WHERE id = ? AND ok = 1', id);
    if (!row) { const l = db.get("SELECT *, name AS title FROM guide WHERE id = ? AND state <> 'no'", id); if (l && visible(l, u)) return { table: 'guide', row: l }; }
    if (!row || !visible(row, u)) no(404, 'not-found');
    if (!post) findPost(row.post, u);
    return { table: post ? 'posts' : reply ? 'replies' : 'away', row };
  };
  const person = (id) => { const p = id && db.get('SELECT id, name, handle, role, supporter, badge FROM users WHERE id = ?', id); return p ? { id: p.id, name: p.name, handle: p.handle ?? '', address: p.handle && domain ? `@${p.handle}@${domain}` : '', team: p.role === 'team', supporter: !!(p.supporter && p.badge) } : null; };
  const voted = (id, u) => !!u && !!db.get('SELECT 1 FROM votes WHERE user = ? AND target = ?', u.id, id);
  const showPost = (p, u, full = false) => {
    const out = { n: p.n, id: p.id, kind: p.kind, circle: p.circle, kid: p.kid, free: !!p.free, by: person(p.author), title: p.title, body: full || p.circle ? p.body : p.body.slice(0, 240), created: p.created, edited: !!p.edited, area: p.area, town: p.town, tags: p.tags.split(' ').filter(Boolean), photo: p.photo ? { id: p.photo, alt: '', sum: '', ...db.get('SELECT alt, sum FROM photos WHERE id = ?', p.photo) } : null, fedi: !!p.fedi, replies: p.replies, hidden: p.hidden, mine: !!u && u.id === p.author, votes: p.votes, voted: voted(p.id, u) };
    if (p.data && full) out.data = JSON.parse(p.data);
    if (full && !p.circle) Object.assign(out, { sig: p.sig, signer: p.signer, likes: p.fedi && fedi ? fedi.likes(p.id) : 0 });
    if (p.kind === 'question') out.best = p.best;
    if (p.kind === 'event') { const d = JSON.parse(p.data || '{}'), going = db.all('SELECT s.n, u.id, u.name FROM seats s JOIN users u ON u.id = s.user WHERE s.post = ? ORDER BY s.created', p.id), mine = u && going.find((x) => x.id === u.id);
      // Who is coming is for the host and the guests. Everyone else sees only how many.
      Object.assign(out, { data: d, taken: going.reduce((t, x) => t + x.n, 0), going: u && (u.id === p.author || mine) ? going.map((x) => ({ id: x.id, name: x.name, n: x.n })) : null, mySeats: mine?.n ?? 0, over: p.closes < now() }); }
    if (p.kind === 'idea') Object.assign(out, { status: p.status, answer: p.answer });
    if (p.kind === 'poll') {
      const choices = JSON.parse(p.data || '{"choices":[]}').choices, over = p.closes <= now(), all = db.all('SELECT choice, count(*) AS n FROM ballots WHERE post = ? GROUP BY choice', p.id), mine = u ? db.get('SELECT choice FROM ballots WHERE post = ? AND user = ?', p.id, u.id)?.choice ?? '' : '';
      Object.assign(out, { closes: p.closes, over, choices, voters: all.reduce((s, x) => s + x.n, 0), myChoice: mine, result: over || mine !== '' ? choices.map((_, i) => all.find((x) => x.choice === String(i))?.n ?? 0) : null });
    }
    if (p.kind === 'vote') {
      const over = p.closes <= now(), all = db.all('SELECT choice, count(*) AS n FROM ballots WHERE post = ? GROUP BY choice', p.id);
      // Until it closes only the number of voters is public, so nobody votes along with the crowd.
      Object.assign(out, { closes: p.closes, over, voters: all.reduce((s, x) => s + x.n, 0), result: over ? Object.fromEntries(['yes', 'no', 'blank'].map((c) => [c, all.find((x) => x.choice === c)?.n ?? 0])) : null, myChoice: u ? db.get('SELECT choice FROM ballots WHERE post = ? AND user = ?', p.id, u.id)?.choice ?? '' : '' });
    }
    return out;
  };
  const meOf = (u) => ({ id: u.id, name: u.name, created: u.created, team: u.role === 'team', stopped: u.stopped, voice: !!u.voice, points: u.points, supporter: !!u.supporter, badge: !!u.badge, words: u.words, show: u.show, handle: u.handle ?? '', pub: u.pub, sign: u.sign, moved: u.moved, address: u.handle && domain ? `@${u.handle}@${domain}` : '', fediok: !!(fedi && u.fediok), fedi: !!(fedi && u.fediok && u.fedi), fedireplies: u.fedireplies || 'ask', followers: fedi && u.fedi ? fedi.followers(u.id) : 0, notify: choices(u.notify) });
  const countVotes = (id) => { for (const t of ['posts', 'replies']) db.run(`UPDATE ${t} SET votes = (SELECT count(*) FROM votes WHERE target = ?1) WHERE id = ?1`, id); };
  const dropPhoto = (post) => db.run('DELETE FROM photos WHERE post = ?', post);
  const recount = (id) => db.run('UPDATE posts SET replies = (SELECT count(*) FROM replies WHERE post = ?1 AND hidden = \'\') WHERE id = ?1', id);

  const okPhoto = (data, alt) => { if (!alt) no(400, 'no-alt'); if (data.length > LIMITS.photo) no(413, 'photo-big'); if (data.length < 100 || data.readUInt16BE(0) !== 0xffd8 || data.includes('Exif\0') || data.includes('http://ns.adobe.com/xap')) no(422, 'bad-photo'); };

  // The food guide of everyone. A line goes in when enough people say that it is right.
  const showLine = (l, u) => ({ ...cleanLine({ ...l, more: JSON.parse(l.more), by: person(l.author) }), state: l.hidden ? 'no' : l.state, careful: !!l.careful, yes: l.yes, no: l.no, mine: !!u && u.id === l.author, my: u ? { 1: true, 0: false }[db.get('SELECT ok FROM guidevotes WHERE line = ? AND user = ?', l.id, u.id)?.ok] ?? null : null });
  const lineOf = (id) => (isId(id) && db.get('SELECT * FROM guide WHERE id = ?', id)) || no(404, 'not-found');
  const setLine = (l, state) => { if (state === 'in' && l.kind === 'fix') db.run("UPDATE guide SET state = 'old', changed = ? WHERE kind = 'fix' AND about = ? AND lang = ? AND state = 'in' AND id <> ?", now(), l.about, l.lang, l.id); db.run('UPDATE guide SET state = ?, changed = ? WHERE id = ?', state, now(), l.id); };
  const exists = (kind, id) => builtIn[kind]?.has(id) || (id.startsWith('x-') && !!db.get("SELECT 1 FROM guide WHERE id = ? AND kind = 'new' AND about = ? AND state = 'in' AND hidden = ''", id.slice(2), `${kind}:new`));

  const showHelp = (t) => ({ id: t.id, topic: t.topic, ref: t.ref, created: t.created, changed: t.changed, done: !!t.done, turn: t.turn, lines: db.all('SELECT team, body, created FROM helplines WHERE ticket = ? ORDER BY n', t.id).map((x) => ({ ...x, team: !!x.team })) });
  const helpOf = (id, u) => { const t = isId(id) && db.get('SELECT * FROM help WHERE id = ?', id); if (!t || (t.user !== u.id && u.role !== 'team')) no(404, 'not-found'); return t; };

  const routes = {
    'GET /guide': ({ query }) => { const after = Number(query.get('after')) || 0, rows = db.all("SELECT * FROM guide WHERE changed >= ? AND state <> 'open' ORDER BY changed, id LIMIT 1001", after), page = rows.slice(0, 1000), last = page.at(-1)?.changed ?? after;
      // The next question starts at the last moment again, so nothing that changed in the same moment is missed.
      return { lines: page.map((l) => (l.state === 'in' && !l.hidden ? showLine(l) : { id: l.id, state: 'no' })), at: last, more: rows.length > 1000 && last > after }; },
    'GET /guide/open': ({ user, query }) => { const lang = ['en', 'nl', 'de', 'es', 'fr'].includes(query.get('lang')) ? query.get('lang') : 'en'; return { lines: db.all("SELECT * FROM guide WHERE state = 'open' AND hidden = '' AND (lang = ? OR kind = 'pair') ORDER BY created LIMIT 50", lang).map((l) => showLine(l, user)) }; },
    'POST /guide': ({ user, body }) => { speaker(user); const id = newId(), l = cleanLine({ id, kind: body.kind, about: body.about, lang: body.lang, name: line(body.name, 40), body: line(body.body, 300), more: body.more, created: now() }); if (!l) no(400, 'bad-line'); const [type, thing] = l.about.split(':');
      if (body.share !== true) no(400, 'licence-first');
      if (LINK.test(`${l.name} ${l.body}`)) no(422, 'no-links');
      if (l.kind === 'new') { if (thing !== 'new' || !builtIn.groups[type]?.has(l.more[0]) || l.name.length < 2 || l.body.length < 8) no(400, 'empty'); l.more = [l.more[0]]; if (type === 'food' && animalWords([l.name]).length) no(422, 'animals'); if (builtIn.names[type].has(l.name.toLowerCase()) || db.get("SELECT 1 FROM guide WHERE kind = 'new' AND about = ? AND lower(name) = ? AND state IN ('open', 'in')", l.about, l.name.toLowerCase())) no(422, 'line-there'); }
      else { if (!exists(type, thing)) no(404, 'not-found'); l.name = '';
        if (l.kind === 'pair') { const ids = [thing, ...l.more]; if (type !== 'food' || ids.length < 2 || new Set(ids).size !== ids.length || !ids.every((x) => exists('food', x))) no(400, 'line-food'); [ids[0], ...l.more] = ids.sort(); l.about = `food:${ids[0]}`; l.body = ''; if (builtIn.pairs.has(ids.join()) || db.get("SELECT 1 FROM guide WHERE kind = 'pair' AND about = ? AND more = ? AND state IN ('open', 'in')", l.about, JSON.stringify(l.more))) no(422, 'line-there'); }
        else { l.more = []; if (l.body.length < 8) no(400, 'empty'); if (l.kind === 'fix' && type === 'recipe') no(400, 'bad-line'); if (db.get("SELECT 1 FROM guide WHERE about = ? AND lang = ? AND body = ? AND state IN ('open', 'in')", l.about, l.lang, l.body)) no(422, 'line-there'); } }
      if (user.role !== 'team' && since('guide', user.id) >= (now() - user.created < DAY ? LIMITS.firstDayLines : LIMITS.lines)) no(429, 'enough-today');
      db.run('INSERT INTO guide(id, kind, about, lang, name, body, more, author, created, changed, careful) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', id, l.kind, l.about, l.lang, l.name, l.body, JSON.stringify(l.more), user.id, now(), now(), body.careful === true || CAREFUL.test(`${l.name} ${l.body}`) ? 1 : 0); return showLine(lineOf(id), user); },
    'POST /guide/:id': ({ user, id, body }) => { speaker(user); const l = lineOf(id); if (l.state !== 'open' || l.hidden) no(422, 'vote-closed'); if (l.author === user.id) no(422, 'yourself'); if (now() - user.created < DAY && user.role !== 'team') no(422, 'vote-later'); if (![true, false, null].includes(body.ok)) no(400, 'bad-choice');
      return db.together(() => { const was = db.get('SELECT ok FROM guidevotes WHERE line = ? AND user = ?', id, user.id)?.ok;
        if (body.ok === null) db.run('DELETE FROM guidevotes WHERE line = ? AND user = ?', id, user.id); else db.run('INSERT INTO guidevotes(line, user, ok) VALUES(?1, ?2, ?3) ON CONFLICT(line, user) DO UPDATE SET ok = ?3', id, user.id, body.ok ? 1 : 0);
        const by = (body.ok === true ? 1 : 0) - (was === 1 ? 1 : 0); if (by && l.author) { db.run('UPDATE users SET points = max(0, points + ?) WHERE id = ?', by, l.author); if (by > 0) tell(l.author, 'vote'); }
        db.run('UPDATE guide SET yes = (SELECT count(*) FROM guidevotes WHERE line = ?1 AND ok = 1), no = (SELECT count(*) FROM guidevotes WHERE line = ?1 AND ok = 0) WHERE id = ?1', id);
        const n = lineOf(id); if (n.yes - n.no >= LIMITS.right && !n.careful) setLine(n, 'in'); if (n.no - n.yes >= LIMITS.right) setLine(n, 'no'); return showLine(lineOf(id), user); }); },
    'DELETE /guide/:id': ({ user, id }) => { member(user); const l = lineOf(id); if (l.author !== user.id) no(403, 'not-yours'); if (l.state !== 'open') no(422, 'vote-closed'); db.run('DELETE FROM guide WHERE id = ?', id); return { gone: true }; },
    'POST /team/guide/:id': ({ user, id, body }) => { team(user); const l = lineOf(id); if (!['in', 'no'].includes(body.to)) no(400, 'bad-choice'); db.together(() => { db.run("UPDATE guide SET hidden = '', checked = 1 WHERE id = ?", id); setLine(l, body.to); db.run('UPDATE reports SET done = 1 WHERE target = ?', id); }); return showLine(lineOf(id), user); },

    'GET /status': () => ({ ok: true, domain, fediverse: !!fedi, people: db.get('SELECT count(*) AS n FROM users').n, voices: db.get('SELECT count(*) AS n FROM users WHERE voice = 1').n }),

    // The token is made on the phone from the account key. We keep only its fingerprint.
    'POST /account': ({ body }) => {
      if (!HEX64.test(body.token ?? '')) no(400, 'bad-token');
      if (who(body.token)) no(409, 'exists');
      const id = newId();
      db.run('INSERT INTO users(id, auth, created, seen) VALUES(?, ?, ?, ?)', id, hash(body.token), now(), now());
      return meOf(who(body.token));
    },
    'GET /account': ({ user }) => { member(user); if (now() - user.seen > DAY) db.run('UPDATE users SET seen = ? WHERE id = ?', now(), user.id); return meOf(user); },
    'POST /account/name': ({ user, body }) => {
      member(user); const name = line(body.name, 24);
      if (!name) no(400, 'no-name');
      if (body.agreed !== true && !user.name) no(400, 'rules-first');
      if (/peasful|moderator|\bteam\b|admin/i.test(name) && user.role !== 'team') no(422, 'name-taken');
      db.run('UPDATE users SET name = ? WHERE id = ?', name, user.id); return meOf({ ...user, name });
    },
    'POST /account/voice': ({ user, body }) => { member(user); db.run('UPDATE users SET voice = ? WHERE id = ?', body.on === true ? 1 : 0, user.id); return meOf({ ...user, voice: body.on === true }); },
    // A new code or key: the sign-in and the locked copy change together, or not at all. Other devices have to sign in again.
    'POST /account/token': ({ user, body }) => { member(user);
      if (!HEX64.test(body.token ?? '') || who(body.token)) no(400, 'bad-token');
      if (typeof body.data !== 'string' || !body.data || body.data.length > LIMITS.copy || !Number.isInteger(body.v)) no(400, 'bad-copy');
      return db.together(() => {
        if ((db.get('SELECT v FROM copies WHERE user = ?', user.id)?.v ?? 0) !== body.v) no(409, 'newer');
        db.run('INSERT INTO copies(user, v, data, at) VALUES(?1, ?2, ?3, ?4) ON CONFLICT(user) DO UPDATE SET v = ?2, data = ?3, at = ?4', user.id, body.v + 1, body.data, now());
        db.run('UPDATE users SET auth = ? WHERE id = ?', hash(body.token), user.id); return { v: body.v + 1 };
      }); },
    'POST /account/badge': ({ user, body }) => { member(user); db.run('UPDATE users SET badge = ? WHERE id = ?', body.on === true ? 1 : 0, user.id); return meOf({ ...user, badge: body.on === true }); },
    'GET /people/:id': ({ user, id }) => { const p = isId(id) && db.get('SELECT * FROM users WHERE id = ?', id); if (!p || !p.name) no(404, 'not-found');
      return { ...person(p.id), pub: p.pub, sign: p.sign, moved: p.moved, ...(user?.role === 'team' ? { fediok: !!p.fediok } : {}), created: p.created, points: p.points, words: p.words, show: p.show, posts: db.all("SELECT * FROM posts WHERE author = ? AND hidden = '' AND circle = '' AND title <> '' ORDER BY created DESC LIMIT 60", p.id).map((x) => ({ ...showPost(x, user), items: x.kind === 'recipe' && x.data ? JSON.parse(x.data).items.slice(0, 14) : undefined })) }; },
    'POST /account/handle': ({ user, body }) => { member(user); const handle = String(body.handle ?? '').trim().toLowerCase().replace(/^@/, '');
      if (!HANDLE.test(handle)) no(400, 'bad-handle');
      if ((/peasful|admin|moderator|support/.test(handle) || handle === 'team') && user.role !== 'team') no(422, 'handle-taken');
      if (db.get('SELECT 1 FROM users WHERE handle = ? AND id <> ?', handle, user.id)) no(422, 'handle-taken');
      // Other servers know you by this name, and there it can't change.
      if (user.handle && user.handle !== handle && db.get('SELECT 1 FROM fkeys WHERE user = ?', user.id)) no(422, 'handle-known');
      db.run('UPDATE users SET handle = ? WHERE id = ?', handle, user.id); return meOf({ ...user, handle }); },
    'POST /account/pub': ({ user, body }) => { member(user); if (!/^[A-Za-z0-9+/]{87}=$/.test(body.pub ?? '')) no(400, 'bad-token'); db.run('UPDATE users SET pub = ? WHERE id = ?', body.pub, user.id); return meOf({ ...user, pub: body.pub }); },
    'POST /account/sign': ({ user, body }) => { member(user); if (!/^[A-Za-z0-9+/]{87}=$/.test(body.sign ?? '')) no(400, 'bad-token'); db.run('UPDATE users SET sign = ? WHERE id = ?', body.sign, user.id); return meOf({ ...user, sign: body.sign }); },
    // The server cleans a post first, then the phone signs what is really shown.
    'POST /sign/:id': ({ user, id, body }) => { member(user); const p = findPost(id, user); if (p.author !== user.id || p.circle) no(403, 'not-yours'); if (!goodSign(showPost(p, user, true), user.sign, String(body.sig ?? ''))) no(422, 'bad-sign'); db.run('UPDATE posts SET sig = ?, signer = ? WHERE id = ?', body.sig, user.sign, id); return { ok: true }; },

    // Moving in with a signed box from another Peasful server. Only what the same key signed comes along, and it stays out of the news.
    'POST /move/post': ({ user, body }) => { speaker(user); const p = body.post ?? {}, tags = cleanTags(p.tags), photo = p.photo && typeof p.photo === 'object' ? { alt: line(p.photo.alt, 300), sum: String(p.photo.sum ?? '') } : null, x = { id: p.id, kind: p.kind, title: line(p.title, 100), body: lines(p.body, 4000), data: p.data ?? null, created: p.created, area: line(p.area, 60), town: line(p.town, 60), tags, free: p.free === true, photo };
      if (!isId(x.id) || !['talk', 'question', 'recipe', 'challenge', 'event', 'share'].includes(x.kind) || !x.title || !Number.isInteger(x.created) || x.created > now() || x.created < Date.UTC(2026, 0, 1)) no(400, 'bad-box');
      if (x.data !== null && (typeof x.data !== 'object' || JSON.stringify(x.data).length > 20000)) no(400, 'bad-box');
      if (!user.sign || !goodSign(x, user.sign, String(p.sig ?? ''))) no(422, 'bad-sign');
      if (db.get('SELECT 1 FROM posts WHERE id = ?', x.id)) return { here: true };
      if (db.get('SELECT count(*) AS n FROM posts WHERE author = ? AND old = 1', user.id).n >= LIMITS.moved) no(429, 'enough-today');
      if (x.kind === 'recipe') { const d = cleanDish({ ...x.data, own: true }); if (!d || JSON.stringify([d.items, d.steps]) !== JSON.stringify([x.data.items, x.data.steps])) no(400, 'bad-box'); if (animalWords([d.name, ...d.items]).length) no(422, 'animals'); }
      if (x.kind === 'challenge' && !cleanChallenge({ ...x.data, start: '2026-01-01' })) no(400, 'bad-box');
      if (x.kind === 'event' && !(/^\d{4}-\d\d-\d\d$/.test(x.data?.date) && /^\d\d:\d\d$/.test(x.data?.time) && EVENTS.includes(x.data?.what) && Number.isInteger(x.data?.seats) && typeof x.data?.contains === 'string')) no(400, 'bad-box');
      if (x.kind === 'share' && !['offer', 'ask'].includes(x.data?.way)) no(400, 'bad-box');
      let file = null; if (photo) { file = Buffer.from(String(body.photo ?? ''), 'base64'); okPhoto(file, photo.alt); if (hash(file) !== photo.sum) no(422, 'bad-photo'); }
      return db.together(() => { const f = file ? newId() : ''; if (file) db.run("INSERT INTO photos(id, owner, post, type, alt, data, sum, created) VALUES(?, ?, ?, 'image/jpeg', ?, ?, ?, ?)", f, user.id, x.id, photo.alt, file, photo.sum, now());
        db.run('INSERT INTO posts(id, kind, author, title, body, data, created, closes, area, photo, free, town, tags, sig, signer, old) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)', x.id, x.kind, user.id, x.title, x.body, x.data ? JSON.stringify(x.data) : '', x.created, x.kind === 'event' ? Date.parse(`${x.data.date}T${x.data.time}:00Z`) + 3 * 3600000 : 0, x.area, f, x.free ? 1 : 0, x.town, tags.length ? ` ${tags.join(' ')} ` : '', p.sig, user.sign); return { ok: true }; }); },
    'GET /move/posts': ({ user }) => { member(user); return { posts: db.all("SELECT * FROM posts WHERE author = ? AND circle = '' AND title <> '' AND sig <> '' ORDER BY n DESC LIMIT ?", user.id, LIMITS.moved).map((p) => { const { n, by, mine, votes, voted: v, replies, hidden, ...x } = showPost(p, user, true); return x; }) }; },
    'POST /account/moved': ({ user, body }) => { member(user); const to = String(body.to ?? '').trim().toLowerCase(); if (to && (!ADDRESS.test(to) || to.endsWith(`@${domain}`))) no(400, 'bad-address'); db.run('UPDATE users SET moved = ? WHERE id = ?', to, user.id); const u = { ...user, moved: to }; if (to && to !== user.moved) fedi?.moved(u); return meOf(u); },
    'POST /account/aka': ({ user, body }) => { member(user); const from = String(body.from ?? '').trim().toLowerCase(); if (!ADDRESS.test(from)) no(400, 'bad-address'); const [, name, host] = from.split('@'); db.run('UPDATE users SET aka = ? WHERE id = ?', `https://${host}/u/${name}`, user.id); return { ok: true }; },

    // The Fediverse: off until the writer turns it on, and at first only for a small group the team picked.
    'POST /account/fedi': ({ user, body }) => { speaker(user); if (!fedi) no(422, 'fedi-closed'); if (!user.fediok) no(403, 'fedi-small'); if (!user.handle) no(400, 'bad-handle'); const on = body.on === true, replies = body.replies === 'off' ? 'off' : 'ask'; if (on && !user.fedi && body.known !== true) no(400, 'fedi-know'); db.run('UPDATE users SET fedi = ?, fedireplies = ? WHERE id = ?', on ? 1 : 0, replies, user.id); return meOf({ ...user, fedi: on ? 1 : 0, fedireplies: replies }); },
    'GET /away': ({ user }) => { member(user); return { waiting: db.all('SELECT a.id, a.name, a.address, a.url, a.body, a.created, p.id AS post, p.title FROM away a JOIN posts p ON p.id = a.post WHERE p.author = ? AND a.ok = 0 ORDER BY a.created LIMIT 50', user.id), people: db.all('SELECT actor, address, say FROM awaypeople WHERE user = ? ORDER BY address', user.id) }; },
    'POST /away/:id': ({ user, id, body }) => { member(user); const a = isId(id) && db.get('SELECT a.*, p.author FROM away a JOIN posts p ON p.id = a.post WHERE a.id = ?', id); if (!a || a.author !== user.id) no(404, 'not-found');
      const set = (say) => db.run('INSERT INTO awaypeople(user, actor, address, say) VALUES(?1, ?2, ?3, ?4) ON CONFLICT(user, actor) DO UPDATE SET say = ?4', user.id, a.actor, a.address, say), theirs = 'actor = ? AND post IN (SELECT id FROM posts WHERE author = ?)';
      if (body.say === 'yes') db.run('UPDATE away SET ok = 1 WHERE id = ?', id); else if (body.say === 'no') db.run('DELETE FROM away WHERE id = ?', id);
      else if (body.say === 'always') { set('always'); db.run(`UPDATE away SET ok = 1 WHERE ${theirs}`, a.actor, user.id); }
      else if (body.say === 'never') { set('never'); db.run(`DELETE FROM away WHERE ${theirs}`, a.actor, user.id); db.run('DELETE FROM followers WHERE actor = ? AND user = ?', a.actor, user.id); }
      else no(400, 'bad-choice'); return { ok: true }; },
    'POST /away-people': ({ user, body }) => { member(user); db.run('DELETE FROM awaypeople WHERE user = ? AND actor = ?', user.id, String(body.actor ?? '')); return { ok: true }; },
    'POST /team/fedi/:id': ({ user, id, body }) => { team(user); if (!db.run('UPDATE users SET fediok = ? WHERE id = ?', body.on === true ? 1 : 0, id).changes) no(404, 'not-found'); return { ok: true }; },
    'GET /team/hosts': ({ user }) => { team(user); return { hosts: db.all('SELECT host, why, created FROM hosts ORDER BY host') }; },
    'POST /team/hosts': ({ user, body }) => { team(user); if (!fedi) no(422, 'fedi-closed'); const host = String(body.host ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/@].*$/, ''), why = line(body.why, 200); if (!/^([a-z0-9-]+\.)+[a-z0-9-]{2,}$/.test(host)) no(400, 'bad-address'); if (body.on === true && !why) no(400, 'say-why'); fedi.ban(host, body.on === true, why); return routes['GET /team/hosts']({ user }); },

    'GET /handle/:id': ({ id }) => { let name = String(id).toLowerCase(); try { name = decodeURIComponent(name); } catch { /* as it is */ } name = name.replace(/^@/, ''); if (name.includes('@')) { const [a, b] = name.split('@'); if (b !== domain) no(404, 'other-server'); name = a; } const p = db.get("SELECT id FROM users WHERE handle = ? AND name <> ''", name); return p ? person(p.id) : no(404, 'no-such-person'); },

    // Friends say yes to each other. Each gives the other a locked box with the key of their friends posts.
    'GET /friends': ({ user }) => { member(user); return { friends: db.all('SELECT * FROM friends WHERE a = ?1 OR b = ?1 ORDER BY created DESC', user.id).map((f) => { const other = f.a === user.id ? f.b : f.a; return { ...person(other), pub: db.get('SELECT pub FROM users WHERE id = ?', other).pub, state: f.ok ? 'friend' : f.a === user.id ? 'you-asked' : 'asked-you',
      boxes: f.ok ? db.all('SELECT kid, box FROM boxes WHERE giver = ? AND taker = ? ORDER BY created DESC LIMIT 50', other, user.id) : [], given: db.all('SELECT kid FROM boxes WHERE giver = ? AND taker = ?', user.id, other).map((x) => x.kid) }; }) }; },
    'POST /friends/:id': ({ user, id, body }) => { speaker(user); const other = isId(id) && db.get("SELECT * FROM users WHERE id = ? AND name <> ''", id);
      if (!other) no(404, 'no-such-person'); if (id === user.id) no(422, 'yourself'); if (!other.pub) no(422, 'not-ready');
      if (!isId(body.kid) || !SEALED.test(body.box ?? '') || body.box.length > 400) no(400, 'bad-copy');
      return db.together(() => {
        const asked = db.get('SELECT * FROM friends WHERE a = ? AND b = ?', id, user.id), mine = db.get('SELECT * FROM friends WHERE a = ? AND b = ?', user.id, id);
        if (asked) db.run('UPDATE friends SET ok = 1 WHERE a = ? AND b = ?', id, user.id);
        else if (!mine) { if (since('friends', user.id, 'a') >= 20) no(429, 'enough-today'); db.run('INSERT INTO friends(a, b, created) VALUES(?, ?, ?)', user.id, id, now()); }
        if (!mine?.ok) tell(id, 'ask');
        db.run('INSERT INTO boxes(giver, taker, kid, box, created) VALUES(?, ?, ?, ?, ?) ON CONFLICT DO NOTHING', user.id, id, body.kid, body.box, now());
        return { state: asked || mine?.ok ? 'friend' : 'you-asked' };
      }); },
    'POST /boxes/:id': ({ user, id, body }) => { member(user); if (!areFriends(user.id, id)) no(403, 'not-friends'); if (!isId(body.kid) || !SEALED.test(body.box ?? '') || body.box.length > 400) no(400, 'bad-copy'); db.run('INSERT INTO boxes(giver, taker, kid, box, created) VALUES(?, ?, ?, ?, ?) ON CONFLICT DO NOTHING', user.id, id, body.kid, body.box, now()); return { ok: true }; },
    'DELETE /friends/:id': ({ user, id }) => { member(user); return db.together(() => { db.run('DELETE FROM friends WHERE (a = ?1 AND b = ?2) OR (a = ?2 AND b = ?1)', user.id, id); db.run('DELETE FROM boxes WHERE (giver = ?1 AND taker = ?2) OR (giver = ?2 AND taker = ?1)', user.id, id); return { gone: true }; }); },
    'GET /friends/posts': ({ user, query }) => { member(user); const before = Number(query.get('before')) || Number.MAX_SAFE_INTEGER;
      const rows = db.all(`SELECT * FROM posts WHERE circle = 'friends' AND title = '' AND body <> '' AND n < ?2 AND (author = ?1 OR author IN (SELECT b FROM friends WHERE a = ?1 AND ok = 1 UNION SELECT a FROM friends WHERE b = ?1 AND ok = 1)) ORDER BY n DESC LIMIT ${LIMITS.page + 1}`, user.id, before), page = rows.slice(0, LIMITS.page);
      return { posts: page.map((p) => showPost(p, user)), next: rows.length > LIMITS.page ? page.at(-1).n : 0 }; },
    'GET /locked/:id': ({ user, id }) => { member(user); const f = isId(id) && db.get('SELECT f.data, p.author, p.circle, p.hidden FROM photos f JOIN posts p ON p.id = f.post WHERE f.id = ? AND f.locked = 1', id); if (!f || !visible(f, user)) no(404, 'not-found'); return { data: Buffer.from(f.data).toString('utf8') }; },
    'GET /push': () => ({ key: vapid }),
    'POST /account/notify': ({ user, body }) => { member(user); const pick = (v) => NEWS.filter((x) => Array.isArray(v) && v.includes(x)), notify = JSON.stringify({ app: pick(body.app), phone: pick(body.phone) }); db.run('UPDATE users SET notify = ? WHERE id = ?', notify, user.id); return meOf({ ...user, notify }); },
    'POST /account/push': ({ user, body }) => { member(user); const at = String(body.endpoint ?? ''); if (at.length > 1000 || !HOSTS.test(at)) no(400, 'bad-push');
      if (body.on !== true) { db.run('DELETE FROM pushes WHERE endpoint = ? AND user = ?', at, user.id); return { on: false }; }
      if (db.get('SELECT count(*) AS n FROM pushes WHERE user = ?', user.id).n >= 10) no(429, 'enough-today');
      db.run('INSERT INTO pushes(endpoint, user, hours) VALUES(?1, ?2, ?3) ON CONFLICT(endpoint) DO UPDATE SET user = ?2, hours = ?3', at, user.id, Number.isInteger(body.minutes) && Math.abs(body.minutes) <= 840 ? body.minutes : 0); return { on: true }; },
    'POST /account/profile': ({ user, body }) => { member(user); const words = lines(body.words, 300), show = ['list', 'grid', 'both'].includes(body.show) ? body.show : no(400, 'bad-choice'); noSpam(user, words); db.run('UPDATE users SET words = ?, show = ? WHERE id = ?', words, show, user.id); return meOf({ ...user, words, show }); },
    'GET /account/all': ({ user }) => { member(user); return {
      me: meOf(user), followers: db.all('SELECT actor, created FROM followers WHERE user = ?', user.id), outside: db.all('SELECT actor, say FROM awaypeople WHERE user = ?', user.id), posts: db.all('SELECT id, kind, title, body, data, created, hidden, fedi FROM posts WHERE author = ?', user.id), replies: db.all('SELECT id, post, body, created, hidden FROM replies WHERE author = ?', user.id),
      help: db.all('SELECT * FROM help WHERE user = ?', user.id).map(showHelp), mail: db.all('SELECT a, b, sealed, days, created, ends FROM mail WHERE a = ?1 OR b = ?1', user.id),
      guide: db.all('SELECT kind, about, lang, name, body, more, state, created FROM guide WHERE author = ?', user.id), checks: db.all('SELECT line, ok FROM guidevotes WHERE user = ?', user.id), votes: db.all('SELECT target, created FROM votes WHERE user = ?', user.id), ballots: db.all('SELECT post, choice FROM ballots WHERE user = ?', user.id), seats: db.all('SELECT post, n FROM seats WHERE user = ?', user.id), photos: db.all('SELECT id, post, alt, created FROM photos WHERE owner = ?', user.id), reports: db.all('SELECT target, reason, created FROM reports WHERE user = ?', user.id) }; },
    'DELETE /account': ({ user }) => { member(user); return db.together(() => {
      const touched = db.all('SELECT DISTINCT post FROM replies WHERE author = ?', user.id), votes = db.all('SELECT target FROM votes WHERE user = ?', user.id);
      fedi?.goodbye(user);
      db.run('DELETE FROM posts WHERE author = ? AND replies = 0', user.id);
      // Other people's answers stay readable. The words of the person who left do not.
      db.run("UPDATE posts SET title = '', body = '', data = '', hidden = '', area = '', town = '', tags = '', photo = '', circle = '', sig = '', signer = '' WHERE author = ?", user.id);
      db.run('DELETE FROM users WHERE id = ?', user.id);
      for (const { post } of touched) recount(post);
      // The points someone gave stay with the people who got them. Only who gave them is forgotten.
      for (const { target: t } of votes) countVotes(t);
      return { gone: true };
    }); },

    // Syncing: the newest locked copy. If another device was first, this one gets 409, merges and tries again.
    'GET /copy': ({ user }) => { member(user); return db.get('SELECT v, data FROM copies WHERE user = ?', user.id) ?? { v: 0, data: '' }; },
    'PUT /copy': ({ user, body }) => { member(user);
      if (typeof body.data !== 'string' || !body.data || body.data.length > LIMITS.copy || !Number.isInteger(body.v)) no(400, 'bad-copy');
      const r = body.v === 0 ? db.run('INSERT INTO copies(user, v, data, at) VALUES(?, 1, ?, ?) ON CONFLICT DO NOTHING', user.id, body.data, now())
        : db.run('UPDATE copies SET v = v + 1, data = ?, at = ? WHERE user = ? AND v = ?', body.data, now(), user.id, body.v);
      return r.changes ? { v: body.v + 1 } : no(409, 'newer'); },
    // A pod or challenge that friends share. The address and the key both come from the secret in the invitation.
    'GET /room/:id': ({ user, id }) => { member(user); if (!HEX64.test(id)) no(404, 'not-found'); return db.get('SELECT v, data FROM rooms WHERE id = ?', id) ?? { v: 0, data: '' }; },
    'PUT /room/:id': ({ user, id, body }) => { member(user);
      if (!HEX64.test(id) || typeof body.data !== 'string' || !body.data || body.data.length > LIMITS.room || !Number.isInteger(body.v)) no(400, 'bad-copy');
      const r = body.v === 0 ? db.run('INSERT INTO rooms(id, v, data, at) VALUES(?, 1, ?, ?) ON CONFLICT DO NOTHING', id, body.data, now())
        : db.run('UPDATE rooms SET v = v + 1, data = ?, at = ? WHERE id = ? AND v = ?', body.data, now(), id, body.v);
      return r.changes ? { v: body.v + 1 } : no(409, 'newer'); },

    // Tags people used lately, the busiest first. It helps to find the word others use.
    'GET /tags': () => { const n = new Map(); for (const { tags } of db.all("SELECT tags FROM posts WHERE tags <> '' AND hidden = '' AND circle = '' AND created > ? ORDER BY n DESC LIMIT 1000", now() - 90 * DAY)) for (const t of tags.split(' ').filter(Boolean)) n.set(t, (n.get(t) ?? 0) + 1); return { tags: [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 30).map(([tag, count]) => ({ tag, n: count })) }; },
    'GET /posts': ({ user, query }) => {
      const kind = query.get('kind') ?? '', by = query.has('by'), before = Number(query.get('before')) || Number.MAX_SAFE_INTEGER, search = line(query.get('q') ?? '', 60).replace(/[\\%_]/g, '\\$&');
      if (kind && !KINDS.includes(kind)) no(400, 'bad-kind');
      const where = ["title <> ''", "circle = ''"], args = [];
      if (user?.role !== 'team') { where.push("(hidden = '' OR author = ?)"); args.push(user?.id ?? ''); }
      if (!by && !search) where.push('old = 0'); // moved in from elsewhere: on the profile, not in the news
      if (kind) { where.push('kind = ?'); args.push(kind); }
      const town = tidy(query.get('town')); if (town) { where.push('town = ? COLLATE NOCASE'); args.push(line(query.get('town'), 60)); }
      const tags = cleanTags(query.get('tags')); if (tags.length && !query.has('by')) { where.push(`(${tags.map(() => "tags LIKE ? ESCAPE '\\'").join(' OR ')})`); args.push(...tags.map((t) => `% ${t} %`)); }
      if (search) { where.push("(title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\' OR area LIKE ? ESCAPE '\\' OR town LIKE ? ESCAPE '\\' OR tags LIKE ? ESCAPE '\\')"); args.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`); }
      const people = (query.get('by') ?? '').split(',').filter(isId).slice(0, 200);
      if (query.has('by')) { // people and tags someone follows
        if (!people.length && !tags.length) return { posts: [], next: 0 };
        where.push(`(${[...(people.length ? [`author IN (${people.map(() => '?').join(',')})`] : []), ...tags.map(() => 'tags LIKE ?')].join(' OR ')})`); args.push(...people, ...tags.map((t) => `% ${t} %`)); }
      if (kind === 'event') { // what is still to come, the first one first
        const rows = db.all(`SELECT * FROM posts WHERE ${where.join(' AND ')} AND closes > ? ORDER BY closes, n LIMIT 100`, ...args, now()); return { posts: rows.map((p) => showPost(p, user)), next: 0 };
      }
      const top = query.get('sort') === 'top', skip = top ? Math.min(1000, Math.max(0, Number(query.get('skip')) || 0)) : 0;
      // Sorted by votes, the list needs no lower limit. Leaving it out lets the database use its votes index.
      if (!top) { where.push('n < ?'); args.push(before); }
      const rows = db.all(`SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY ${top ? 'votes DESC, ' : ''}n DESC LIMIT ${LIMITS.page + 1}${top ? ` OFFSET ${skip}` : ''}`, ...args);
      const page = rows.slice(0, LIMITS.page);
      return { posts: page.map((p) => showPost(p, user)), next: rows.length > LIMITS.page ? (top ? skip + LIMITS.page : page.at(-1).n) : 0 };
    },
    'POST /posts': ({ user, body }) => { speaker(user);
      if (body.circle === 'friends') {
        // Locked on the phone. We can't read it, so we only look at the size.
        if (!isId(body.kid) || !SEALED.test(body.sealed ?? '') || body.sealed.length > 16000) no(400, 'bad-copy');
        if (since('posts', user.id) >= 20) no(429, 'enough-today');
        const id = newId(), photo = body.photo ? db.get("SELECT id FROM photos WHERE id = ? AND owner = ? AND post = '' AND locked = 1", String(body.photo), user.id) ?? no(400, 'bad-photo') : null;
        db.together(() => { db.run("INSERT INTO posts(id, kind, author, title, body, created, circle, kid, photo) VALUES(?, 'talk', ?, '', ?, ?, 'friends', ?, ?)", id, user.id, body.sealed, now(), body.kid, photo?.id ?? ''); if (photo) db.run('UPDATE photos SET post = ? WHERE id = ?', id, photo.id); });
        for (const f of db.all('SELECT b AS id FROM friends WHERE a = ?1 AND ok = 1 UNION SELECT a FROM friends WHERE b = ?1 AND ok = 1', user.id)) tell(f.id, 'friend');
        return showPost(findPost(id, user), user, true);
      }
      const kind = KINDS.includes(body.kind) ? body.kind : no(400, 'bad-kind');
      let title = line(body.title, 100), data = '', closes = 0; const text = lines(body.body, 4000);
      if (kind === 'vote') { team(user); closes = Number(body.closes); if (!Number.isFinite(closes) || closes < now() + DAY || closes > now() + 90 * DAY) no(400, 'bad-date'); }
      if (kind === 'poll') {
        const choices = [...new Set((Array.isArray(body.data?.choices) ? body.data.choices : []).map((x) => line(x, 60)).filter(Boolean))]; if (choices.length < 2 || choices.length > 6) no(400, 'bad-choices');
        data = JSON.stringify({ choices }); closes = now() + 7 * DAY;
      }
      if (kind === 'recipe') {
        const d = cleanDish({ ...body.data, own: true });
        if (!d) no(400, 'bad-recipe');
        if (d.wiki) no(422, 'already-free');
        const odd = animalWords([d.name, ...d.items]); if (odd.length) no(422, 'animals');
        if (body.share !== true) no(400, 'licence-first');
        title = d.name; const { own, id, ...rest } = d; data = JSON.stringify({ ...rest, by: user.name });
      }
      if (kind === 'challenge') { const c = cleanChallenge({ ...body.data, start: '2026-01-01' }); if (!c) no(400, 'bad-challenge'); data = JSON.stringify({ kind: c.kind, days: c.days, own: c.own ?? '' }); }
      let area = '', town = ''; const tags = cleanTags(body.tags);
      if (kind === 'event') {
        const d = body.data ?? {}, date = String(d.date ?? ''), time = String(d.time ?? ''), at = /^\d{4}-\d\d-\d\d$/.test(date) && /^\d\d:\d\d$/.test(time) ? Date.parse(`${date}T${time}:00Z`) : NaN, seats = Number(d.seats), contains = line(d.contains, 160), what = EVENTS.includes(d.what) ? d.what : 'eat', food = what === 'eat' || what === 'cook';
        area = line(body.area, 60); town = line(body.town, 60);
        if (!(at > now() - DAY / 2 && at < now() + 366 * DAY)) no(400, 'bad-dinner-date');
        if (!area || !town || (food && !contains) || !Number.isInteger(seats) || seats < 0 || seats > 5000) no(400, 'bad-dinner');
        if (body.public !== true) no(400, 'public-place'); // strangers meet in public places, never at someone's home
        if (food && animalWords([title, contains.replace(/[^,.]*(traces|spuren|sporen)[^,.]*/gi, '')]).length) no(422, 'animals');
        const access = ACCESS.filter((x) => Array.isArray(d.access) && d.access.includes(x)); data = JSON.stringify({ what, date, time, contains, seats, ...(access.length ? { access } : {}) }); closes = at + 3 * 3600000;
      }
      if (kind === 'share') { area = line(body.area, 60); if (!area) no(400, 'no-area'); if (/[€$£]\s?\d|\d\s?(€|euro|eur|usd|dollar|pounds?)\b/i.test(`${title} ${text}`)) no(422, 'no-money'); if (!['offer', 'ask'].includes(body.data?.way)) no(400, 'empty'); data = JSON.stringify({ way: body.data.way }); }
      // Just a thought needs no title. The first words do that job in lists.
      if (!title && kind === 'talk' && text) { const first = text.split('\n')[0]; title = first.length > 80 ? `${first.slice(0, 79).replace(/\s+\S*$/, '')}…` : first; }
      if (!title && kind === 'talk' && body.photo) title = db.get('SELECT alt FROM photos WHERE id = ?', String(body.photo))?.alt.slice(0, 80) ?? '';
      if (!title || (!text && !data && !body.photo)) no(400, 'empty');
      const photo = body.photo ? db.get("SELECT id FROM photos WHERE id = ? AND owner = ? AND post = '' AND locked = 0", String(body.photo), user.id) ?? no(400, 'bad-photo') : null;
      noSpam(user, `${title} ${text} ${data} ${tags.join(' ')}`);
      const most = now() - user.created < DAY ? LIMITS.firstDayPosts : LIMITS.posts;
      if (user.role !== 'team' && since('posts', user.id) >= most) no(429, 'enough-today');
      const id = newId(), away = body.fedi === true && !!fedi && !!user.fedi && !!user.fediok && AWAY.includes(kind);
      // A place and time where people speak up: only further than Peasful when the organiser says so for this one.
      if (away && kind === 'event' && JSON.parse(data).what === 'action' && body.sure !== true) no(422, 'fedi-action');
      db.together(() => { db.run('INSERT INTO posts(id, kind, author, title, body, data, created, closes, area, photo, free, town, tags, fedi) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', id, kind, user.id, title, text, data, now(), closes, area, photo?.id ?? '', body.free === true ? 1 : 0, town, tags.length ? ` ${tags.join(' ')} ` : '', away ? 1 : 0); if (photo) db.run('UPDATE photos SET post = ? WHERE id = ?', id, photo.id); if (away) fedi.publish(id); });
      return showPost(findPost(id, user), user, true);
    },
    'GET /posts/:id': ({ user, id, query }) => {
      const p = findPost(id, user), after = Number(query.get('after')) || 0;
      const rows = db.all("SELECT * FROM replies WHERE post = ? AND n > ? AND (hidden = '' OR author = ? OR ?) ORDER BY n LIMIT 51", p.id, after, user?.id ?? '', user?.role === 'team' ? 1 : 0), page = rows.slice(0, 50);
      return { post: showPost(p, user, true), away: p.fedi ? db.all("SELECT id, name, address, url, body, created, hidden FROM away WHERE post = ? AND ok = 1 AND (hidden = '' OR ?) ORDER BY created LIMIT 200", p.id, user?.role === 'team' ? 1 : 0) : [], replies: page.map((r) => ({ id: r.id, by: person(r.author), body: r.body, created: r.created, hidden: r.hidden, mine: !!user && user.id === r.author, votes: r.votes, voted: voted(r.id, user) })), next: rows.length > 50 ? page.at(-1).n : 0 };
    },
    'POST /posts/:id/replies': ({ user, id, body }) => { speaker(user); const p = findPost(id, user), text = p.circle ? (SEALED.test(body.sealed ?? '') && body.sealed.length <= 9000 ? body.sealed : '') : lines(body.body, 2000);
      if (!text) no(400, 'empty');
      if (!p.circle) noSpam(user, text);
      if (user.role !== 'team' && since('replies', user.id) >= LIMITS.replies) no(429, 'enough-today');
      return db.together(() => { const rid = newId(); db.run('INSERT INTO replies(id, post, author, body, created) VALUES(?, ?, ?, ?, ?)', rid, p.id, user.id, text, now()); recount(p.id); if (p.author && p.author !== user.id) tell(p.author, 'answer'); return { id: rid }; }); },
    // Correcting your own words. The page says that it was changed. A vote can't change once someone voted.
    'PUT /posts/:id': ({ user, id, body }) => { speaker(user); const { table, row } = target(id, user), text = lines(body.body, table === 'posts' ? 4000 : 2000);
      if (['away', 'guide'].includes(table) || row.author !== user.id) no(403, 'not-yours');
      const locked = table === 'posts' ? row.circle : findPost(row.post, user).circle;
      if (locked) { if (!SEALED.test(body.sealed ?? '') || body.sealed.length > 16000) no(400, 'bad-copy'); db.run(`UPDATE ${table} SET body = ?${table === 'posts' ? ', edited = 1' : ''} WHERE id = ?`, body.sealed, id); return { ok: true }; }
      if (table === 'replies') { if (!text) no(400, 'empty'); noSpam(user, text); db.run('UPDATE replies SET body = ? WHERE id = ?', text, id); return { ok: true }; }
      if (['vote', 'poll'].includes(row.kind) && db.get('SELECT 1 FROM ballots WHERE post = ?', id)) no(422, 'votes-cast');
      const title = row.kind === 'recipe' ? row.title : line(body.title, 100); if (!title || (!text && !row.data)) no(400, 'empty');
      if (row.kind === 'event' && ['eat', 'cook', 'left'].includes(JSON.parse(row.data).what ?? 'eat') && animalWords([title]).length) no(422, 'animals');
      noSpam(user, `${title} ${text}`); db.run("UPDATE posts SET title = ?, body = ?, edited = 1, sig = '', signer = '' WHERE id = ?", title, text, id); if (row.fedi) fedi?.update(id); return showPost(findPost(id, user), user, true); },
    'POST /best/:id': ({ user, id }) => { member(user); const { table, row } = target(id, user), p = table === 'replies' && db.get('SELECT * FROM posts WHERE id = ?', row.post);
      if (!p || p.kind !== 'question') no(400, 'bad-kind'); if (p.author !== user.id) no(403, 'not-yours');
      db.run('UPDATE posts SET best = ? WHERE id = ?', p.best === id ? '' : id, p.id); return { best: p.best === id ? '' : id }; },
    'POST /seats/:id': ({ user, id, body }) => { speaker(user); const p = findPost(id, user), n = body.n;
      if (p.kind !== 'event') no(400, 'bad-kind'); if (p.author === user.id) no(422, 'yourself'); if (p.closes < now()) no(422, 'over'); if (!Number.isInteger(n) || n < 0 || n > 6) no(400, 'bad-number');
      return db.together(() => {
        const others = db.get('SELECT coalesce(sum(n), 0) AS n FROM seats WHERE post = ? AND user <> ?', id, user.id).n;
        const seats = JSON.parse(p.data).seats; if (n && seats && others + n > seats) no(422, 'full');
        if (n) db.run('INSERT INTO seats(post, user, n, created) VALUES(?1, ?2, ?3, ?4) ON CONFLICT(post, user) DO UPDATE SET n = ?3', id, user.id, n, now()); else db.run('DELETE FROM seats WHERE post = ? AND user = ?', id, user.id);
        if (n) tell(p.author, 'seat');
        return showPost(p, user, true);
      }); },
    // Photos arrive small and clean: the phone takes out where and when they were made, and the server refuses them if that is still inside.
    'POST /photos': ({ user, body }) => { speaker(user); const alt = line(body.alt, 300), data = typeof body.data === 'string' ? Buffer.from(body.data, 'base64') : Buffer.alloc(0);
      if (body.locked === true) { // for friends: a sealed text, that even the server can't check
        if (!SEALED.test(body.data ?? '') || body.data.length > 800000) no(400, 'bad-photo');
        if (db.get('SELECT count(*) AS n FROM photos WHERE owner = ? AND created > ?', user.id, now() - DAY).n >= 10) no(429, 'enough-today');
        const id = newId(); db.run("INSERT INTO photos(id, owner, type, alt, locked, data, created) VALUES(?, ?, '', '', 1, ?, ?)", id, user.id, Buffer.from(body.data), now()); return { id };
      }
      okPhoto(data, alt);
      if (db.get('SELECT count(*) AS n FROM photos WHERE owner = ? AND created > ?', user.id, now() - DAY).n >= 10) no(429, 'enough-today');
      const id = newId(); db.run("INSERT INTO photos(id, owner, type, alt, data, sum, created) VALUES(?, ?, 'image/jpeg', ?, ?, ?, ?)", id, user.id, alt, data, hash(data), now()); return { id }; },
    // What happened to your own posts since you last looked.
    'GET /news': ({ user }) => { member(user); const since = user.looked, app = choices(user.notify).app, on = (k, rows) => (app.includes(k) ? rows().map((x) => ({ ...x, what: k })) : []);
      const list = [
        ...on('answer', () => db.all("SELECT r.created, r.author, p.id AS post, p.title, p.circle FROM replies r JOIN posts p ON p.id = r.post WHERE p.author = ?1 AND r.author <> ?1 AND r.hidden = '' ORDER BY r.n DESC LIMIT 30", user.id)),
        ...on('seat', () => db.all('SELECT s.created, s.user AS author, p.id AS post, p.title, p.circle FROM seats s JOIN posts p ON p.id = s.post WHERE p.author = ? ORDER BY s.created DESC LIMIT 30', user.id)),
        ...on('ask', () => db.all("SELECT created, a AS author, '' AS post, '' AS title, '' AS circle FROM friends WHERE b = ? AND ok = 0 ORDER BY created DESC LIMIT 30", user.id)),
        ...on('friend', () => db.all("SELECT created, author, id AS post, '' AS title, circle FROM posts WHERE circle = 'friends' AND author IN (SELECT b FROM friends WHERE a = ?1 AND ok = 1 UNION SELECT a FROM friends WHERE b = ?1 AND ok = 1) ORDER BY n DESC LIMIT 30", user.id)),
        ...on('away', () => db.all('SELECT a.created, a.address, a.ok, NULL AS author, p.id AS post, p.title, p.circle FROM away a JOIN posts p ON p.id = a.post WHERE p.author = ? ORDER BY a.created DESC LIMIT 30', user.id)),
        ...on('mail', () => db.all('SELECT max(created) AS created, count(*) AS many, a AS author, \'\' AS post, \'\' AS title, \'friends\' AS circle FROM mail WHERE b = ? AND ends > ? GROUP BY a ORDER BY created DESC LIMIT 30', user.id, now())),
        ...on('help', () => db.all("SELECT changed AS created, NULL AS author, '' AS post, '' AS title, 'team' AS circle FROM help WHERE user = ? AND turn = 'you' ORDER BY changed DESC LIMIT 10", user.id)),
        // Votes are counted, not named: who voted stays private.
        ...on('vote', () => db.all('SELECT max(v.created) AS created, count(*) AS many, NULL AS author, p.id AS post, p.title, p.circle FROM votes v JOIN posts p ON p.id = v.target WHERE p.author = ? GROUP BY p.id ORDER BY created DESC LIMIT 30', user.id)),
      ].sort((a, b) => b.created - a.created).slice(0, 40);
      return { fresh: list.filter((x) => x.created > since).length, news: list.map(({ author, ...x }) => ({ ...x, by: person(author), fresh: x.created > since })) }; },
    'POST /news': ({ user }) => { member(user); db.run('UPDATE users SET looked = ? WHERE id = ?', now(), user.id); return { ok: true }; },
    'DELETE /posts/:id': ({ user, id }) => { member(user); const { table, row } = target(id, user);
      if (table === 'guide' || row.author !== user.id) no(403, 'not-yours');
      db.together(() => { if (table === 'posts') { fedi?.remove(row); dropPhoto(id); } if (table === 'replies') { db.run('DELETE FROM replies WHERE id = ?', id); db.run("UPDATE posts SET best = '' WHERE best = ?", id); recount(row.post); } else if (row.replies) db.run("UPDATE posts SET title = '', body = '', data = '', area = '', town = '', tags = '', photo = '', sig = '', signer = '', fedi = 0, author = NULL WHERE id = ?", id); else db.run('DELETE FROM posts WHERE id = ?', id); });
      return { gone: true }; },

    // One vote per person for a post or an answer. It also gives the writer one Ripe. Pressing again takes both back.
    'POST /votes/:id': ({ user, id, body }) => { member(user); if (user.stopped) no(403, 'stopped'); const { table, row } = target(id, user);
      if (row.author === user.id) no(422, 'yourself');
      if (!row.author || table === 'guide') no(404, 'not-found');
      if (body.on === true && !voted(id, user) && since('votes', user.id, 'user') >= LIMITS.votes) no(429, 'enough-today');
      return db.together(() => {
        const r = body.on === true ? db.run('INSERT INTO votes(user, target, created) VALUES(?, ?, ?) ON CONFLICT DO NOTHING', user.id, id, now()) : db.run('DELETE FROM votes WHERE user = ? AND target = ?', user.id, id), by = body.on === true ? 1 : -1;
        if (r.changes) { db.run(`UPDATE ${table} SET votes = votes + ? WHERE id = ?`, by, id); db.run('UPDATE users SET points = max(0, points + ?) WHERE id = ?', by, row.author); if (by > 0) tell(row.author, 'vote'); }
        return { votes: db.get(`SELECT votes FROM ${table} WHERE id = ?`, id).votes, voted: body.on === true };
      }); },

    'POST /report/:id': ({ user, id, body }) => { member(user); const { table, row } = target(id, user);
      if (row.author === user.id) no(422, 'yourself');
      if (!REASONS.includes(body.reason)) no(400, 'bad-reason');
      if (since('reports', user.id, 'user') >= LIMITS.reports) no(429, 'enough-today');
      db.run('INSERT INTO reports(user, target, reason, created) VALUES(?, ?, ?, ?) ON CONFLICT DO NOTHING', user.id, id, body.reason, now());
      // Several reports hide something until a person has looked. After that look, only the team can hide it.
      if (!row.checked && !row.hidden && db.get('SELECT count(*) AS n FROM reports WHERE target = ? AND done = 0', id).n >= LIMITS.hideAfter) { db.run(`UPDATE ${table} SET hidden = 'waiting' WHERE id = ?`, id); if (table === 'guide') db.run('UPDATE guide SET changed = ? WHERE id = ?', now(), id); if (table === 'replies') recount(row.post); }
      return { thanks: true }; },

    // A plain question: one person, one vote. You can change your mind until it closes.
    'POST /ballots/:id': ({ user, id, body }) => { speaker(user); const p = findPost(id, user);
      if (!['vote', 'poll'].includes(p.kind)) no(400, 'bad-kind');
      if (p.closes <= now()) no(422, 'vote-closed');
      if (!(p.kind === 'poll' ? JSON.parse(p.data).choices.map((_, i) => String(i)) : ['yes', 'no', 'blank']).includes(body.choice)) no(400, 'bad-choice');
      db.run('INSERT INTO ballots(post, user, choice) VALUES(?1, ?2, ?3) ON CONFLICT(post, user) DO UPDATE SET choice = ?3', id, user.id, body.choice); return showPost(p, user, true); },

    // Messages between friends. They arrive locked and leave locked: we see who writes to whom and when, never what.
    'GET /mail': ({ user, query }) => { member(user); db.run('DELETE FROM mail WHERE ends <= ?', now()); const after = Number(query.get('after')) || 0;
      return { mail: db.all(`SELECT * FROM (SELECT n, id, a, b, sealed, days, created, ends FROM mail WHERE (a = ?1 OR b = ?1) AND n > ?2 ORDER BY n DESC LIMIT ${LIMITS.mailKept}) ORDER BY n`, user.id, after) }; },
    'POST /mail/:id': ({ user, id, body }) => { speaker(user); if (!areFriends(user.id, id)) no(403, 'not-friends'); if (!isId(body.id) || !SEALED.test(body.sealed ?? '') || ![1, 7, 30].includes(body.days)) no(400, 'bad-copy'); if (body.sealed.length > LIMITS.mailSize) no(413, 'letter-long');
      if (since('mail', user.id, 'a') >= LIMITS.mail) no(429, 'enough-today'); if (db.get('SELECT 1 FROM mail WHERE id = ?', body.id)) no(409, 'bad-copy');
      db.run('INSERT INTO mail(id, a, b, sealed, days, created, ends) VALUES(?, ?, ?, ?, ?, ?, ?)', body.id, user.id, id, body.sealed, body.days, now(), now() + body.days * DAY); tell(id, 'mail'); return { sent: true, created: now(), ends: now() + body.days * DAY }; },
    // Taking back removes it for both. Only the writer can.
    'DELETE /mail/:id': ({ user, id }) => { member(user); if (!isId(id) || !db.run('DELETE FROM mail WHERE id = ? AND a = ?', id, user.id).changes) no(404, 'not-found'); return { gone: true }; },

    // Asking the team something. Also open to someone who was stopped, because they must be able to say that we are wrong.
    'GET /help': ({ user }) => { member(user); return { asked: db.all('SELECT * FROM help WHERE user = ? ORDER BY changed DESC LIMIT 50', user.id).map(showHelp) }; },
    'POST /help': ({ user, body }) => { member(user); const topic = body.topic, text = lines(body.body, 3000), ref = isId(body.ref) ? body.ref : ''; if (!TOPICS.includes(topic)) no(400, 'bad-choice'); if (!text) no(400, 'empty'); if (since('help', user.id, 'user') >= LIMITS.help) no(429, 'enough-today');
      if (topic === 'appeal' && ref) { const { row } = target(ref, user); if (row.author !== user.id || !row.hidden) no(403, 'not-yours'); }
      const id = newId(); db.together(() => { db.run('INSERT INTO help(id, user, topic, ref, created, changed) VALUES(?, ?, ?, ?, ?, ?)', id, user.id, topic, ref, now(), now()); db.run('INSERT INTO helplines(ticket, team, body, created) VALUES(?, 0, ?, ?)', id, text, now()); }); for (const t of db.all("SELECT id FROM users WHERE role = 'team'")) tell(t.id, 'help'); return showHelp(db.get('SELECT * FROM help WHERE id = ?', id)); },
    'POST /help/:id': ({ user, id, body }) => { member(user); const t = helpOf(id, user), text = lines(body.body, 3000), mine = t.user === user.id; if (!text) no(400, 'empty'); if (db.get('SELECT count(*) AS n FROM helplines WHERE ticket = ? AND created > ?', id, now() - DAY).n >= LIMITS.helpLines) no(429, 'enough-today');
      db.together(() => { db.run('INSERT INTO helplines(ticket, team, body, created) VALUES(?, ?, ?, ?)', id, mine ? 0 : 1, text, now()); db.run('UPDATE help SET changed = ?, turn = ?, done = 0 WHERE id = ?', now(), mine ? 'team' : 'you', id); }); if (!mine) tell(t.user, 'help'); return showHelp(db.get('SELECT * FROM help WHERE id = ?', id)); },
    'POST /help/:id/done': ({ user, id }) => { member(user); helpOf(id, user); db.run('UPDATE help SET done = 1, changed = ? WHERE id = ?', now(), id); return { ok: true }; },
    'DELETE /help/:id': ({ user, id }) => { member(user); if (!db.run('DELETE FROM help WHERE id = ? AND user = ?', id, user.id).changes) no(404, 'not-found'); return { gone: true }; },
    'GET /team/help': ({ user }) => { team(user); return { asked: db.all("SELECT * FROM help WHERE done = 0 ORDER BY turn = 'team' DESC, topic IN ('safety', 'privacy', 'appeal') DESC, changed LIMIT 100").map((t) => ({ ...showHelp(t), by: person(t.user) ?? { id: t.user, name: '' } })) }; },
    // Numbers that everyone may see. Totals only, never who.
    'GET /open': () => { const n = (sql, ...a) => db.get(`SELECT count(*) AS n FROM ${sql}`, ...a).n, month = now() - 30 * DAY; return { people: n('users'), names: n("users WHERE name <> ''"), posts: n("posts WHERE circle = '' AND title <> ''"), hiddenByTeam: n("posts WHERE hidden NOT IN ('', 'waiting')") + n("replies WHERE hidden NOT IN ('', 'waiting')"), waiting: n("posts WHERE hidden = 'waiting'") + n("replies WHERE hidden = 'waiting'"), stopped: n("users WHERE stopped <> ''"), reports: n('reports WHERE created > ?', month), asked: n('help WHERE created > ?', month), appeals: n("help WHERE topic = 'appeal' AND created > ?", month), open: n("help WHERE done = 0 AND turn = 'team'"), team: n("users WHERE role = 'team'") }; },

    'GET /team/reports': ({ user }) => { team(user); return { reports: db.all('SELECT target, group_concat(DISTINCT reason) AS reasons, count(*) AS n, min(created) AS first FROM reports WHERE done = 0 GROUP BY target ORDER BY n DESC, first LIMIT 100').map((r) => {
      const post = db.get('SELECT * FROM posts WHERE id = ?', r.target), row = post ?? db.get('SELECT * FROM replies WHERE id = ?', r.target) ?? db.get('SELECT *, NULL AS author FROM away WHERE id = ?', r.target) ?? db.get("SELECT *, name AS title, '' AS post, 1 AS guide FROM guide WHERE id = ?", r.target);
      return row && { id: r.target, post: post ? row.id : row.post, reasons: r.reasons.split(','), n: r.n, first: r.first, guide: !!row.guide, title: row.guide ? row.name || row.about : row.title ?? '', body: row.body || JSON.parse(row.more ?? '[]').join(', '), by: person(row.author), hidden: row.hidden };
    }).filter(Boolean) }; },
    'POST /team/check/:id': ({ user, id, body }) => { team(user); const { table, row } = target(id, user), why = line(body.why, 200); if (table === 'guide') no(400, 'bad-kind');
      if (body.hide === true && !why) no(400, 'say-why');
      db.together(() => { db.run(`UPDATE ${table} SET hidden = ?, checked = 1 WHERE id = ?`, body.hide === true ? why : '', id); db.run('UPDATE reports SET done = 1 WHERE target = ?', id); if (table === 'replies') recount(row.post); if (table === 'posts' && row.fedi) { if (body.hide === true) fedi?.remove(row); else if (row.hidden && row.checked) fedi?.publish(id); } });
      return { ok: true }; },
    'POST /team/answer/:id': ({ user, id, body }) => { team(user); const p = findPost(id, user); if (p.kind !== 'idea' || !STATUS.includes(body.status)) no(400, 'bad-status'); db.run('UPDATE posts SET status = ?, answer = ? WHERE id = ?', body.status, lines(body.answer, 1000), id); return showPost(findPost(id, user), user, true); },
    'POST /team/badge/:id': ({ user, id, body }) => { team(user); if (!db.run('UPDATE users SET supporter = ? WHERE id = ?', body.on === true ? 1 : 0, id).changes) no(404, 'not-found'); return { ok: true }; },
    'POST /team/stop/:id': ({ user, id, body }) => { team(user); const p = isId(id) && db.get('SELECT * FROM users WHERE id = ?', id), why = line(body.why, 200); if (!p) no(404, 'not-found'); if (p.role === 'team') no(403, 'not-team'); if (body.on === true && !why) no(400, 'say-why'); db.run('UPDATE users SET stopped = ? WHERE id = ?', body.on === true ? why : '', id); return { ok: true }; },
  };

  const table = Object.entries(routes).map(([k, fn]) => { const [method, path] = k.split(' '); return { method, parts: path.split('/').slice(1), fn }; });
  return {
    who, routes, tell,
    // Only photos of posts that everyone may see.
    photo: (id) => (isId(id) ? db.get("SELECT f.type, f.data FROM photos f JOIN posts p ON p.id = f.post WHERE f.id = ? AND f.locked = 0 AND p.hidden = '' AND p.circle = ''", id) : undefined),
    handle({ method, path, query = new URLSearchParams(), body = {}, token = '' }) {
      const parts = path.split('/').slice(1);
      const r = table.find((x) => x.method === method && x.parts.length === parts.length && x.parts.every((p, i) => p === ':id' || p === parts[i]));
      if (!r) no(404, 'not-found');
      const user = who(token);
      if (token && !user && path !== '/account') no(401, 'sign-in');
      return r.fn({ user, id: parts[r.parts.indexOf(':id')] ?? '', query, body: body && typeof body === 'object' && !Array.isArray(body) ? body : {} });
    },
    // Once a day: forget what nobody uses any more.
    tidy() {
      db.run('DELETE FROM rooms WHERE at < ?', now() - LIMITS.roomDays * DAY);
      db.run("DELETE FROM photos WHERE post = '' AND created < ?", now() - DAY);
      // Friends have their own copy by now. The words of the post stay, the photo goes.
      db.run('DELETE FROM photos WHERE locked = 1 AND created < ?', now() - LIMITS.photoDays * DAY);
      db.run('DELETE FROM mail WHERE ends <= ?', now()); db.run('DELETE FROM help WHERE done = 1 AND changed < ?', now() - LIMITS.helpDays * DAY);
      fedi?.tidy();
      db.run('DELETE FROM reports WHERE done = 1 AND created < ?', now() - 180 * DAY);
    },
  };
}
