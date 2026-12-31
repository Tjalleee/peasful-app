// Two devices, one person. We remember what both had the last time they met (the base).
// Whatever changed since then on either side is kept, also when something was removed.
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const same = (a, b) => {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!plain(a) || !plain(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
};
const WHOLE = ['plan', 'challenge', 'pair', 'circle', 'signer', 'going', 'riddle', 'draft']; // a mix of two plans is no plan
const blank = (v) => v === null || v === undefined || v === '' || v === false;
const COUNTS = ['peas', 'meals'];

export function merge(base, mine, theirs, key = '') {
  if (same(mine, theirs) || same(theirs, base)) return mine;
  if (same(mine, base)) return theirs;
  // Something new on one side only: an empty field never wins from a filled one.
  if (base === undefined && !COUNTS.includes(key)) { if (blank(mine)) return theirs; if (blank(theirs)) return mine; }
  if (WHOLE.includes(key)) return mine;
  if (COUNTS.includes(key)) return Number.isInteger(base) ? Math.max(0, mine + theirs - base) : Math.max(mine ?? 0, theirs ?? 0);
  if (key === 'at') return Math.max(mine ?? 0, theirs ?? 0);
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const was = Array.isArray(base) ? base : [], id = (x) => (plain(x) ? x.id : x), find = (list, k) => list.find((x) => id(x) === k), out = [];
    for (const k of new Set([...theirs, ...mine].map(id))) {
      const b = find(was, k), m = find(mine, k), t = find(theirs, k);
      if (m !== undefined && t !== undefined) out.push(plain(m) ? merge(b, m, t) : m);
      else if (b === undefined) out.push(m ?? t);
      else if (!same(m ?? t, b)) out.push(m ?? t); // changed on one side and removed on the other: keep it
    }
    return out;
  }
  if (plain(mine) && plain(theirs)) {
    const was = plain(base) ? base : {}, out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const m = Object.hasOwn(mine, k), t = Object.hasOwn(theirs, k), b = Object.hasOwn(was, k);
      if (m && t) out[k] = merge(was[k], mine[k], theirs[k], k);
      else if (!b || !same((m ? mine : theirs)[k], was[k])) out[k] = (m ? mine : theirs)[k];
    }
    return out;
  }
  return base === undefined ? theirs : mine;
}

// The first time a device joins an account, the account's identity wins, also inside the pod.
export function adopt(mine, theirs) {
  if (mine.me.id === theirs.me.id) return mine;
  const s = structuredClone(mine), old = s.me.id, id = theirs.me.id;
  s.me = { id, name: theirs.me.name || s.me.name };
  if (s.pod?.members[old]) { s.pod.members[id] ??= s.pod.members[old]; delete s.pod.members[old]; }
  return s;
}

export function mergeStates(base, mine, theirs) {
  const m = base ? mine : adopt(mine, theirs);
  const out = merge(base ?? undefined, m, theirs);
  // Two different pods can't be mixed. A pod someone left stays left, unless a new one was started.
  if (base) {
    const id = (s) => s.pod?.id ?? '', was = id(base);
    out.pod = id(m) === id(theirs) ? out.pod : id(m) === was ? theirs.pod : m.pod;
  } else if (m.pod && theirs.pod && m.pod.id !== theirs.pod.id) out.pod = theirs.pod;
  if (!base) out.since = m.since < theirs.since ? m.since : theirs.since;
  // Peas add up, but the same day marked (or unmarked) on both devices counts once.
  if (base) {
    const days = (x) => x.pod && x.pod.id === (base.pod ?? m.pod)?.id ? x.pod.members[m.me.id]?.done ?? [] : [], was = days(base), a = days(m), b = days(theirs);
    const both = a.filter((d) => b.includes(d) && !was.includes(d)).length - was.filter((d) => !a.includes(d) && !b.includes(d) && m.pod?.id === theirs.pod?.id).length;
    out.peas = Math.max(0, m.peas + theirs.peas - base.peas - both);
  }
  return out;
}
