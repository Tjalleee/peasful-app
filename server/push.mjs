// A push message without words. We only ring the bell, so Apple, Google or Mozilla never learn what it is about. The app then says something general.
import { createPrivateKey, generateKeyPairSync, sign } from 'node:crypto';

export const HOSTS = /^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const b64 = (v) => Buffer.from(v).toString('base64url');
export function newVapid() {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' }), k = publicKey.export({ format: 'jwk' });
  return { priv: privateKey.export({ type: 'pkcs8', format: 'pem' }), pub: Buffer.concat([Buffer.from([4]), Buffer.from(k.x, 'base64url'), Buffer.from(k.y, 'base64url')]).toString('base64url') };
}
export function pushHeaders(endpoint, vapid, contact, now = Date.now()) {
  const body = `${b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))}.${b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: contact }))}`;
  return { TTL: '86400', Urgency: 'low', Topic: 'peasful', 'content-length': '0', authorization: `vapid t=${body}.${sign('sha256', Buffer.from(body), { key: createPrivateKey(vapid.priv), dsaEncoding: 'ieee-p1363' }).toString('base64url')}, k=${vapid.pub}` };
}
// Returns false when this phone no longer listens, so it can be forgotten.
export async function ring(endpoint, vapid, contact, fetcher = fetch) {
  if (!HOSTS.test(endpoint)) return false;
  const res = await fetcher(endpoint, { method: 'POST', headers: pushHeaders(endpoint, vapid, contact), redirect: 'error', signal: AbortSignal.timeout(10000) });
  return ![404, 410].includes(res.status);
}
