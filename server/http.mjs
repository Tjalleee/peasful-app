// The web side: serves the app itself and the API from one address, so no other website is involved.
import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { Refused, LIMITS } from './api.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const OPEN = /^(index\.html|manifest\.webmanifest|sw\.js|(js|css|icons|fonts)\/[a-z0-9.-]+)$/;
const SAFE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY', 'permissions-policy': 'camera=(), microphone=(), geolocation=()', 'strict-transport-security': 'max-age=31536000' };

export function createWeb(api, { origins = [], proxy = false, ipHeader = 'x-forwarded-for', perMinute = 300, accountsPerDay = 30, log = console.error } = {}) {
  // Addresses are only counted, as a fingerprint that changes every day. They are never written down.
  let salt = randomBytes(16), counts = new Map(), days = new Map(), tries = new Map();
  const minute = setInterval(() => { counts = new Map(); }, 60000), day = setInterval(() => { salt = randomBytes(16); days = new Map(); try { api.tidy(); } catch (e) { log(e); } }, 86400000);
  const hour = setInterval(() => { tries = new Map(); }, 3600000); hour.unref();
  minute.unref(); day.unref();
  const add = (map, k, most) => { const n = (map.get(k) ?? 0) + 1; map.set(k, n); return n > most; };
  const files = new Map();
  async function file(path) {
    if (files.has(path)) return files.get(path);
    let body = await readFile(join(ROOT, path));
    // This is what switches accounts and the community on in the app.
    if (path === 'js/config.js') body = Buffer.from(String(body).replace(/export const SERVER = '[^']*';/, "export const SERVER = '/api';"));
    const type = TYPES[extname(path)] ?? 'application/octet-stream', f = { body, type, tag: `"${createHash('sha256').update(body).digest('hex').slice(0, 20)}"`, zip: /text|json|svg/.test(type) ? gzipSync(body) : null };
    files.set(path, f); return f;
  }
  const readBody = (req) => new Promise((ok, bad) => {
    const parts = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > LIMITS.copy + 2000) { bad(new Refused(413, 'too-big')); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { ok(size ? JSON.parse(Buffer.concat(parts)) : {}); } catch { bad(new Refused(400, 'bad-json')); } });
    req.on('error', bad);
  });
  const server = createServer(async (req, res) => {
    const origin = req.headers.origin, cors = origin && origins.includes(origin) ? { 'access-control-allow-origin': origin, vary: 'Origin', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, PUT, DELETE', 'access-control-max-age': '86400' } : {};
    const json = (status, value) => { const text = JSON.stringify(value), zip = text.length > 1500 && /\bgzip\b/.test(req.headers['accept-encoding'] ?? ''); res.writeHead(status, { ...SAFE, ...cors, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...(zip ? { 'content-encoding': 'gzip' } : {}) }).end(zip ? gzipSync(text) : text); };
    try {
      const url = new URL(req.url, 'http://x');
      if (!url.pathname.startsWith('/api/')) {
        if (!['GET', 'HEAD'].includes(req.method)) { json(405, { error: 'not-allowed' }); return; }
        const path = url.pathname === '/' ? 'index.html' : normalize(decodeURIComponent(url.pathname)).split(sep).join('/').slice(1);
        if (!OPEN.test(path)) { json(404, { error: 'not-found' }); return; }
        const f = await file(path), zip = f.zip && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
        const head = { ...SAFE, 'content-type': f.type, etag: f.tag, vary: 'Accept-Encoding', 'cache-control': path.startsWith('fonts/') ? 'public, max-age=31536000' : 'no-cache' };
        if (req.headers['if-none-match'] === f.tag) { res.writeHead(304, head).end(); return; }
        res.writeHead(200, { ...head, ...(zip ? { 'content-encoding': 'gzip' } : {}) }).end(req.method === 'HEAD' ? undefined : zip ? f.zip : f.body);
        return;
      }
      if (req.method === 'OPTIONS') { res.writeHead(204, cors).end(); return; }
      if (origin && !cors.vary && new URL(origin).host !== req.headers.host) throw new Refused(403, 'other-site');
      const from = (proxy && String(req.headers[ipHeader] ?? '').split(',').at(-1).trim()) || req.socket.remoteAddress, who = createHash('sha256').update(salt).update(from).digest('base64').slice(0, 16);
      if (add(counts, who, perMinute)) throw new Refused(429, 'slow-down');
      if (url.pathname === '/api/where') { json(200, { address: from }); return; } // to check that the server sees visitors apart
      if (req.method === 'GET' && url.pathname.startsWith('/api/photos/')) { const f = api.photo(url.pathname.slice(12)); if (!f) throw new Refused(404, 'not-found'); res.writeHead(200, { ...SAFE, ...cors, 'content-type': f.type, 'cache-control': 'public, max-age=3600' }).end(f.data); return; }
      const path = url.pathname.slice(4), body = ['POST', 'PUT'].includes(req.method) ? await readBody(req) : {};
      if (path === '/account' && req.method === 'POST' && add(days, who, accountsPerDay)) throw new Refused(429, 'enough-today');
      // Someone trying keys or codes gets ten tries an hour.
      const signIn = path === '/account' && req.method === 'GET';
      if (signIn && (tries.get(who) ?? 0) >= 10) throw new Refused(429, 'too-many-tries');
      try { json(200, api.handle({ method: req.method, path, query: url.searchParams, body, token: /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '')?.[1] ?? '' })); } catch (e) { if (signIn && e.status === 401) add(tries, who, 0); throw e; }
    } catch (e) {
      if (res.headersSent || res.destroyed) return;
      if (e instanceof Refused) json(e.status, { error: e.message }); else if (e.code === 'ENOENT' || e instanceof URIError) json(404, { error: 'not-found' }); else { log(e); json(500, { error: 'broken' }); }
    }
  });
  server.requestTimeout = 20000; server.headersTimeout = 10000;
  server.on('close', () => { clearInterval(minute); clearInterval(day); clearInterval(hour); });
  return server;
}
