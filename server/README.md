# The Peasful server

Optional. Without it, Peasful works as it always did: everything stays on the phone. With it, people can make an account, keep their devices in step, see a buddy's progress by itself, and use the community.

**Nothing is online yet.** Before it opens to the public it needs everything under "Before opening".

## Try it on your own computer

Needs Node 22.13 or newer. No packages to install.

```
npm run server
```

Open http://localhost:8090. The app and the server share one address, and accounts switch on by themselves.

## What it stores

| What | Can the server read it? |
| --- | --- |
| A fingerprint of the sign-in token | It can check it, not use it to sign in elsewhere |
| The synced copy of someone's app | No. It is locked on the phone (AES-GCM), and the key never leaves it |
| Shared progress of a pod | No. The key comes from the secret in the invitation |
| Public name, posts, answers | Yes, they are public |
| Photos, dinners and who is coming | Yes. Photos are public, guests are shown to the host and the other guests |
| Votes, reports | Yes, by account number. Others only see totals |
| Internet addresses | Only counted for a day in scrambled form, in memory. Never written down |

There is no email or phone number. The account opens with a key of 28 letters and numbers, together with a code people choose themselves. Whoever loses one of them loses the account.

## Settings

| Name | What | Default |
| --- | --- | --- |
| `DATA` | The database file | `data/peasful.db` |
| `PORT`, `HOST` | Where it listens | `8090`, `127.0.0.1` |
| `TRUST_PROXY` | `1` if exactly one proxy, such as Caddy, sits in front. Otherwise all visitors look like one | off |
| `ORIGINS` | Other websites that may use the API, with commas. Then also add this server to the security line in `index.html` | none |

How to run it on bunny.net, with backups: [HOSTING.md](../HOSTING.md).

It needs https in front of it, because browsers only allow the locks and installing over https. `docker build -f server/Dockerfile .` makes a container.

## Looking after it

```
node server/main.mjs team <account number>      # may look at reports, answer ideas and start votes
node server/main.mjs not-team <account number>
node server/main.mjs backup backup.db           # safe while it runs
```

People find their account number under My account. Keep backups for 30 days at most, because the privacy page promises that.

## How much can it take?

Measured with `node tools/load-test.mjs` on the machine where it was built, with 50,000 people, 100,000 posts and 200,000 answers. A small rented server will be slower, and a real network adds time.

| Action | Per second |
| --- | --- |
| Read the newest posts | about 850 |
| Read the top ideas | about 1,100 |
| Open a post | about 2,000 to 3,000 |
| Save or get a locked copy of 20 KB | about 1,600 |
| Search for a word | about 20. This is the first thing to improve |

One database on one server is enough to start. If that gets too small, the next step is a separate search index, and then a database such as PostgreSQL.

## Before opening

- [ ] A security check by someone who did not build this
- [ ] Two people who read reports every day, and an address for legal requests
- [ ] A privacy statement, checked by a lawyer, and an agreement with the hosting company
- [ ] House rules and the minimum age of 16, checked by a lawyer
- [ ] Automatic backups, and one test that a backup really opens
- [ ] A decision about people with several accounts. Until then, votes are advice
