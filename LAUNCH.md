# To the App Store in January 2027

Goal: send version 1.0 to Apple on **Friday 29 January 2027**. The web version is online for everyone much earlier. Apple decides when, and whether, it goes live.

## What is in 1.0

The list of all work is in [LIST.md](LIST.md). Everything that works safely without a server:

- Challenges with a friend, also for composting, food waste and local food, with tips and invitations
- Cooking from scratch, step by step, and asking someone for help
- Our own recipes, the free recipe library, a planner and a shopping list
- The help guide, once a dietitian has approved the health answers
- Rewards, letters, open tables with a calendar file, and sourced facts
- English, Dutch and German

## What comes after 1.0

The server for accounts, syncing, the forum and votes is built and tested, see [server/README.md](server/README.md). It is not online. It needs an outside security check, a host, legal advice and people who read reports every day. Apple also asks for reporting, blocking and moderation when people post things. Rushing this would not be safe.

- Profiles, following and a feed
- The open cookbook where everyone can publish, and photos of food
- Progress that updates by itself, and finding a buddy you don't know yet
- Questions and answers between users, and public feedback totals
- Public events per area, and public votes on new challenges

## Week by week

| Week | AI | Founder | Ready when |
| --- | --- | --- | --- |
| 30 Dec to 3 Jan | Done: screens in Dutch and German, and the server. Next: recipes in Dutch and German, reminders as a design | Turn on GitHub Pages. Start a 7-day challenge with one person. Check the store accounts | The app is online, and two people use it |
| 4 to 10 Jan | iPhone and iPad app around the web app, with reminders and sharing. Fix what the first test shows | Cook the five first dishes. Ask a dietitian to read the health texts. Choose the final name | The app starts on a real iPhone |
| 11 to 17 Jan | Privacy policy, support page, store texts and screenshots. Accessibility check with VoiceOver scripts | Invite 10 to 20 testers through TestFlight, also people who use a screen reader or large text | Testers have it |
| 18 to 24 Jan | Fix what testers find. Nothing new goes in | Read the feedback. Have the legal notice checked | No known serious problems |
| 25 to 29 Jan | Final checks and the package | Press Submit | Sent on 29 January |

## What only the founder can do

- **Store accounts.** Gala Apps already publishes another app, so new accounts are probably not needed. Check that the Apple membership is paid for 2027 and that the trader details for the EU Digital Services Act are approved. Those details are shown in the store.
- **A web address and an email address** for support and privacy.
- **Google Play, if we want it too:** look in Play Console whether this account must still test each new app with 12 people for 14 days. If so, start by 11 January.
- **Countries:** use the list in [COUNTRIES.md](COUNTRIES.md).

## What Apple may refuse

| Risk | What we do |
| --- | --- |
| "This is only a website" (guideline 4.2) | It works offline, with reminders, sharing and calendar. The recipes are part of the app |
| The question for €5 | Apple lets most apps collect gifts only outside the app. In the iPhone version we leave the question out at first |
| Rewards | They are free and never sold, so Apple's payment rules should not apply |
| Veggie coins | Not in 1.0. Later as an ordinary in-app purchase, not as crypto |
| Health claims | Sources on the screen, no medical advice, a dietitian's check |
| The name | Check trademarks and existing app names before we submit |

## Quality we don't bargain on

- **For everyone.** WCAG 2.2 level AA is the goal. On 30 December, an automatic check (axe-core) of more than 30 screens found no problems, also with text at 200%. Such a check finds only part of the barriers, so people with different disabilities must test it too.
- **Safe.** No account needed, no tracking, everything from outside is treated as untrusted, tests run on every change.
- **Fast.** The first visit loads about 250 KB, and after that it opens offline.
- **Honest.** Recipes that were not cooked by a person say so.

If something isn't ready on 24 January, we send less or we send later.
