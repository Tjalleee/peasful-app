// Start with: npm run server. Settings come from the environment, see server/README.md.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { openDb } from './db.mjs';
import { createApi } from './api.mjs';
import { createWeb } from './http.mjs';

const { DATA = 'data/peasful.db', PORT = '8090', HOST = '127.0.0.1', ORIGINS = '', TRUST_PROXY = '' } = process.env;
mkdirSync(dirname(DATA), { recursive: true });
const db = openDb(DATA), api = createApi(db), [cmd, id] = process.argv.slice(2);
if (cmd === 'team' || cmd === 'not-team') {
  const r = db.run('UPDATE users SET role = ? WHERE id = ?', cmd === 'team' ? 'team' : '', id ?? '');
  console.log(r.changes ? 'Done.' : 'No account with that number. People find theirs under Your data.'); db.close();
} else if (cmd === 'backup') {
  if (!id) { console.log('Give a file name.'); process.exitCode = 1; } else { db.raw.prepare('VACUUM INTO ?').run(id); console.log(`Saved to ${id}`); } db.close();
} else {
  api.tidy();
  const web = createWeb(api, { origins: ORIGINS.split(',').map((x) => x.trim()).filter(Boolean), proxy: TRUST_PROXY === '1' });
  web.listen(Number(PORT), HOST, () => console.log(`Peasful is on http://${HOST}:${PORT}`));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { web.close(() => { db.close(); process.exit(0); }); web.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref(); });
}
