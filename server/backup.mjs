// A locked copy of the database, sent to a storage zone every night. The day of the month is the name, so nothing is kept longer than 31 days.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';

export function lockFile(data, password) {
  const salt = randomBytes(16), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', scryptSync(password, salt, 32), iv), out = Buffer.concat([c.update(gzipSync(data)), c.final()]);
  return Buffer.concat([Buffer.from('PEAS1'), salt, iv, c.getAuthTag(), out]);
}
export function openFile(file, password) {
  if (file.subarray(0, 5).toString() !== 'PEAS1') throw new Error('Not a Peasful server backup');
  const d = createDecipheriv('aes-256-gcm', scryptSync(password, file.subarray(5, 21), 32), file.subarray(21, 33)); d.setAuthTag(file.subarray(33, 49));
  return gunzipSync(Buffer.concat([d.update(file.subarray(49)), d.final()]));
}
export async function sendBackup(db, { url, key, password }, { fetcher = fetch, now = new Date() } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'peasful-')), file = join(dir, 'copy.db');
  try {
    db.raw.prepare('VACUUM INTO ?').run(file);
    const res = await fetcher(`${url.replace(/\/$/, '')}/peasful-${String(now.getUTCDate()).padStart(2, '0')}.backup`, { method: 'PUT', headers: { AccessKey: key, 'content-type': 'application/octet-stream' }, body: lockFile(readFileSync(file), password) });
    if (!res.ok) throw new Error(`The storage zone answered ${res.status}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
