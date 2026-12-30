// Backup files are locked on the phone with the person's own password.
const ROUNDS = 600000;
const b64 = (buf) => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function keyFrom(password, salt, rounds) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function lock(state, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(password, salt, ROUNDS);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(state)));
  return JSON.stringify({ app: 'peasful', format: 1, rounds: ROUNDS, salt: b64(salt), iv: b64(iv), data: b64(data) });
}

export async function unlock(fileText, password) {
  let f;
  try { f = JSON.parse(fileText); } catch { throw new Error('not-a-backup'); }
  if (f?.app !== 'peasful' || f.format !== 1 || !Number.isInteger(f.rounds) || f.rounds < 100000 || f.rounds > 5000000) throw new Error('not-a-backup');
  try {
    const key = await keyFrom(password, unb64(f.salt), f.rounds);
    const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, key, unb64(f.data));
    return JSON.parse(new TextDecoder().decode(data));
  } catch { throw new Error('wrong-password'); }
}
