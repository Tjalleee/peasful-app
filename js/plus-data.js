// What plus.js keeps on this phone, and how it is checked. Apart, because the store needs it before anything else.
export const PARTS = [['eat', 'How did you eat today?'], ['dinner', 'For dinner, and what to eat first'], ['plan', 'Your cooking plan'], ['fact', 'Good to know']];
export const REF = /^(recipe|my|world|food|sauce):[a-z0-9-]{1,60}$/, DAY = /^\d{4}-\d{2}-\d{2}$/, plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = (v) => (Array.isArray(v) ? v : []), int = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
export function cleanPlus(raw) {
  const r = plain(raw), refs = (v, n) => [...new Set(arr(v).filter((x) => typeof x === 'string' && REF.test(x)))].slice(0, n), go = plain(r.going), known = PARTS.map(([k]) => k);
  const boxes = {}; for (const [k, v] of Object.entries(plain(r.boxes)).slice(0, 4000)) if (/^[a-z]{2}:[a-z0-9-]{1,40}$/.test(k) && Array.isArray(v) && DAY.test(v[1])) boxes[k] = [int(v[0], 4), v[1]];
  const riddle = plain(r.riddle);
  return { hearts: refs(r.hearts, 500), seen: refs(r.seen, 20), going: REF.test(go.ref ?? '') && DAY.test(go.on ?? '') ? { ref: go.ref, i: int(go.i, 200), on: go.on } : null, off: arr(r.off).filter((x) => known.includes(x)), order: [...new Set(arr(r.order).filter((x) => known.includes(x)))], boxes, checks: [...new Set(arr(r.checks).filter((x) => typeof x === 'string' && /^[a-z]{2,12}-\d{1,2}$/.test(x)))].slice(0, 500), riddle: DAY.test(riddle.on ?? '') ? { on: riddle.on, clues: Math.max(1, int(riddle.clues, 9)), done: riddle.done === true, tries: arr(riddle.tries).filter((x) => typeof x === 'string').map((x) => x.slice(0, 40)).slice(0, 30) } : null };
}
