# Build on what exists?

Looked at on 30 December 2026. This is desk research from public pages. We have not installed or reviewed the code of these projects yet.

**Short answer:** keep our own app for the experience, and look for an existing open source server for the social part. Talk to Cookifed first. Don't start from Mastodon or Pixelfed.

## What is out there

| Project | What it does | Licence | Fit for Peasful |
| --- | --- | --- | --- |
| [Cookifed](https://cookifed.dev/) | Social recipes: public or friends only, following, planning, trends. Version 0.2 | AGPL | **Best match.** Young, with a small volunteer team |
| [Bonfire](https://docs.bonfirenetworks.org/readme.html) | Building blocks for communities that govern themselves | AGPL | Good for groups and decisions. More to learn and run |
| [Mobilizon](https://mobilizon.org/about/) | Events and groups, run by a French non-profit | AGPL | Useful for public open tables |
| [Pixelfed](https://en.wikipedia.org/wiki/Pixelfed) | Photo sharing, like Instagram | AGPL | Photos first, recipes would be bolted on |
| [Mastodon](https://en.wikipedia.org/wiki/Mastodon_(social_network)) | Short posts, like Twitter | AGPL | Good to connect with, not to build on |
| [PeerTube](https://joinpeertube.org/) | Video without ads or tracking | AGPL | For our own videos |
| AT Protocol, behind Bluesky | Accounts people can take along. [Recipe apps exist](https://tangled.org/roost.moe/recipes.blue) | Open | Interesting later. Most people there use one company's servers |
| [Fedify](https://fedify.org/) | A toolkit for building your own connected server | MIT | Plan B, if joining others doesn't work |

## Why Cookifed comes first

It already does much of what [SOCIAL.md](SOCIAL.md) and [COOKBOOK.md](COOKBOOK.md) describe: public recipes, following, planning, trying and noting changes. It shares our values: no ads, open source and a wish to let the community govern it. It has a [documented interface](https://github.com/juherr/awesome-gram) that other apps can use.

What Peasful adds: the plant-based rule, the welcome for newcomers, swaps, seasons, shopping lists, use without an account, open tables and actions.

**Possible shape:** Peasful runs its own server with Cookifed's software and its own rules. Our app stays the front door and talks to it.

**What to find out first**

- [ ] Do they like the idea, and would they accept our changes?
- [ ] Can people read recipes without an account?
- [ ] Does the interface cover what we need?
- [ ] Which licence do recipes have there?
- [ ] How do reporting and moderation work?
- [ ] They describe Cookifed as free of AI, and most of Peasful's code was written with AI. We say so in the first message.
- [ ] What happens if the small team stops?

## Decentralised, but not complicated

People should never have to choose a server or learn a new word. So:

1. **One Peasful**, one address, one set of rules. That is all most people ever see.
2. **Connected, by choice.** Someone on Mastodon can follow a cook on Peasful, if that cook wants it. Built with ActivityPub, not online yet. The team can block a server.
3. **Always free to leave.** You can take your recipes and followers list with you.

This replaces the earlier idea of many small letterboxes as the starting point. That design stays on the shelf for private posts.

## What if someone copies everything?

With open source, anyone may take the code and go their own way. That is a real risk, and we can't forbid it. Copying the code is easy. Copying the people, the trust and the name is not. Mastodon's code was used for Gab and Truth Social. Neither replaced Mastodon.

**Would fair source prevent it?** Only in part:

| | Open source, AGPL | Fair source, such as FSL |
| --- | --- | --- |
| Someone starts a competing copy | Allowed, if they share their changes | Not allowed for two years |
| After two years | Changes must still be shared | [Each version becomes MIT or Apache](https://fsl.software/), so anyone can close it |
| Build on Cookifed, Pixelfed or Mastodon code | Yes | No, their licence requires AGPL |
| Funds and hosts for open source | Yes | Often not |
| Fits "of the people" | Yes | One party keeps special rights |

For Peasful, fair source protects less in the long run and shuts the door on the best partners. So we stay with the AGPL, and protect ourselves in other ways:

- **The name.** The licence covers the code, not the name Peasful or its logo. A copy needs its own name. Registering the trademark makes that stronger.
- **One good home.** People who can really help decide have little reason to leave.
- **Quick answers** to suggestions, so nobody has to copy the app to fix something.
- **The cookbook stays open**, so if someone does leave, the recipes remain useful for everyone.

This is the same licence as Mastodon and Pixelfed. Versions published under the AGPL stay under it.
