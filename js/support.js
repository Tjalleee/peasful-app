// A friendly question about a one-time contribution. Saying no costs nothing
// and changes nothing, and we wait 30 days before asking again.
import { dayKey } from './store.js';

export const WAIT = 30;
const days = (from, to) => { const at = (d) => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n); }; return Math.round((at(to) - at(from)) / 864e5); };

export function timeToAsk(s, open, today = dayKey()) {
  if (!open || s.gave || !s.since) return false;
  if (Object.values(s.feel[today] ?? {}).includes('Low')) return false; // not on a bad day
  return days(s.askedOn || s.since, today) >= WAIT;
}
