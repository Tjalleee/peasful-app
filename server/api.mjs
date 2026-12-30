// What the server can do. It never sees a password, an email address or anything people track about themselves:
// synced data arrives locked, and only the person's own devices have the key.
import { createHash, randomBytes } from 'node:crypto';
import { animalWords, cleanDish } from '../js/cookbook.js';
import { cleanChallenge } from '../js/challenge.js';
import { spent, BUDGET } from '../js/strategy.js';

const DAY = 86400000;
export const LIMITS = { copy: 1500000, room: 60000, posts: 5, firstDayPosts: 2, replies: 40, thanks: 5, reports: 20, hideAfter: 3, page: 20, roomDays: 180, idleDays: 730 };
export const KINDS = ['talk', 'question', 'idea', 'recipe', 'challenge', 'vote'];
const STATUS = ['', 'looking', 'planned', 'built', 'no'];
const REASONS = ['unkind', 'animals', 'unsafe', 'spam', 'private', 'illegal', 'other'];
const hash = (v) => createHash('sha256').update(v).digest('hex');
const newId = () => randomBytes(8).toString('hex');
export const seasonOf = (ms) => { const d = new Date(ms); return `${d.getUTCFullYear()}-${Math.floor(d.getUTCMonth() / 3) + 1}`; };

export class Refused extends Error { constructor(status, code) { super(code); this.status = status; } }
const no = (status, code) => { throw new Refused(status, code); };
const line = (v, max) => (typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200d' ? c : ' ')).replace(/\s+/g, ' ').trim().slice(0, max) : '');
const lines = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '');
const isId = (v) => typeof v === 'string' && /^[a-f0-9]{16}$/.test(v);
const HEX64 = /^[a-f0-9]{64}$/;
const LINK = /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|ru|shop|xyz|info|biz|top)\b/i;

