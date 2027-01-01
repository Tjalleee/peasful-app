# Hosting on bunny.net

bunny.net is a European company (Slovenia). We need its **Magic Containers**: they run the server, the app and the database from one address. Edge scripts and plain storage can't do that on their own.

**Not online yet.** The list in [server/README.md](server/README.md) under "Before opening" comes first. A closed test with a few people you know can start earlier.

## Step by step

1. **Make the container.** GitHub, Actions, "Server image", Run workflow. It runs all tests first and puts the image in the GitHub container registry. Make that package public once, under Packages.
2. **bunny.net:** Magic Containers, Add App.
3. **One region, one copy per app.** Choose a single region in the EU, and set both the smallest and the largest number of copies to 1. This matters most: every extra copy gets its own empty database. For a second place, make a second app: see below.
4. **Container:** registry GitHub, image `tjalleee/peasful-app`, the version as tag, such as `0.44.0`.
5. **Volume:** 5 GB on `/data`. Without it, everything is gone after a restart.
6. **Endpoint:** CDN, container port `8090`. Turn caching off for `/api/*`, `/u/*`, `/p/*`, `/actor`, `/nodeinfo/*` and `/.well-known/*`. The same address gives people a page and other servers data, so a cache would mix them up.
7. **Settings:** `TRUST_PROXY=1`, `DOMAIN=peasful.org`, plus the backup settings below.
8. **Check the visitors.** Open `/api/where` on your phone without wifi and on your computer. You must see two different addresses, your own ones. If not, set `IP_HEADER` to the header in which bunny.net sends the visitor's address. Otherwise one person can block everyone.
9. Make an account in the app, copy the account number from My account, and put it in `TEAM`. Restart.

## Two places, so one can fall over

Run the same container twice, as two apps in two EU regions. The first does the work. After every change it sends the change on, signed, and the second keeps a full copy.

| | First app | Second app |
| --- | --- | --- |
| Region | for example Frankfurt | another city |
| `ROLE` | leave empty | `second` |
| `MIRROR_KEY` | a long secret, 24 characters or more | the same one |
| `MIRROR_URL` | the address of the second app | leave empty |

Then put both behind one web address, with a check on `/api/status`: bunny.net sends people to the second when the first doesn't answer.

**What happens when the first one falls over**

- The app keeps working on the phone, as always.
- People can still read the community, and their locked copy is safe. They can't post until the first is back.
- Gone for longer? Then a person decides. Turn the first one off for good, remove `ROLE` from the second and restart it. Now it does the work.

A machine doesn't make that last step, on purpose. If the line between the two breaks while both are fine, both would start taking posts, and people would lose things. A few seconds of changes can be lost if the first disappears completely.

`/api/status` on the first shows `mirror`, with `behind: true` when the second is not keeping up.

Tested on one computer with two servers, not yet on bunny.net. Try it once before opening: stop the first and see what people get.

## Nightly backup

Make a storage zone in the EU, then set:

| Name | Value |
| --- | --- |
| `BACKUP_URL` | `https://storage.bunnycdn.com/name-of-the-zone` |
| `BACKUP_KEY` | The password of that zone |
| `BACKUP_PASSWORD` | A long password of your own. Keep it outside bunny.net. Without it nobody can open a backup |

Backups are locked and replaced after a month. To open one: `BACKUP_PASSWORD=... node server/main.mjs open-backup peasful-05.backup restored.db`

## What it costs

bunny.net [asks](https://bunny.net/magic-containers/) $0.02 per processor core per hour of real use, $0.005 per GB of memory per hour, and $0.10 per GB of volume per month. A small server that is mostly waiting should stay at a few dollars a month. That is an estimate. Look at the first real bill, and set a spending limit.
