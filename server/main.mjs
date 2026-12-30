// Start with: npm run server. Settings come from the environment, see server/README.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { openDb } from './db.mjs';
import { createApi } from './api.mjs';
import { openFile, sendBackup } from './backup.mjs';
import { newVapid, ring } from './push.mjs';
import { createWeb } from './http.mjs';

const { DATA = 'data/peasful.db', PORT = '8090', HOST = '127.0.0.1', ORIGINS = '', TRUST_PROXY = '', IP_HEADER = 'x-forwarded-for', TEAM = '', BACKUP_URL = '', BACKUP_KEY = '', BACKUP_PASSWORD = '', CONTACT = 'https://github.com/Tjalleee/peasful-app' } = process.env;
mkdirSync(dirname(DATA), { recursive: true });
const db = openDb(DATA);
let vapid = JSON.parse(db.get("SELECT v FROM settings WHERE k = 'vapid'")?.v ?? 'null');
if (!vapid) db.run("INSERT INTO settings(k, v) VALUES('vapid', ?)", JSON.stringify(vapid = newVapid()));
const api = createApi(db, { vapid: vapid.pub, bell: (at) => { ring(at, vapid, CONTACT).then((ok) => { if (!ok) db.run('DELETE FROM pushes WHERE endpoint = ?', at); }).catch(() => {}); } }), [cmd, id, to] = process.argv.slice(2);
if (cmd === 'team' || cmd === 'not-team') {
  const r = db.run('UPDATE users SET role = ? WHERE id = ?', cmd === 'team' ? 'team' : '', id ?? '');
  console.log(r.changes ? 'Done.' : 'No account with that number. People find theirs under Your data.'); db.close();
} else if (cmd === 'supporter' || cmd === 'not-supporter') {
  const r = db.run('UPDATE users SET supporter = ? WHERE id = ?', cmd === 'supporter' ? 1 : 0, id ?? '');
  console.log(r.changes ? 'Done.' : 'No account with that number.'); db.close();
} else if (cmd === 'backup') {
  if (!id) { console.log('Give a file name.'); process.exitCode = 1; } else { db.raw.prepare('VACUUM INTO ?').run(id); console.log(`Saved to ${id}`); } db.close();
} else if (cmd === 'open-backup') {
  // node server/main.mjs open-backup peasful-05.backup restored.db
  writeFileSync(to, openFile(readFileSync(id), BACKUP_PASSWORD)); console.log(`Opened. The database is ${to}`); db.close();
} else {
  api.tidy();
  // For hosts without a command line: the account numbers of the team, with commas.
  for (const t of TEAM.split(',').map((x) => x.trim()).filter(Boolean)) db.run("UPDATE users SET role = 'team' WHERE id = ?", t);
  if (BACKUP_URL && BACKUP_KEY && BACKUP_PASSWORD.length >= 12) { const save = () => sendBackup(db, { url: BACKUP_URL, key: BACKUP_KEY, password: BACKUP_PASSWORD }).then(() => console.log('Backup sent'), (e) => console.error('Backup failed:', e.message)); setTimeout(save, 60000).unref(); setInterval(save, 86400000).unref(); } else console.log('No nightly backup: BACKUP_URL, BACKUP_KEY and BACKUP_PASSWORD (12 characters or more) are not all set.');
  const web = createWeb(api, { origins: ORIGINS.split(',').map((x) => x.trim()).filter(Boolean), proxy: TRUST_PROXY === '1', ipHeader: IP_HEADER.toLowerCase() });
  web.listen(Number(PORT), HOST, () => console.log(`Peasful is on http://${HOST}:${PORT}`));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { web.close(() => { db.close(); process.exit(0); }); web.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref(); });
}
