// Veggie coins, test season. A coin exists only when another person signs that something real happened.
// Every phone makes its own key (ECDSA P-256, the kind passkeys use too). No server, no blockchain yet, no value.
// What this can't do yet: stop one person with several phones, or stop a coin from being spent twice.
// That is why these coins can't be sent on, and why they end with the test season.
import { isId, newId, dayKey, text } from './store.js';
import { toB64, fromB64 } from './pod.js';

export const DEEDS = {
  cooked: 'Cooked a plant-based meal for someone', taught: 'Taught someone to cook something', kitchen: 'Helped in a community kitchen',
  garden: 'Worked in a shared garden or on a farm', harvest: 'Shared a harvest, seeds or spare food', compost: 'Composted together', tested: 'Test-cooked a recipe and wrote down what to change',
};
export const WEEK_MAX = 5; // coins a week
const DAY = 864e5, CURVE = { name: 'ECDSA', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', hash: 'SHA-256' };
const PART = /^[\w-]{43}$/, PUB = /^[\w-]{43}\.[\w-]{43}$/, SIG = /^[\w-]{86}$/;
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isDeed = (v) => typeof v === 'string' && Object.hasOwn(DEEDS, v);
const isPub = (v) => typeof v === 'string' && PUB.test(v);
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

export async function makeKey() {
  const pair = await crypto.subtle.generateKey(CURVE, true, ['sign', 'verify']), { d, x, y } = await crypto.subtle.exportKey('jwk', pair.privateKey);
  return { d, x, y };
}
export const pubOf = (key) => `${key.x}.${key.y}`;
// Everything that matters is under the signature, so nobody can change the deed, the day or the receiver.
const words = (c) => new TextEncoder().encode(['peasful-test-1', c.id, c.deed, c.date, c.to, c.from].join('|'));
const bytes = (s) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');

export const newAsk = (deed, date = dayKey()) => (isDeed(deed) && isDay(date) ? { id: newId(), deed, date } : null);
export const encodeAsk = (ask, key, name) => toB64(JSON.stringify({ ...ask, to: pubOf(key), name }));
export function decodeAsk(input) {
  const m = /#deed-([\w-]{1,2000})/.exec(input);
  try { const a = plain(JSON.parse(fromB64(m[1]))); return isId(a.id) && isDeed(a.deed) && isDay(a.date) && isPub(a.to) ? { id: a.id, deed: a.deed, date: a.date, to: a.to, name: text(a.name, 24) || 'Someone' } : null; } catch { return null; }
}

export async function confirmDeed(ask, key, name, today = dayKey()) {
  const from = pubOf(key);
  if (from === ask.to) throw new Error('self');
  if (ask.date > today) throw new Error('future');
  const signer = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ...key }, CURVE, false, ['sign']);
  const proof = { id: ask.id, deed: ask.deed, date: ask.date, to: ask.to, from };
  return { ...proof, by: text(name, 24), sig: b64(await crypto.subtle.sign(SIGN, signer, words(proof))) };
}
export const encodeProof = (p) => toB64(JSON.stringify(p));
const cleanProof = (raw) => {
  const p = plain(raw);
  return isId(p.id) && isDeed(p.deed) && isDay(p.date) && isPub(p.to) && isPub(p.from) && typeof p.sig === 'string' && SIG.test(p.sig) ? { id: p.id, deed: p.deed, date: p.date, to: p.to, from: p.from, by: text(p.by, 24), sig: p.sig } : null;
};
export function decodeProof(input) {
  const m = /#proof-([\w-]{1,2000})/.exec(input);
  try { return cleanProof(JSON.parse(fromB64(m[1]))); } catch { return null; }
}
export async function isGenuine(p) {
  try {
    const [x, y] = p.from.split('.'), key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x, y }, CURVE, false, ['verify']);
    return p.from !== p.to && await crypto.subtle.verify(SIGN, key, bytes(p.sig), words(p));
  } catch { return false; }
}

const near = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) < 7 * DAY;
// Returns the new purse, or throws a reason the screen can explain.
export async function accept(purse, p) {
  const ask = purse.asks.find((a) => a.id === p.id);
  if (purse.coins.some((c) => c.id === p.id)) throw new Error('twice');
  if (!purse.key || p.to !== pubOf(purse.key) || !ask || ask.deed !== p.deed || ask.date !== p.date) throw new Error('other');
  if (!await isGenuine(p)) throw new Error('fake');
  if (purse.coins.some((c) => c.from === p.from && near(c.date, p.date))) throw new Error('same-person');
  if (purse.coins.filter((c) => near(c.date, p.date)).length >= WEEK_MAX) throw new Error('week-full');
  return { ...purse, asks: purse.asks.filter((a) => a.id !== p.id), coins: [...purse.coins, p] };
}

export const emptyPurse = () => ({ key: null, asks: [], coins: [] });
export function cleanPurse(raw) {
  const p = plain(raw), k = plain(p.key), out = emptyPurse(), seen = new Set();
  if (![k.d, k.x, k.y].every((v) => typeof v === 'string' && PART.test(v))) return out;
  out.key = { d: k.d, x: k.x, y: k.y };
  out.asks = (Array.isArray(p.asks) ? p.asks : []).map(plain).filter((a) => isId(a.id) && isDeed(a.deed) && isDay(a.date)).slice(-20).map(({ id, deed, date }) => ({ id, deed, date }));
  out.coins = (Array.isArray(p.coins) ? p.coins : []).slice(0, 2000).map(cleanProof).filter((c) => c && c.to === pubOf(out.key) && c.from !== c.to && !seen.has(c.id) && seen.add(c.id));
  return out;
}
