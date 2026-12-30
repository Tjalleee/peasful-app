// Pods work without a server. An update is a short code that friends send each
// other in any messenger. Opening it merges what both people know.
import { cleanPod, newId, text, MAX_MEMBERS } from './store.js';

export const toB64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
export const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)));

export function createPod(name, goal, me, challenge = null) {
  return cleanPod({ id: newId(), name, goal, challenge, members: { [me.id]: { name: me.name, meals: 0, at: Date.now() } } });
}

export const encodePod = (pod) => toB64(JSON.stringify(pod));

// Accepts a bare code or a whole message with a link in it.
export function decodePod(input) {
  const found = /#pod-([\w-]+)/.exec(input) ?? /^\s*([\w-]{20,})\s*$/.exec(input);
  if (!found || found[1].length > 8000) return null;
  try { return cleanPod(JSON.parse(fromB64(found[1]))); } catch { return null; }
}

export function mergePods(mine, theirs, myId) {
  const members = { ...mine.members };
  for (const [id, m] of Object.entries(theirs.members)) {
    if (id === myId) continue; // only this phone may change my own number
    if (!members[id] && Object.keys(members).length >= MAX_MEMBERS) continue;
    if (!members[id] || m.at > members[id].at) members[id] = m;
  }
  return { ...mine, members };
}

export function joinPod(pod, me) {
  const old = pod.members[me.id];
  return { ...pod, members: { ...pod.members, [me.id]: { name: text(me.name, 24), meals: old?.meals ?? 0, done: old?.done ?? [], at: Date.now() } } };
}

export const podTotal = (pod) => Object.values(pod.members).reduce((n, m) => n + m.meals, 0);
