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

The newsletter is the only thing with an email address. It stands apart from accounts, and the list is locked with a key that is not on the server.

There is no email or phone number in an account. The account opens with a key of 28 letters and numbers, together with a code people choose themselves. Whoever loses one of them loses the account.

## Settings

| Name | What | Default |
| --- | --- | --- |
| `DATA` | The database file | `data/peasful.db` |
| `PORT`, `HOST` | Where it listens | `8090`, `127.0.0.1` |
| `TRUST_PROXY` | `1` if exactly one proxy, such as Caddy, sits in front. Otherwise all visitors look like one | off |
| `DOMAIN` | The name behind every address, such as `peasful.org`. Choose it before the first account, because people can't change it later | none |
| `FEDIVERSE` | `1` connects to Mastodon and other servers. Needs `DOMAIN`, and the server has to answer on `https://` at that name | off |
| `ROLE`, `MIRROR_URL`, `MIRROR_KEY` | A second server in another place that follows the first: see [HOSTING.md](../HOSTING.md) | one server |
| `SITE`, `LETTER_KEY`, `LETTER_SECRET`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | The newsletter. All of them, or it stays off | off |
| `CONTACT` | A mail address for Apple, Google and Mozilla when phone messages go wrong | none |
| `ORIGINS` | Other websites that may use the API, with commas. Then also add this server to the security line in `index.html` | none |

How to run it on bunny.net, with backups: [HOSTING.md](../HOSTING.md).

It needs https in front of it, because browsers only allow the locks and installing over https. `docker build -f server/Dockerfile .` makes a container.

## Looking after it

```
node server/main.mjs team <account number>      # may look at reports, answer ideas and start votes
node server/main.mjs not-team <account number>
node server/main.mjs backup backup.db           # safe while it runs
```

## The Fediverse

Off until you set `FEDIVERSE=1`. Then three people have to say yes before anything leaves: the team for the writer (`node server/main.mjs fediverse <number>`, or the button on their profile), the writer, and the writer again for each post.

- **What goes out:** public everyday posts, questions, recipes, challenges and events. A peaceful action is asked about once more.
- **What comes in:** followers, likes, and public answers to those posts. An answer waits until the writer says yes. Private messages are thrown away unread. We never collect other people's posts.
- **Deleting:** we ask other servers to delete too. We can't make them.
- **Blocking:** the team can block a server on the Reports page. A writer can block a person.
- **Safe requests:** the server only fetches `https` addresses outside its own network, follows no redirects, and stops after 256 KB.

Tested with [Fedify](https://fedify.dev/), an independent library: it reads our profiles and posts and accepts our signatures, and we accept theirs. Not yet tested with a real Mastodon server. Outgoing and incoming messages use the older HTTP signatures (draft-cavage), which Mastodon still accepts. The newer RFC 9421 is on the list.

## Moving, signatures and photos

- A public post is signed on the phone. Every reader's phone checks it. The code is in `js/signed.js`.
- **My account, Move** packs one file. On the new server, posts are only taken over if the same key signed them. They appear on the profile, not in the news.
- Photos for friends are deleted after 30 days (`photoDays` in `server/api.mjs`). Phones of friends keep a locked copy.

## The newsletter

1. `node server/main.mjs letter-keys` makes two keys. One goes on the server as `LETTER_KEY`. Keep the other in a password manager: whoever breaks into the server finds no addresses, and without it nobody can write to the list.
2. Fill in the settings above. The form on the website shows by itself. People are on the list only after pressing the button in our mail.
3. Write `letter.txt`, with a part per language: a line `[en] The subject`, then the text. Then `[nl]` and `[de]`.
4. `node server/main.mjs letter-list > list.txt` on the server, and `node tools/send-letter.mjs letter.txt list.txt` at home, with `LETTER_PRIVATE`, `LETTER_SECRET`, `SITE`, `SENDER` and the `MAIL_` settings. It shows an example and sends nothing. Add `--send` when it is right.

`SENDER` is the name and postal address under every letter. It was tested with a pretend mail server, not with a real one.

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

## The food guide of everyone

People send in a tip, a better text, a combination, an ingredient or a kitchen thing. A line goes in with three more yes than no, from accounts at least one day old. Nobody votes on their own line. Lines about allergies, health or safety are found by a word list or marked by the writer, and wait for someone from the team. The word list misses things, so reports matter: three reports hide a line until the team has looked. If a writer deletes their account, the text stays without a name.
