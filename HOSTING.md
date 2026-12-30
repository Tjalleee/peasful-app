# Hosting on bunny.net

bunny.net is a European company (Slovenia). We need its **Magic Containers**: they run the server, the app and the database from one address. Edge scripts and plain storage can't do that on their own.

**Not online yet.** The list in [server/README.md](server/README.md) under "Before opening" comes first. A closed test with a few people you know can start earlier.

## Step by step

1. **Make the container.** GitHub, Actions, "Server image", Run workflow. It runs all tests first and puts the image in the GitHub container registry. Make that package public once, under Packages.
2. **bunny.net:** Magic Containers, Add App.
3. **One region, one copy.** Choose a single region in the EU, and set both the smallest and the largest number of copies to 1. This matters most: every extra copy gets its own empty database.
4. **Container:** registry GitHub, image `tjalleee/peasful-app`, the tag from step 1.
5. **Volume:** 5 GB on `/data`. Without it, everything is gone after a restart.
6. **Endpoint:** CDN, container port `8090`. Turn caching off for `/api/*`.
7. **Settings:** `TRUST_PROXY=1`, plus the backup settings below.
8. **Check the visitors.** Open `/api/where` on your phone without wifi and on your computer. You must see two different addresses, your own ones. If not, set `IP_HEADER` to the header in which bunny.net sends the visitor's address. Otherwise one person can block everyone.
9. Make an account in the app, copy the account number from My account, and put it in `TEAM`. Restart.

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
