// Two servers in two places. The first one leads and sends every change to the second within a few seconds.
// If the first one falls away, the second keeps answering, but only for reading, until a person makes it the leader.
// Never two leaders: then people would write in two different books.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';

const TABLES = ['users', 'copies', 'rooms', 'posts', 'replies', 'votes', 'photos', 'seats', 'pushes', 'settings', 'friends', 'boxes', 'reports', 'ballots', 'letters', 'fkeys', 'followers', 'likes', 'away', 'awaypeople', 'hosts', 'outq', 'guide', 'guidevotes'];
const pack = (v) => gzipSync(JSON.stringify(v, (_, x) => (x instanceof Uint8Array ? { $b: Buffer.from(x).toString('base64') } : x?.type === 'Buffer' ? { $b: Buffer.from(x.data).toString('base64') } : x)));
const unpack = (b) => JSON.parse(gunzipSync(b, { maxOutputLength: 2 ** 30 }), (_, x) => (x && typeof x === 'object' && typeof x.$b === 'string' ? Buffer.from(x.$b, 'base64') : x));
export const signed = (key, at, body) => createHmac('sha256', key).update(`${at}.`).update(body).digest('hex');

export function createLeader(db, { url, key, fetcher = fetch, log = console.error }) {
  const book = randomBytes(8).toString('hex'); let session = db.raw.createSession(), step = 0, waiting = null, whole = true, busy = false;
  const post = async (value) => { const body = pack(value), at = Date.now(), res = await fetcher(`${url.replace(/\/$/, '')}/api/mirror`, { method: 'POST', headers: { 'x-at': String(at), 'x-sign': signed(key, at, body), 'content-type': 'application/octet-stream' }, body, signal: AbortSignal.timeout(60000) }); if (res.status === 409) return false; if (!res.ok) throw new Error(`The second server answered ${res.status}`); return true; };
  return {
    state: () => ({ step, behind: !!waiting || whole }),
    async send() {
      if (busy) return; busy = true;
      try {
        if (whole) {
          // A fresh start: everything at once, taken at one moment. What changes meanwhile goes with the next step.
          session.close(); session = db.raw.createSession(); waiting = null; const all = db.together(() => Object.fromEntries(TABLES.map((t) => [t, db.raw.prepare(`SELECT * FROM ${t}`).all()])));
          await post({ book, step, all }); whole = false; return;
        }
        if (!waiting) { const c = session.changeset(); if (!c.length) return; session.close(); session = db.raw.createSession(); waiting = { book, step: step + 1, change: c }; }
        if (await post(waiting)) { step = waiting.step; waiting = null; } else whole = true;
      } catch (e) { log(`Mirror: ${e.message}`); } finally { busy = false; }
    },
  };
}
export function createFollower(db, { key, now = Date.now }) {
  let book = '', step = -1, last = 0;
  return {
    state: () => ({ step, last }),
    // Returns the web answer: 200 fine, 401 not from our leader, 409 send me everything again.
    take(headers, body) {
      const at = Number(headers['x-at']), mark = Buffer.from(String(headers['x-sign'] ?? '')), good = Buffer.from(signed(key, at, body));
      if (!(Math.abs(now() - at) < 300000) || mark.length !== good.length || !timingSafeEqual(mark, good)) return 401;
      const m = unpack(body);
      if (m.all) {
        db.raw.exec('PRAGMA foreign_keys = OFF');
        try { db.together(() => { for (const t of [...TABLES].reverse()) db.raw.exec(`DELETE FROM ${t}`); for (const t of TABLES) for (const row of m.all[t] ?? []) { const k = Object.keys(row); db.run(`INSERT INTO ${t}(${k.join(',')}) VALUES(${k.map(() => '?').join(',')})`, ...Object.values(row)); } }); } finally { db.raw.exec('PRAGMA foreign_keys = ON'); }
        book = m.book; step = m.step; last = now(); return 200;
      }
      if (m.book === book && m.step === step) return 200; // it did arrive, only the answer got lost
      if (m.book !== book || m.step !== step + 1) return 409;
      db.raw.exec('PRAGMA foreign_keys = OFF');
      // Anything that doesn't fit means we missed something: undo it all (2) and ask for a fresh start.
      try { if (!db.raw.applyChangeset(new Uint8Array(m.change), { onConflict: () => 2 })) return 409; } catch { return 409; } finally { db.raw.exec('PRAGMA foreign_keys = ON'); }
      step = m.step; last = now(); return 200;
    },
  };
}
