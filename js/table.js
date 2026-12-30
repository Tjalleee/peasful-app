// Open tables: invite people to eat together. No server: the host sends a link,
// guests send a request back, and the host decides. Addresses never go in a link.
import { dayKey, isId, newId, text } from './store.js';
import { toB64, fromB64 } from './pod.js';

const num = (v, min, max, or) => { const n = Math.round(Number(v)); return n >= min && n <= max ? n : or; };
export const MAX_GROUP = 6;

export function cleanGuest(raw) {
  if (!raw || typeof raw !== 'object' || !isId(raw.id) || !text(raw.name, 24)) return null;
  return { id: raw.id, name: text(raw.name, 24), n: num(raw.n, 1, MAX_GROUP, 1), diet: text(raw.diet, 120), ok: raw.ok === true };
}
export function cleanTable(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const seats = num(raw.seats, 1, 500, 0), seen = new Set();
  const t = {
    id: isId(raw.id) ? raw.id : newId(), dish: text(raw.dish, 60), by: text(raw.by, 24), kind: raw.kind === 'home' ? 'home' : 'public',
    date: /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : '', time: /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.time) ? raw.time : '', area: text(raw.area, 40),
    seats, online: num(raw.online, 1, seats || 1, seats), cost: text(raw.cost, 30), contains: text(raw.contains, 160), note: text(raw.note, 200), own: raw.own === true,
    guests: (Array.isArray(raw.guests) ? raw.guests : []).slice(0, 200).map(cleanGuest).filter((g) => g && !seen.has(g.id) && seen.add(g.id)),
  };
  return t.dish && t.by && t.date && t.time && t.area && t.contains && seats ? t : null;
}
const daysAfter = (date, n) => { const [y, m, d] = date.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
// Old tables, with the names and allergies of guests, disappear after a week.
export const cleanTables = (v, today = dayKey()) => (Array.isArray(v) ? v : []).slice(0, 50).map(cleanTable).filter((t) => t && daysAfter(t.date, 7) >= today);

export const taken = (t) => t.guests.filter((g) => g.ok).reduce((n, g) => n + g.n, 0);
export const free = (t) => Math.max(0, t.online - taken(t));

const read = (kind, input) => {
  const m = new RegExp(`#${kind}-([\\w-]+)`).exec(input);
  if (!m || m[1].length > 6000) return null;
  try { return JSON.parse(fromB64(m[1])); } catch { return null; }
};
export function encodeTable(t) {
  const { own, guests, ...rest } = t; // guests stay with the host
  return toB64(JSON.stringify(rest));
}
export const decodeTable = (input) => { const t = cleanTable(read('dinner', input)); return t && { ...t, own: false, guests: [] }; };
export const encodeRequest = (tableId, guest) => toB64(JSON.stringify({ t: tableId, g: { ...guest, ok: false } }));
export function decodeRequest(input) {
  const r = read('guest', input), g = cleanGuest(r?.g);
  return g && isId(r.t) ? { table: r.t, guest: { ...g, ok: false } } : null;
}

export function addRequest(t, guest) {
  const old = t.guests.find((g) => g.id === guest.id);
  // A changed request has to be approved again.
  if (old && old.name === guest.name && old.n === guest.n && old.diet === guest.diet) return t;
  return { ...t, guests: [...t.guests.filter((g) => g.id !== guest.id), guest] };
}
export function decide(t, id, yes) {
  const g = t.guests.find((x) => x.id === id);
  if (!g) return t;
  if (!yes) return { ...t, guests: t.guests.filter((x) => x.id !== id) };
  return !g.ok && g.n > free(t) ? t : { ...t, guests: t.guests.map((x) => (x.id === id ? { ...x, ok: true } : x)) };
}
