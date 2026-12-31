// The database: one SQLite file, built into Node. No packages needed.
import { DatabaseSync } from 'node:sqlite';

// sign: the key people sign posts with. aka and moved: where an account came from or went. fediok: the team said yes, fedi: the writer turned it on.
const WORDS = "TEXT NOT NULL DEFAULT ''", COUNT = "INTEGER NOT NULL DEFAULT 0";
const COLUMNS = [['users', 'sign', WORDS], ['users', 'aka', WORDS], ['users', 'moved', WORDS], ['users', 'fediok', COUNT], ['users', 'fedi', COUNT], ['users', 'fedireplies', WORDS],
  ['posts', 'sig', WORDS], ['posts', 'signer', WORDS], ['posts', 'fedi', COUNT], ['posts', 'old', COUNT], ['photos', 'sum', WORDS]];

export function openDb(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, auth TEXT UNIQUE NOT NULL, name TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, seen INTEGER NOT NULL, role TEXT NOT NULL DEFAULT '', stopped TEXT NOT NULL DEFAULT '', voice INTEGER NOT NULL DEFAULT 0, points INTEGER NOT NULL DEFAULT 0, looked INTEGER NOT NULL DEFAULT 0, supporter INTEGER NOT NULL DEFAULT 0, badge INTEGER NOT NULL DEFAULT 1, words TEXT NOT NULL DEFAULT '', show TEXT NOT NULL DEFAULT 'list', notify TEXT NOT NULL DEFAULT '', handle TEXT UNIQUE, pub TEXT NOT NULL DEFAULT '') STRICT;
    CREATE TABLE IF NOT EXISTS copies(user TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, v INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY, v INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS posts(n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, kind TEXT NOT NULL, author TEXT REFERENCES users(id) ON DELETE SET NULL, title TEXT NOT NULL, body TEXT NOT NULL, data TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, replies INTEGER NOT NULL DEFAULT 0, votes INTEGER NOT NULL DEFAULT 0, hidden TEXT NOT NULL DEFAULT '', checked INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT '', answer TEXT NOT NULL DEFAULT '', closes INTEGER NOT NULL DEFAULT 0, area TEXT NOT NULL DEFAULT '', town TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '', edited INTEGER NOT NULL DEFAULT 0, best TEXT NOT NULL DEFAULT '', photo TEXT NOT NULL DEFAULT '', circle TEXT NOT NULL DEFAULT '', kid TEXT NOT NULL DEFAULT '', free INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE INDEX IF NOT EXISTS posts_kind ON posts(kind, n);
    CREATE INDEX IF NOT EXISTS posts_town ON posts(kind, town, closes);
    CREATE INDEX IF NOT EXISTS posts_votes ON posts(kind, votes, n);
    CREATE INDEX IF NOT EXISTS posts_top ON posts(votes, n);
    CREATE INDEX IF NOT EXISTS posts_author ON posts(author, created);
    CREATE TABLE IF NOT EXISTS replies(n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, author TEXT REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL, created INTEGER NOT NULL, votes INTEGER NOT NULL DEFAULT 0, hidden TEXT NOT NULL DEFAULT '', checked INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE INDEX IF NOT EXISTS replies_post ON replies(post, n);
    CREATE INDEX IF NOT EXISTS replies_author ON replies(author, created);
    CREATE TABLE IF NOT EXISTS votes(user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, target TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(user, target)) STRICT, WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS votes_target ON votes(target);
    CREATE INDEX IF NOT EXISTS votes_day ON votes(user, created);
    CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, post TEXT NOT NULL DEFAULT '', type TEXT NOT NULL, alt TEXT NOT NULL, locked INTEGER NOT NULL DEFAULT 0, data BLOB NOT NULL, created INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS photos_post ON photos(post);
    CREATE TABLE IF NOT EXISTS pushes(endpoint TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, hours INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE INDEX IF NOT EXISTS pushes_user ON pushes(user);
    CREATE TABLE IF NOT EXISTS letters(mark TEXT PRIMARY KEY, box TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS friends(a TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, b TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, ok INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, PRIMARY KEY(a, b)) STRICT, WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS friends_b ON friends(b);
    CREATE TABLE IF NOT EXISTS boxes(giver TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, taker TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kid TEXT NOT NULL, box TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(giver, taker, kid)) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS seats(post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, n INTEGER NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(post, user)) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS reports(user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, target TEXT NOT NULL, reason TEXT NOT NULL, created INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user, target)) STRICT, WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS reports_target ON reports(target, done);
    CREATE TABLE IF NOT EXISTS ballots(post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, choice TEXT NOT NULL, PRIMARY KEY(post, user)) STRICT, WITHOUT ROWID;
  `);
  // Newer columns, also for a database that already exists.
  const has = (t, c) => db.prepare(`SELECT 1 FROM pragma_table_info('${t}') WHERE name = ?`).get(c);
  for (const [t, c, how] of COLUMNS) if (!has(t, c)) db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${how}`);
  db.exec(`
    CREATE TABLE IF NOT EXISTS guide(id TEXT PRIMARY KEY, kind TEXT NOT NULL, about TEXT NOT NULL, lang TEXT NOT NULL, name TEXT NOT NULL, body TEXT NOT NULL, more TEXT NOT NULL, author TEXT REFERENCES users(id) ON DELETE SET NULL, created INTEGER NOT NULL, changed INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'open', careful INTEGER NOT NULL DEFAULT 0, yes INTEGER NOT NULL DEFAULT 0, no INTEGER NOT NULL DEFAULT 0, hidden TEXT NOT NULL DEFAULT '', checked INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE INDEX IF NOT EXISTS guide_changed ON guide(changed, id);
    CREATE INDEX IF NOT EXISTS guide_open ON guide(state, lang, created);
    CREATE INDEX IF NOT EXISTS guide_author ON guide(author, created);
    CREATE TABLE IF NOT EXISTS guidevotes(line TEXT NOT NULL REFERENCES guide(id) ON DELETE CASCADE, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, ok INTEGER NOT NULL, PRIMARY KEY(line, user)) STRICT, WITHOUT ROWID;
    -- Messages between two friends. The server only holds a locked parcel, and lets go of it on the day the writer chose.
    CREATE TABLE IF NOT EXISTS mail(n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, a TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, b TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, sealed TEXT NOT NULL, days INTEGER NOT NULL, created INTEGER NOT NULL, ends INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS mail_a ON mail(a, n);
    CREATE INDEX IF NOT EXISTS mail_b ON mail(b, n);
    CREATE INDEX IF NOT EXISTS mail_ends ON mail(ends);
    -- Questions to the team. Only the person who asks and the team can read them.
    CREATE TABLE IF NOT EXISTS help(id TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, topic TEXT NOT NULL, ref TEXT NOT NULL, created INTEGER NOT NULL, changed INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0, turn TEXT NOT NULL DEFAULT 'team') STRICT;
    CREATE INDEX IF NOT EXISTS help_user ON help(user, changed);
    CREATE INDEX IF NOT EXISTS help_open ON help(done, turn, changed);
    CREATE TABLE IF NOT EXISTS helplines(n INTEGER PRIMARY KEY AUTOINCREMENT, ticket TEXT NOT NULL REFERENCES help(id) ON DELETE CASCADE, team INTEGER NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS helplines_ticket ON helplines(ticket, n);
    CREATE TABLE IF NOT EXISTS fkeys(user TEXT PRIMARY KEY, pub TEXT NOT NULL, priv TEXT NOT NULL, actor TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS followers(user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, actor TEXT NOT NULL, inbox TEXT NOT NULL, shared TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(user, actor)) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS likes(post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, actor TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(post, actor)) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS away(id TEXT PRIMARY KEY, uri TEXT UNIQUE NOT NULL, post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, actor TEXT NOT NULL, name TEXT NOT NULL, address TEXT NOT NULL, url TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL, ok INTEGER NOT NULL DEFAULT 0, hidden TEXT NOT NULL DEFAULT '', checked INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE INDEX IF NOT EXISTS away_post ON away(post, ok, created);
    CREATE INDEX IF NOT EXISTS away_actor ON away(actor, created);
    CREATE TABLE IF NOT EXISTS awaypeople(user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, actor TEXT NOT NULL, address TEXT NOT NULL, say TEXT NOT NULL, PRIMARY KEY(user, actor)) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS hosts(host TEXT PRIMARY KEY, why TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS outq(id TEXT PRIMARY KEY, user TEXT NOT NULL, inbox TEXT NOT NULL, body TEXT NOT NULL, tries INTEGER NOT NULL, due INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS outq_due ON outq(due);
  `);
  const known = new Map();
  const q = (sql) => { let s = known.get(sql); if (!s) known.set(sql, s = db.prepare(sql)); return s; };
  return {
    raw: db,
    get: (sql, ...a) => q(sql).get(...a),
    all: (sql, ...a) => q(sql).all(...a),
    run: (sql, ...a) => q(sql).run(...a),
    // Everything in fn happens, or nothing does.
    together(fn) { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } },
    close: () => db.close(),
  };
}
