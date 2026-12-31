// Start with: npm run server. Settings come from the environment, see server/README.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { openDb } from './db.mjs';
import { createApi } from './api.mjs';
import { openFile, sendBackup } from './backup.mjs';
import { createFollower, createLeader } from './mirror.mjs';
import { createLetter, newLetterKeys } from './letter.mjs';
import { sendMail } from './mail.mjs';
import { createFediverse } from './fediverse.mjs';
import { newVapid, ring } from './push.mjs';
import { createWeb } from './http.mjs';

const { DATA = 'data/peasful.db', PORT = '8090', HOST = '127.0.0.1', ORIGINS = '', TRUST_PROXY = '', IP_HEADER = 'x-forwarded-for', TEAM = '', BACKUP_URL = '', BACKUP_KEY = '', BACKUP_PASSWORD = '', CONTACT = 'https://github.com/Tjalleee/peasful-app',
  ROLE = 'first', MIRROR_URL = '', MIRROR_KEY = '', SITE = '', LETTER_KEY = '', LETTER_SECRET = '', MAIL_HOST = '', MAIL_PORT = '465', MAIL_USER = '', MAIL_PASSWORD = '', MAIL_FROM = '', DOMAIN = '', FEDIVERSE = '' } = process.env;
mkdirSync(dirname(DATA), { recursive: true });
const db = openDb(DATA);
let vapid = JSON.parse(db.get("SELECT v FROM settings WHERE k = 'vapid'")?.v ?? 'null');
if (!vapid && ROLE !== 'second') db.run("INSERT INTO settings(k, v) VALUES('vapid', ?)", JSON.stringify(vapid = newVapid()));
const domain = DOMAIN.trim().toLowerCase(); if (domain && !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain)) throw new Error('DOMAIN is only the name, such as example.org');
if (FEDIVERSE === '1' && !domain) throw new Error('FEDIVERSE needs DOMAIN');
const fedi = FEDIVERSE === '1' ? createFediverse(db, { domain, tell: (...a) => api.tell(...a) }) : null;
const api = createApi(db, { domain, fedi, vapid: vapid?.pub ?? '', bell: (at) => { ring(at, vapid, CONTACT).then((ok) => { if (!ok) db.run('DELETE FROM pushes WHERE endpoint = ?', at); }).catch(() => {}); } }), [cmd, id, to] = process.argv.slice(2);
if (cmd === 'team' || cmd === 'not-team') {
  const r = db.run('UPDATE users SET role = ? WHERE id = ?', cmd === 'team' ? 'team' : '', id ?? '');
  console.log(r.changes ? 'Done.' : 'No account with that number. People find theirs under Your data.'); db.close();
} else if (cmd === 'supporter' || cmd === 'not-supporter') {
  const r = db.run('UPDATE users SET supporter = ? WHERE id = ?', cmd === 'supporter' ? 1 : 0, id ?? '');
  console.log(r.changes ? 'Done.' : 'No account with that number.'); db.close();
} else if (cmd === 'fediverse' || cmd === 'not-fediverse') {
  const r = db.run('UPDATE users SET fediok = ? WHERE id = ?', cmd === 'fediverse' ? 1 : 0, id ?? '');
  console.log(r.changes ? 'Done. They still turn it on themselves.' : 'No account with that number.'); db.close();
} else if (cmd === 'backup') {
  if (!id) { console.log('Give a file name.'); process.exitCode = 1; } else { db.raw.prepare('VACUUM INTO ?').run(id); console.log(`Saved to ${id}`); } db.close();
} else if (cmd === 'open-backup') {
  // node server/main.mjs open-backup peasful-05.backup restored.db
  writeFileSync(to, openFile(readFileSync(id), BACKUP_PASSWORD)); console.log(`Opened. The database is ${to}`); db.close();
} else if (cmd === 'letter-list') {
  // Locked addresses, one per line. Only the key you keep at home opens them: see tools/send-letter.mjs
  for (const l of db.all('SELECT box FROM letters ORDER BY created')) console.log(l.box); db.close();
} else if (cmd === 'letter-keys') {
  const k = newLetterKeys(); console.log(`Put this on the server as LETTER_KEY:\n${k.pub}\n\nKeep this one at home, in your password manager. Without it nobody can read the list:\n${k.priv}`); db.close();
} else {
  const second = ROLE === 'second';
  if (!second) api.tidy();
  if (!second && fedi) setInterval(() => fedi.post(), 2000).unref();
  // For hosts without a command line: the account numbers of the team, with commas.
  if (!second) for (const t of TEAM.split(',').map((x) => x.trim()).filter(Boolean)) db.run("UPDATE users SET role = 'team' WHERE id = ?", t);
  if (!second && BACKUP_URL && BACKUP_KEY && BACKUP_PASSWORD.length >= 12) { const save = () => sendBackup(db, { url: BACKUP_URL, key: BACKUP_KEY, password: BACKUP_PASSWORD }).then(() => console.log('Backup sent'), (e) => console.error('Backup failed:', e.message)); setTimeout(save, 60000).unref(); setInterval(save, 86400000).unref(); } else console.log('No nightly backup: BACKUP_URL, BACKUP_KEY and BACKUP_PASSWORD (12 characters or more) are not all set.');
  if ((second || MIRROR_URL) && MIRROR_KEY.length < 24) throw new Error('MIRROR_KEY needs at least 24 characters');
  const follower = second ? createFollower(db, { key: MIRROR_KEY }) : null, mirror = !second && MIRROR_URL ? createLeader(db, { url: MIRROR_URL, key: MIRROR_KEY }) : null;
  if (mirror) setInterval(() => mirror.send(), 2000).unref();
  const mail = { host: MAIL_HOST, port: Number(MAIL_PORT), user: MAIL_USER, password: MAIL_PASSWORD, from: MAIL_FROM }, letter = !second && LETTER_KEY && LETTER_SECRET.length >= 24 && MAIL_HOST && SITE ? createLetter(db, { pub: LETTER_KEY, secret: LETTER_SECRET, site: SITE.replace(/\/$/, ''), send: (m) => sendMail({ ...mail, ...m }) }) : null;
  const web = createWeb(api, { fedi, follower, mirror, letter, origins: ORIGINS.split(',').map((x) => x.trim()).filter(Boolean), proxy: TRUST_PROXY === '1', ipHeader: IP_HEADER.toLowerCase() });
  web.listen(Number(PORT), HOST, () => console.log(`Peasful is on http://${HOST}:${PORT}`));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { web.close(() => { db.close(); process.exit(0); }); web.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref(); });
}
