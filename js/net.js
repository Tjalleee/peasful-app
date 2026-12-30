// The optional account. It has no email and no password: only a key that is made on this device.
// From that key come two things: a token to sign in, and a lock for the data. The server never gets the key or the lock.
import { SERVER } from './config.js';
import { boxFor, newCircle, newPair, openBox } from './circle.js';
import { mergeStates, same } from './merge.js';
import { mergePods } from './pod.js';
import { clean, cleanPod } from './store.js';

const SAVED = 'peasful.account.v1', ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const enc = (s) => new TextEncoder().encode(s), hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const toB64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
const unB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// 130 random bits as 26 letters and numbers, plus two that catch typing mistakes.
const check = (t) => { let n = 7; for (const c of t) n = (n * 37 + ABC.indexOf(c)) % 1021; return ABC[n >> 5] + ABC[n & 31]; };
export function newKey() { const t = Array.from(crypto.getRandomValues(new Uint8Array(26)), (b) => ABC[b & 31]).join(''); return t + check(t); }
export const showKey = (k) => k.match(/.{4}/g).join('-');
export function readKey(typed) {
  const t = String(typed ?? '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return t.length === 28 && [...t].every((c) => ABC.includes(c)) && check(t.slice(0, 26)) === t.slice(26) ? t : '';
}
async function derive(secret, purpose) {
  const base = await crypto.subtle.importKey('raw', enc(secret), 'HKDF', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: enc('peasful.v1'), info: enc(purpose) }, base, 256);
}
// The code someone chose is mixed into the key, slowly on purpose. A stolen key alone opens nothing.
export const cleanCode = (v) => String(v ?? '').normalize('NFC').trim();
export const goodCode = (v) => cleanCode(v).length >= 6;
export async function secretOf(key, code) {
  const base = await crypto.subtle.importKey('raw', enc(cleanCode(code)), 'PBKDF2', false, ['deriveBits']);
  return `${key}.${hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc(`peasful.v1.${key}`), iterations: 600000 }, base, 256))}`;
}
export const tokenOf = async (secret, purpose = 'sign-in') => hex(await derive(secret, purpose));
export const lockOf = async (secret, purpose = 'lock') => crypto.subtle.importKey('raw', await derive(secret, purpose), 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function seal(lock, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, lock, enc(JSON.stringify(value)));
  return `${toB64(iv)}.${toB64(data)}`;
}
export async function unseal(lock, text) {
  const [iv, data] = text.split('.');
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unB64(iv) }, lock, unB64(data))));
}

export class NetError extends Error { constructor(code, status = 0) { super(code); this.status = status; } }

