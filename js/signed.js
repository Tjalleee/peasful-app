// Signed posts. The phone signs what it posts in public, so any server can pass it on and nobody can change it on the way.
// The same text is made on the phone and on the server. Change it only together with the number in the first line.
const enc = (s) => new TextEncoder().encode(s);
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))), unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const CURVE = { name: 'ECDSA', namedCurve: 'P-256' }, HOW = { name: 'ECDSA', hash: 'SHA-256' };
const steady = (v) => (Array.isArray(v) ? v.map(steady) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, steady(v[k])])) : v);

export const postText = (p, pub) => JSON.stringify(['peasful.post.1', pub, p.id, p.kind, p.title, p.body, steady(p.data ?? null), p.created, p.area, p.town, p.tags, !!p.free, p.photo ? [p.photo.alt, p.photo.sum] : null]);
export async function newSigner() { const k = await crypto.subtle.generateKey(CURVE, true, ['sign']); return { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), priv: b64(await crypto.subtle.exportKey('pkcs8', k.privateKey)) }; }
export async function signPost(signer, p) { return b64(await crypto.subtle.sign(HOW, await crypto.subtle.importKey('pkcs8', unb64(signer.priv), CURVE, false, ['sign']), enc(postText(p, signer.pub)))); }
export async function isSigned(p) {
  if (!p.sig || !p.signer) return false;
  try { return await crypto.subtle.verify(HOW, await crypto.subtle.importKey('raw', unb64(p.signer), CURVE, false, ['verify']), unb64(p.sig), enc(postText(p, p.signer))); } catch { return false; }
}
