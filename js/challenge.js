// A challenge you take on with someone: what, for how many days, from when.
import { dayKey, text } from './store.js';

export const KINDS = { meal: 'One plant-based meal a day', dinner: 'Plant-based dinners', day: 'Fully plant-based days', waste: 'Throw away no food', compost: 'Compost our kitchen scraps', local: 'Cook something local and in season', own: 'Our own goal' };
export const LENGTHS = [3, 7, 14, 30];
const utc = (d) => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n); };

export function cleanChallenge(raw) {
  if (!raw || typeof raw !== 'object' || !Object.hasOwn(KINDS, raw.kind) || !LENGTHS.includes(raw.days)) return null;
  if (typeof raw.start !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.start) || Number.isNaN(utc(raw.start))) return null;
  const own = raw.kind === 'own' ? text(raw.own, 60) : '';
  return raw.kind === 'own' && !own ? null : { kind: raw.kind, own, days: raw.days, start: raw.start };
}
export const cleanDone = (v) => (Array.isArray(v) ? [...new Set(v.filter((n) => Number.isInteger(n) && n >= 0 && n < 30))].sort((a, b) => a - b) : []);

export const goalText = (c) => (c.kind === 'own' ? c.own : KINDS[c.kind]);
// 0 on the first day. Negative before the start, c.days or more when it is over.
export const dayOf = (c, today = dayKey()) => Math.round((utc(today) - utc(c.start)) / 864e5);
export const running = (c, today) => { const d = dayOf(c, today); return d >= 0 && d < c.days; };
export const toggleDay = (done, day) => cleanDone(done.includes(day) ? done.filter((n) => n !== day) : [...done, day]);