export function createNet({ storage, store, server = SERVER, fetcher = (...a) => fetch(...a), changed = () => {} }) {
  let saved = null, token = '', lock = null, me = null, busy = null, again = false, state = { at: 0, error: '' };
  try { saved = JSON.parse(storage.getItem(SAVED)); if (!readKey(saved?.key) || typeof saved.secret !== 'string') saved = null; } catch { saved = null; }
  const keep = () => { try { if (saved) storage.setItem(SAVED, JSON.stringify(saved)); else storage.removeItem(SAVED); } catch { /* storage is full or off: this device just syncs more next time */ } };
  const ready = async () => { if (saved && !token) { [token, lock] = await Promise.all([tokenOf(saved.secret), lockOf(saved.secret)]); } };

  async function call(method, path, body) {
    if (!server) throw new NetError('closed');
    await ready();
    let res;
    try { res = await fetcher(server + path, { method, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', credentials: 'omit' }); } catch { throw new NetError('offline'); }
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new NetError(typeof out.error === 'string' ? out.error : 'broken', res.status);
    return out;
  }
  async function syncCopy() {
    for (let turn = 0; turn < 5; turn++) {
      const far = await call('GET', '/copy'), mine = structuredClone(store.get());
      const theirs = far.data ? clean(await unseal(lock, far.data)) : null, next = theirs ? clean(mergeStates(saved.base ?? null, mine, theirs)) : mine;
      if (!theirs || !same(next, theirs)) {
        try { far.v = (await call('PUT', '/copy', { v: far.v, data: await seal(lock, next) })).v; } catch (e) { if (e.message === 'newer') continue; throw e; }
      }
      // Something may have been typed while we waited. It joins what came in.
      const live = store.get(), moved = !same(live, mine), final = moved ? clean(mergeStates(mine, live, next)) : next;
      saved.base = next; keep();
      if (!same(final, live)) { store.replace(final, true); changed(); }
      if (moved) again = true;
      return;
    }
  }
  async function syncPod() {
    const pod = store.get().pod;
    if (!pod) return;
    const [room, key] = await Promise.all([tokenOf(pod.id, 'room'), lockOf(pod.id, 'room-lock')]);
    for (let turn = 0; turn < 5; turn++) {
      const far = await call('GET', `/room/${room}`), now = store.get();
      if (now.pod?.id !== pod.id) return;
      let theirs = null;
      try { theirs = far.data ? cleanPod(await unseal(key, far.data)) : null; } catch { /* damaged: ours replaces it */ }
      if (theirs && theirs.id !== pod.id) theirs = null;
      const next = theirs ? mergePods(now.pod, theirs, now.me.id) : now.pod;
      if (!same(next, now.pod)) { store.update((s) => { s.pod = next; }, true); again = true; changed(); }
      if (theirs && same(next, theirs)) return;
      try { await call('PUT', `/room/${room}`, { v: far.v, data: await seal(key, next) }); return; } catch (e) { if (e.message !== 'newer') throw e; }
    }
  }
  // Friends: make our own keys once, open the boxes others gave us, and give ours to everyone we said yes to.
  let list = [];
  const freshCircle = (s) => { const c = newCircle(); s.rings[c.kid] = c.key; s.circle = { kid: c.kid }; };
  async function syncFriends() {
    if (!store.get().pair) { const pair = await newPair(); store.update((s) => { s.pair ??= pair; }, true); again = true; }
    if (!store.get().circle) { store.update(freshCircle, true); again = true; }
    me ??= await call('GET', '/account');
    const { pair } = store.get(); if (me.pub !== pair.pub) me = await call('POST', '/account/pub', { pub: pair.pub });
    const before = list; list = (await call('GET', '/friends')).friends;
    if (before.map((f) => f.id + f.state).join() !== list.map((f) => f.id + f.state).join()) setTimeout(changed); // someone asked, or said yes
    const yes = list.filter((f) => f.state === 'friend'), known = structuredClone(store.get().friends);
    // Someone said goodbye: from now on we lock with a new key.
    const gone = known.filter((f) => !yes.some((x) => x.id === f.id)), next = known.filter((f) => !gone.includes(f));
    for (const f of yes) {
      let mine = next.find((x) => x.id === f.id);
      if (!mine) next.push(mine = { id: f.id, name: f.name, pub: f.pub, keys: {}, sure: false });
      f.changed = mine.pub !== f.pub; if (f.changed) continue; // their key is not the one we know: we stop and show it
      mine.name = f.name;
      for (const b of f.boxes) if (!mine.keys[b.kid]) try { mine.keys[b.kid] = await openBox(pair, f.pub, b.kid, b.box); } catch { /* not meant for us */ }
    }
    if (gone.length || !same(next, store.get().friends)) { store.update((s) => { s.friends = next; if (gone.length) freshCircle(s); }, true); again = true; changed(); }
    const s = store.get(), circle = { kid: s.circle.kid, key: s.rings[s.circle.kid] };
    for (const f of yes) if (!f.changed && !f.given.includes(circle.kid)) await call('POST', `/boxes/${f.id}`, { kid: circle.kid, box: await boxFor(s.pair, f.pub, circle) });
  }
  async function run() {
    try {
      await ready(); do { again = false; await syncCopy(); await syncPod(); await syncFriends(); } while (again && saved);
      state = { at: Date.now(), error: '' };
    } catch (e) {
      if (e.message === 'sign-in') { forget(); state = { at: 0, error: 'signed-out' }; changed(); return; } // the code was changed on another device, or the account is gone
      state = { ...state, error: e instanceof NetError ? e.message : 'broken' };
    }
  }
  const forget = () => { list = []; saved = null; token = ''; lock = null; me = null; state = { at: 0, error: '' }; keep(); };
  return {
    open: () => !!server, on: () => !!saved, key: () => saved?.key ?? '', me: () => me, state: () => state, call,
    sync() { if (!server || !saved) return Promise.resolve(); if (busy) { again = true; return busy; } busy = run().finally(() => { busy = null; }); return busy; },
    async create(code) { if (!goodCode(code)) throw new NetError('short-code'); const key = newKey(); saved = { key, secret: await secretOf(key, code), base: null }; token = ''; try { await ready(); me = await call('POST', '/account', { token }); keep(); } catch (e) { forget(); throw e; } },
    async enter(typed, code) {
      const key = readKey(typed); if (!key) throw new NetError('bad-key');
      saved = { key, secret: await secretOf(key, code), base: null }; token = '';
      try { me = await call('GET', '/account'); keep(); } catch (e) { forget(); throw e.status === 401 ? new NetError('unknown-key') : e; }
    },
    // Changes the code, and the key too if someone else may have seen it.
    async change(old, code, fresh) {
      if (await secretOf(saved.key, old) !== saved.secret) throw new NetError('wrong-code');
      if (!goodCode(code)) throw new NetError('short-code');
      await run(); if (!saved || state.error) throw new NetError(state.error || 'broken');
      const key = fresh ? newKey() : saved.key, secret = await secretOf(key, code), next = store.get(), far = await call('GET', '/copy');
      const [t, l] = await Promise.all([tokenOf(secret), lockOf(secret)]);
      await call('POST', '/account/token', { token: t, v: far.v, data: await seal(l, next) });
      saved = { key, secret, base: structuredClone(next) }; token = t; lock = l; keep();
    },
    friends: () => list,
    async befriend(id) { const f = list.find((x) => x.id === id), pub = f?.pub ?? (await call('GET', `/people/${id}`)).pub; if (!pub) throw new NetError('not-ready'); const s = store.get(), kid = s.circle.kid, r = await call('POST', `/friends/${id}`, { kid, box: await boxFor(s.pair, pub, { kid, key: s.rings[kid] }) }); await this.sync(); return r; },
    async unfriend(id) { await call('DELETE', `/friends/${id}`); await this.sync(); },
    async load() { if (saved) me = await call('GET', '/account'); return me; },
    set: (v) => { me = v; }, forget,
    async erase() { await call('DELETE', '/account'); forget(); },
  };
}
