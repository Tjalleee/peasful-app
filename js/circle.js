// Posts that only friends can read. Everyone has a pair of keys: friends lock things with the open one, and only you can unlock them.
// Your friends posts are locked with a circle key. Each friend gets that key in a box that only they can open. The server passes boxes on and can't open any.
const enc = (s) => new TextEncoder().encode(s);
const b64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const CURVE = { name: 'ECDH', namedCurve: 'P-256' };
const openKey = (pub) => crypto.subtle.importKey('raw', unb64(pub), CURVE, false, []);
const hexId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');

export async function newPair() { const k = await crypto.subtle.generateKey(CURVE, true, ['deriveBits']); return { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), priv: b64(await crypto.subtle.exportKey('pkcs8', k.privateKey)) }; }
export const newCircle = () => ({ kid: hexId(), key: b64(crypto.getRandomValues(new Uint8Array(32))) });

async function shared(priv, pub, from, to, salt = 'peasful.box.1') {
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: await openKey(pub) }, priv, 256), base = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc(salt), info: enc(`${from}|${to}`) }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const mine = (pair) => crypto.subtle.importKey('pkcs8', unb64(pair.priv), CURVE, false, ['deriveBits']);
// Both the giver's and the taker's keys are in the lock, so a box can't be passed off as someone else's.
export async function boxFor(pair, pub, circle) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc(circle.kid) }, await shared(await mine(pair), pub, pair.pub, pub), enc(circle.key));
  return `${b64(iv)}.${b64(data)}`;
}
export async function openBox(pair, pub, kid, box) {
  const [iv, data] = box.split('.');
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: enc(kid) }, await shared(await mine(pair), pub, pub, pair.pub), unb64(data)));
}
const circleKey = (key) => crypto.subtle.importKey('raw', unb64(key), 'AES-GCM', false, ['encrypt', 'decrypt']);
// The author is part of the lock too: nobody can copy a locked post and pretend it is theirs.
export async function lockPost(key, author, value) { const iv = crypto.getRandomValues(new Uint8Array(12)); return `${b64(iv)}.${b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc(author) }, await circleKey(key), enc(JSON.stringify(value))))}`; }
export async function openPost(key, author, text) { const [iv, data] = text.split('.'); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: enc(author) }, await circleKey(key), unb64(data)))); }

// A message for one friend. Who wrote it, who it is for, its number and its last day are all part of the lock, so nobody can turn it around, copy it or keep it open longer.
// Empty space hides how long it is. There is one weakness we tell people about: whoever steals a phone's key can also open older messages that still exist.
const label = (from, to, id, days) => enc(['peasful.letter.1', from, to, id, days].join('|')), LETTER = 'peasful.letter.1';
export async function lockLetter(pair, pub, { from, to, id, days }, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), raw = JSON.stringify(value), bytes = enc(raw).length, full = enc(raw + ' '.repeat(255 - (bytes % 256)));
  return `${b64(iv)}.${b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: label(from, to, id, days) }, await shared(await mine(pair), pub, pair.pub, pub, LETTER), full))}`;
}
export async function openLetter(pair, pub, { from, to, id, days }, sealed, wroteIt) {
  const [iv, data] = sealed.split('.'), key = await shared(await mine(pair), pub, wroteIt ? pair.pub : pub, wroteIt ? pub : pair.pub, LETTER);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: label(from, to, id, days) }, key, unb64(data))));
}

// A number two friends can compare, to be sure nobody sits in between. The same on both phones.
export async function checkNumber(a, b) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc([a, b].sort().join('|')))); let out = '';
  for (let i = 0; i < 6; i++) out += String(((d[i * 3] << 16) | (d[i * 3 + 1] << 8) | d[i * 3 + 2]) % 100000).padStart(5, '0');
  return out.match(/.{5}/g).join(' ');
}
