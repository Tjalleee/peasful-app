// Strategy points: everyone gets the same 100. The first vote for an idea costs 1, two cost 4, three cost 9.
// So you can push for what matters to you, and nobody can push everything through.
export const BUDGET = 100;
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export const spent = (choice) => Object.values(choice).reduce((sum, n) => sum + n * n, 0);
export const left = (choice) => BUDGET - spent(choice);

// Saved data and backups can be changed by hand, so the budget is checked here too.
export function cleanStrategy(raw, oldVotes) {
  const out = {};
  for (const [id, n] of Object.entries(plain(raw))) {
    if (/^[a-z0-9-]{1,40}$/.test(id) && Number.isInteger(n) && n > 0 && n * n <= left(out)) out[id] = n;
  }
  // Before strategy points, people picked three ideas. Those count as one vote each.
  if (!raw && Array.isArray(oldVotes)) for (const id of oldVotes.slice(0, 3)) if (typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id)) out[id] = 1;
  return out;
}
// Returns the same object when the change isn't possible.
export function change(choice, id, by) {
  const now = Object.hasOwn(choice, id) ? choice[id] : 0, next = now + by, out = { ...choice };
  if (next < 0) return choice;
  if (next) out[id] = next; else delete out[id];
  return left(out) < 0 ? choice : out;
}
