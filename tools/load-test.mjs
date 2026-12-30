// How much can the server take? Fills a throwaway database and measures. Run: node tools/load-test.mjs
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb } from '../server/db.mjs';
import { createApi } from '../server/api.mjs';
import { createWeb } from '../server/http.mjs';
import { createHash } from 'node:crypto';

const PEOPLE = 50000, POSTS = 100000, ANSWERS = 200000, dir = mkdtempSync(join(tmpdir(), 'peasful-')), db = openDb(join(dir, 'load.db')), id = (p, n) => p + n.toString(16).padStart(15, '0'), token = (n) => n.toString(16).padStart(64, '0');
const kinds = ['talk', 'question', 'idea', 'recipe'], blob = 'x'.repeat(20000);
db.together(() => {
  for (let i = 0; i < PEOPLE; i++) db.run('INSERT INTO users(id, auth, name, created, seen) VALUES(?, ?, ?, 1, 1)', id('a', i), createHash('sha256').update(token(i)).digest('hex'), `P${i}`);
  for (let i = 0; i < PEOPLE; i += 5) db.run('INSERT INTO copies VALUES(?, 1, ?, 1)', id('a', i), blob);
  for (let i = 0; i < POSTS; i++) db.run('INSERT INTO posts(id, kind, author, title, body, created) VALUES(?, ?, ?, ?, ?, 1)', id('b', i), kinds[i % 4], id('a', i % PEOPLE), `Title ${i} beans`, 'Some words about dinner. '.repeat(10));
  for (let i = 0; i < ANSWERS; i++) db.run('INSERT INTO replies(id, post, author, body, created) VALUES(?, ?, ?, ?, 1)', id('c', i), id('b', i % POSTS), id('a', i % PEOPLE), 'An answer.');
});
const web = createWeb(createApi(db), { perMinute: Infinity }); await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
const at = `http://127.0.0.1:${web.address().port}/api`;
async function measure(name, make, total = 3000, together = 50) {
  const times = []; let n = 0, bad = 0; const start = performance.now();
  await Promise.all(Array.from({ length: together }, async () => { while (n < total) { const [path, opt] = make(n++), t = performance.now(), r = await fetch(at + path, opt); await r.arrayBuffer(); if (!r.ok) bad++; times.push(performance.now() - t); } }));
  times.sort((a, b) => a - b); console.log(`${name.padEnd(28)} ${Math.round(total / (performance.now() - start) * 1000)} per second, 95% within ${times[Math.floor(total * 0.95)].toFixed(0)} ms, errors ${bad}`);
}
const as = (n) => ({ headers: { authorization: `Bearer ${token(n % PEOPLE)}`, 'content-type': 'application/json' } });
console.log(`${PEOPLE} people, ${POSTS} posts, ${ANSWERS} answers, 50 requests at a time`);
await measure('Read the newest posts', (n) => ['/posts', as(n)]);
await measure('Read the top ideas', (n) => ['/posts?kind=idea&sort=top', as(n)]);
await measure('Open a post', (n) => [`/posts/${id('b', (n * 37) % POSTS)}`, as(n)]);
await measure('Get my locked copy (20 KB)', (n) => ['/copy', as(n * 5)]);
await measure('Save my locked copy (20 KB)', (n) => ['/copy', { ...as(n * 5), method: 'PUT', body: JSON.stringify({ v: 1, data: blob }) }]);
await measure('Vote', (n) => [`/votes/${id('b', (n % 50) * 4 + 2)}`, { ...as(n), method: 'POST', body: '{"on":true}' }]);
await measure('Search for a rare word', (n) => [`/posts?q=nothing${n}`, as(n)], 60, 5);
web.closeAllConnections(); web.close(); db.close(); rmSync(dir, { recursive: true });