export function createApi(db, { now = () => Date.now() } = {}) {
  const who = (token) => (token && HEX64.test(token) ? db.get('SELECT * FROM users WHERE auth = ?', hash(token)) : undefined);
  const since = (table, user, column = 'author') => db.get(`SELECT count(*) AS n FROM ${table} WHERE ${column} = ? AND created > ?`, user, now() - DAY).n;
  const member = (u) => { if (!u) no(401, 'sign-in'); return u; };
  // To write in public you need a name, and not be stopped by the team.
  const speaker = (u) => { member(u); if (u.stopped) no(403, 'stopped'); if (!u.name) no(403, 'name-first'); return u; };
  const team = (u) => { member(u); if (u.role !== 'team') no(403, 'team-only'); return u; };
  const noSpam = (u, text) => { if (now() - u.created < DAY && u.role !== 'team' && LINK.test(text)) no(422, 'links-later'); };
  const visible = (row, u) => !row.hidden || (u && (u.id === row.author || u.role === 'team'));
  const findPost = (id, u) => { const p = isId(id) && db.get('SELECT * FROM posts WHERE id = ?', id); if (!p || !visible(p, u)) no(404, 'not-found'); return p; };
  const target = (id, u) => {
    if (!isId(id)) no(404, 'not-found');
    const post = db.get('SELECT * FROM posts WHERE id = ?', id), row = post ?? db.get('SELECT * FROM replies WHERE id = ?', id);
    if (!row || !visible(row, u)) no(404, 'not-found');
    if (!post) findPost(row.post, u);
    return { table: post ? 'posts' : 'replies', row };
  };
  const person = (id) => { const p = id && db.get('SELECT id, name, role FROM users WHERE id = ?', id); return p ? { id: p.id, name: p.name, team: p.role === 'team' } : null; };
  const extra = (id, u) => ({ thanks: db.get('SELECT count(*) AS n FROM thanks WHERE target = ?', id).n, thanked: !!u && !!db.get('SELECT 1 FROM thanks WHERE target = ? AND giver = ?', id, u.id) });
  const showPost = (p, u, full = false) => {
    const out = { n: p.n, id: p.id, kind: p.kind, by: person(p.author), title: p.title, body: full ? p.body : p.body.slice(0, 240), created: p.created, replies: p.replies, hidden: p.hidden, mine: !!u && u.id === p.author, ...extra(p.id, u) };
    if (p.data && full) out.data = JSON.parse(p.data);
    if (p.kind === 'idea') Object.assign(out, { votes: p.votes, status: p.status, answer: p.answer, myVotes: u ? db.get('SELECT n FROM votes WHERE season = ? AND user = ? AND post = ?', seasonOf(now()), u.id, p.id)?.n ?? 0 : 0 });
    if (p.kind === 'vote') {
      const over = p.closes <= now(), all = db.all('SELECT choice, count(*) AS n FROM ballots WHERE post = ? GROUP BY choice', p.id);
      // Until it closes only the number of voters is public, so nobody votes along with the crowd.
      Object.assign(out, { closes: p.closes, over, voters: all.reduce((s, x) => s + x.n, 0), result: over ? Object.fromEntries(['yes', 'no', 'blank'].map((c) => [c, all.find((x) => x.choice === c)?.n ?? 0])) : null, myChoice: u ? db.get('SELECT choice FROM ballots WHERE post = ? AND user = ?', p.id, u.id)?.choice ?? '' : '' });
    }
    return out;
  };
  const meOf = (u) => ({ id: u.id, name: u.name, created: u.created, team: u.role === 'team', stopped: u.stopped, voice: !!u.voice, thanks: db.get('SELECT count(*) AS n FROM thanks WHERE receiver = ?', u.id).n });
  const recount = (id) => db.run('UPDATE posts SET replies = (SELECT count(*) FROM replies WHERE post = ?1 AND hidden = \'\') WHERE id = ?1', id);

  const routes = {
    'GET /status': () => ({ ok: true, people: db.get('SELECT count(*) AS n FROM users').n, voices: db.get('SELECT count(*) AS n FROM users WHERE voice = 1').n, season: seasonOf(now()) }),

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
    'GET /account/all': ({ user }) => { member(user); return {
      me: meOf(user), posts: db.all('SELECT id, kind, title, body, data, created, hidden FROM posts WHERE author = ?', user.id), replies: db.all('SELECT id, post, body, created, hidden FROM replies WHERE author = ?', user.id),
      votes: db.all('SELECT season, post, n FROM votes WHERE user = ?', user.id), ballots: db.all('SELECT post, choice FROM ballots WHERE user = ?', user.id), given: db.all('SELECT target, created FROM thanks WHERE giver = ?', user.id), reports: db.all('SELECT target, reason, created FROM reports WHERE user = ?', user.id) }; },
    'DELETE /account': ({ user }) => { member(user); return db.together(() => {
      const touched = db.all('SELECT DISTINCT post FROM replies WHERE author = ?', user.id), voted = db.all('SELECT DISTINCT post FROM votes WHERE user = ? AND season = ?', user.id, seasonOf(now()));
      db.run('DELETE FROM posts WHERE author = ? AND replies = 0', user.id);
      // Other people's answers stay readable. The words of the person who left do not.
      db.run("UPDATE posts SET title = '', body = '', data = '', hidden = '' WHERE author = ?", user.id);
      db.run('DELETE FROM users WHERE id = ?', user.id);
      for (const { post } of touched) recount(post);
      for (const { post } of voted) db.run('UPDATE posts SET votes = (SELECT coalesce(sum(n), 0) FROM votes WHERE post = ?1 AND season = ?2) WHERE id = ?1', post, seasonOf(now()));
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

    'GET /posts': ({ user, query }) => {
      const kind = query.get('kind') ?? '', before = Number(query.get('before')) || Number.MAX_SAFE_INTEGER, search = line(query.get('q') ?? '', 60).replace(/[\\%_]/g, '\\$&');
      if (kind && !KINDS.includes(kind)) no(400, 'bad-kind');
      const where = ["title <> ''"], args = [];
      if (user?.role !== 'team') { where.push("(hidden = '' OR author = ?)"); args.push(user?.id ?? ''); }
      if (kind) { where.push('kind = ?'); args.push(kind); }
      if (search) { where.push("(title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\')"); args.push(`%${search}%`, `%${search}%`); }
      const top = kind === 'idea' && query.get('sort') === 'votes', skip = top ? Math.min(1000, Math.max(0, Number(query.get('skip')) || 0)) : 0;
      // Sorted by votes, the list needs no lower limit. Leaving it out lets the database use its votes index.
      if (!top) { where.push('n < ?'); args.push(before); }
      const rows = db.all(`SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY ${top ? 'votes DESC, ' : ''}n DESC LIMIT ${LIMITS.page + 1}${top ? ` OFFSET ${skip}` : ''}`, ...args);
      const page = rows.slice(0, LIMITS.page);
      return { posts: page.map((p) => showPost(p, user)), next: rows.length > LIMITS.page ? (top ? skip + LIMITS.page : page.at(-1).n) : 0 };
    },
    'POST /posts': ({ user, body }) => { speaker(user);
      const kind = KINDS.includes(body.kind) ? body.kind : no(400, 'bad-kind');
      let title = line(body.title, 100), data = '', closes = 0; const text = lines(body.body, 4000);
      if (kind === 'vote') { team(user); closes = Number(body.closes); if (!Number.isFinite(closes) || closes < now() + DAY || closes > now() + 90 * DAY) no(400, 'bad-date'); }
      if (kind === 'recipe') {
        const d = cleanDish({ ...body.data, own: true });
        if (!d) no(400, 'bad-recipe');
        if (d.wiki) no(422, 'already-free');
        const odd = animalWords([d.name, ...d.items]); if (odd.length) no(422, 'animals');
        if (body.share !== true) no(400, 'licence-first');
        title = d.name; const { own, id, ...rest } = d; data = JSON.stringify({ ...rest, by: user.name });
      }
      if (kind === 'challenge') { const c = cleanChallenge({ ...body.data, start: '2026-01-01' }); if (!c) no(400, 'bad-challenge'); data = JSON.stringify({ kind: c.kind, days: c.days, own: c.own ?? '' }); }
      if (!title || (!text && !data)) no(400, 'empty');
      noSpam(user, `${title} ${text} ${data}`);
      const most = now() - user.created < DAY ? LIMITS.firstDayPosts : LIMITS.posts;
      if (user.role !== 'team' && since('posts', user.id) >= most) no(429, 'enough-today');
      const id = newId();
      db.run('INSERT INTO posts(id, kind, author, title, body, data, created, closes) VALUES(?, ?, ?, ?, ?, ?, ?, ?)', id, kind, user.id, title, text, data, now(), closes);
      return showPost(findPost(id, user), user, true);
    },
    'GET /posts/:id': ({ user, id, query }) => {
      const p = findPost(id, user), after = Number(query.get('after')) || 0;
      const rows = db.all("SELECT * FROM replies WHERE post = ? AND n > ? AND (hidden = '' OR author = ? OR ?) ORDER BY n LIMIT 51", p.id, after, user?.id ?? '', user?.role === 'team' ? 1 : 0), page = rows.slice(0, 50);
      return { post: showPost(p, user, true), replies: page.map((r) => ({ id: r.id, by: person(r.author), body: r.body, created: r.created, hidden: r.hidden, mine: !!user && user.id === r.author, ...extra(r.id, user) })), next: rows.length > 50 ? page.at(-1).n : 0 };
    },
    'POST /posts/:id/replies': ({ user, id, body }) => { speaker(user); const p = findPost(id, user), text = lines(body.body, 2000);
      if (!text) no(400, 'empty');
      noSpam(user, text);
      if (user.role !== 'team' && since('replies', user.id) >= LIMITS.replies) no(429, 'enough-today');
      return db.together(() => { const rid = newId(); db.run('INSERT INTO replies(id, post, author, body, created) VALUES(?, ?, ?, ?, ?)', rid, p.id, user.id, text, now()); recount(p.id); return { id: rid }; }); },
    'DELETE /posts/:id': ({ user, id }) => { member(user); const { table, row } = target(id, user);
      if (row.author !== user.id) no(403, 'not-yours');
      db.together(() => { if (table === 'replies') { db.run('DELETE FROM replies WHERE id = ?', id); recount(row.post); } else if (row.replies) db.run("UPDATE posts SET title = '', body = '', data = '', author = NULL WHERE id = ?", id); else db.run('DELETE FROM posts WHERE id = ?', id); });
      return { gone: true }; },

    // A thank-you gives the other person one Ripe. It costs the giver nothing, never fades and never adds votes.
    'POST /thanks/:id': ({ user, id }) => { speaker(user); const { row } = target(id, user);
      if (!row.author) no(404, 'not-found');
      if (row.author === user.id) no(422, 'yourself');
      if (db.get('SELECT 1 FROM thanks WHERE giver = ? AND target = ?', user.id, id)) { db.run('DELETE FROM thanks WHERE giver = ? AND target = ?', user.id, id); return extra(id, user); }
      if (since('thanks', user.id, 'giver') >= LIMITS.thanks) no(429, 'thanks-tomorrow');
      if (db.get('SELECT 1 FROM thanks WHERE giver = ? AND receiver = ? AND created > ?', user.id, row.author, now() - DAY)) no(429, 'same-person');
      db.run('INSERT INTO thanks(giver, target, receiver, created) VALUES(?, ?, ?, ?)', user.id, id, row.author, now()); return extra(id, user); },

    'POST /report/:id': ({ user, id, body }) => { member(user); const { table, row } = target(id, user);
      if (row.author === user.id) no(422, 'yourself');
      if (!REASONS.includes(body.reason)) no(400, 'bad-reason');
      if (since('reports', user.id, 'user') >= LIMITS.reports) no(429, 'enough-today');
      db.run('INSERT INTO reports(user, target, reason, created) VALUES(?, ?, ?, ?) ON CONFLICT DO NOTHING', user.id, id, body.reason, now());
      // Several reports hide something until a person has looked. After that look, only the team can hide it.
      if (!row.checked && !row.hidden && db.get('SELECT count(*) AS n FROM reports WHERE target = ? AND done = 0', id).n >= LIMITS.hideAfter) { db.run(`UPDATE ${table} SET hidden = 'waiting' WHERE id = ?`, id); if (table === 'replies') recount(row.post); }
      return { thanks: true }; },

    // Strategy points: 100 for everyone, each season. n votes cost n times n points.
    'GET /votes': ({ user }) => { member(user); const all = Object.fromEntries(db.all('SELECT post, n FROM votes WHERE season = ? AND user = ?', seasonOf(now()), user.id).map((x) => [x.post, x.n])); return { season: seasonOf(now()), left: BUDGET - spent(all), votes: all }; },
    'POST /votes/:id': ({ user, id, body }) => { speaker(user); const p = findPost(id, user), n = body.n, season = seasonOf(now());
      if (p.kind !== 'idea') no(400, 'bad-kind');
      if (!Number.isInteger(n) || n < 0 || n > 10) no(400, 'bad-number');
      return db.together(() => {
        const all = Object.fromEntries(db.all('SELECT post, n FROM votes WHERE season = ? AND user = ?', season, user.id).map((x) => [x.post, x.n]));
        if (n) all[id] = n; else delete all[id];
        if (spent(all) > BUDGET) no(422, 'points');
        if (n) db.run('INSERT INTO votes(season, user, post, n) VALUES(?1, ?2, ?3, ?4) ON CONFLICT(season, user, post) DO UPDATE SET n = ?4', season, user.id, id, n); else db.run('DELETE FROM votes WHERE season = ? AND user = ? AND post = ?', season, user.id, id);
        db.run('UPDATE posts SET votes = (SELECT coalesce(sum(n), 0) FROM votes WHERE post = ?1 AND season = ?2) WHERE id = ?1', id, season);
        return { left: BUDGET - spent(all), myVotes: n, votes: db.get('SELECT votes FROM posts WHERE id = ?', id).votes };
      }); },
    // A plain question: one person, one vote. You can change your mind until it closes.
    'POST /ballots/:id': ({ user, id, body }) => { speaker(user); const p = findPost(id, user);
      if (p.kind !== 'vote') no(400, 'bad-kind');
      if (p.closes <= now()) no(422, 'vote-closed');
      if (!['yes', 'no', 'blank'].includes(body.choice)) no(400, 'bad-choice');
      db.run('INSERT INTO ballots(post, user, choice) VALUES(?1, ?2, ?3) ON CONFLICT(post, user) DO UPDATE SET choice = ?3', id, user.id, body.choice); return showPost(p, user, true); },

    'GET /team/reports': ({ user }) => { team(user); return { reports: db.all('SELECT target, group_concat(DISTINCT reason) AS reasons, count(*) AS n, min(created) AS first FROM reports WHERE done = 0 GROUP BY target ORDER BY n DESC, first LIMIT 100').map((r) => {
      const post = db.get('SELECT * FROM posts WHERE id = ?', r.target), row = post ?? db.get('SELECT * FROM replies WHERE id = ?', r.target);
      return row && { id: r.target, post: post ? row.id : row.post, reasons: r.reasons.split(','), n: r.n, first: r.first, title: row.title ?? '', body: row.body, by: person(row.author), hidden: row.hidden };
    }).filter(Boolean) }; },
    'POST /team/check/:id': ({ user, id, body }) => { team(user); const { table, row } = target(id, user), why = line(body.why, 200);
      if (body.hide === true && !why) no(400, 'say-why');
      db.together(() => { db.run(`UPDATE ${table} SET hidden = ?, checked = 1 WHERE id = ?`, body.hide === true ? why : '', id); db.run('UPDATE reports SET done = 1 WHERE target = ?', id); if (table === 'replies') recount(row.post); });
      return { ok: true }; },
    'POST /team/answer/:id': ({ user, id, body }) => { team(user); const p = findPost(id, user); if (p.kind !== 'idea' || !STATUS.includes(body.status)) no(400, 'bad-status'); db.run('UPDATE posts SET status = ?, answer = ? WHERE id = ?', body.status, lines(body.answer, 1000), id); return showPost(findPost(id, user), user, true); },
    'POST /team/stop/:id': ({ user, id, body }) => { team(user); const p = isId(id) && db.get('SELECT * FROM users WHERE id = ?', id), why = line(body.why, 200); if (!p) no(404, 'not-found'); if (p.role === 'team') no(403, 'not-team'); if (body.on === true && !why) no(400, 'say-why'); db.run('UPDATE users SET stopped = ? WHERE id = ?', body.on === true ? why : '', id); return { ok: true }; },
  };

  const table = Object.entries(routes).map(([k, fn]) => { const [method, path] = k.split(' '); return { method, parts: path.split('/').slice(1), fn }; });
  return {
    who, routes,
    handle({ method, path, query = new URLSearchParams(), body = {}, token = '' }) {
      const parts = path.split('/').slice(1);
      const r = table.find((x) => x.method === method && x.parts.length === parts.length && x.parts.every((p, i) => p === ':id' || p === parts[i]));
      if (!r) no(404, 'not-found');
      const user = who(token);
      if (token && !user && path !== '/account') no(401, 'sign-in');
      return r.fn({ user, id: parts[r.parts.indexOf(':id')] ?? '', query, body: body && typeof body === 'object' && !Array.isArray(body) ? body : {} });
    },
    // Once a day: forget what nobody uses any more, and start each season's count at zero.
    tidy() {
      db.run('DELETE FROM rooms WHERE at < ?', now() - LIMITS.roomDays * DAY);
      db.run('DELETE FROM reports WHERE done = 1 AND created < ?', now() - 180 * DAY);
      db.run('UPDATE posts SET votes = (SELECT coalesce(sum(v.n), 0) FROM votes v WHERE v.post = posts.id AND v.season = ?) WHERE kind = \'idea\'', seasonOf(now()));
    },
  };
}
