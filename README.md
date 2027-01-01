# Peasful

A free, private and friendly app for eating more plants together, growing into an open, social cookbook for plant-based food and activism. "Peasful" is a working title.

It is an installable web app. It has no account, no server, no trackers and no dependencies, and it works offline.


Accounts, syncing between devices, a forum and votes are built as an optional server in [server/](server/README.md). It is not online yet. Everything we want to do is in [LIST.md](LIST.md).

## What works now

- **Do it with someone:** the heart of the app. Pick a goal and a few days, ask someone you know, and see each other's progress. Works by message, without an account
- **Welcome:** start together or with the food. No questions about your diet
- **Today:** a one-tap check-in without streaks or judgment, plus sourced facts
- **The kitchen:** a week plan, food with dates, a label reader, a vegetable garden, small sums, notes, collections and a diary. The sums are in `js/kitchen.js`, the screens in `js/kitchen-view.js`, the facts in `js/kitchen-data.js`. What we learned from other apps is in [FEATURES.md](FEATURES.md)
- **Help while you cook and shop:** a shopping list per shelf, meals from what you have, a meal builder, cooking times with a timer, cups to grams, and one search over everything. The sums are in `js/facts.js`, the screens in `js/helper.js`, the facts in `js/facts-data.js`, `js/links-data.js` and `js/meals-data.js`
- **Kitchen helpers:** shopping list, pantry with dates, week plan, label reader, timers, and the names of ingredients in many languages. Tips come from people, not from us
- **Cook:** 576 vegan recipes that people wrote and gave to everyone, inside the app and offline: 399 in French, 154 in English and 23 in German. Each one shows its maker, licence and page. Search works in your own language. 25 top rated ones on other sites, as a link
- **Start from scratch:** five first dishes for people who never cooked, one step at a time, with kitchen words explained and a way to ask someone
- **The free recipe library:** opens more than 200 vegan recipes from the Wikibooks Cookbook inside the app, and leaves out the ones that mention animal ingredients
- **On every device:** Android, iPhone, iPad, Mac, Windows and Linux, see [PLATFORMS.md](PLATFORMS.md)
- **Planner:** choose days, people, wishes and things to leave out, and get meals and one shopping list
- **My cookbook:** write your own recipes and send them to friends as a link, and no animal ingredients. Amounts scale, you can make your own version of any recipe, and add your own tags
- **Make my dish vegan:** 12 favourite dishes, swapped by what people love about them
- **Eat out for less:** vegan options and community kitchens near an area, from OpenStreetMap
- **Together:** pods with a shared goal, without a server. Friends send each other updates
- **Open tables:** invite people to eat with you at home or in a community kitchen. You approve every guest
- **Help guide:** short answers about protein, B12, bloating, swaps and life at the table. The search runs on the phone
- **Rewards:** filled days open something to do next, such as a letter for farmed animals. Nothing is really locked
- **Composting, food waste and local food:** challenges beyond the plate, also as a tip for others
- **Change:** a letter in your own words, in English, German or Dutch
- **How you feel:** private notes, vitamin B12 and clear signs for seeing a doctor
- **Help decide:** vote for everything you would like us to build next
- **Support:** what gifts pay for, ready for a donation link
- **Your data:** password-locked backups, and delete everything

## Run it

You need Node 20 or newer.

    npm start    # then open http://localhost:8080
    npm test
    npm run check-links    # needs internet

There is nothing to install or build. To put it online, serve this folder over HTTPS.

## Where things are

| Path | What it is |
| --- | --- |
| `js/app.js` | Screens and actions |
| `js/content.js` | Facts, things to try and ideas to vote for |
| `js/fun.js` | Twenty challenges to do with someone. New ones come from people |
| `js/swap.js` | Make my dish vegan: from a dish you love to a recipe in the app |
| `js/season.js`, `js/season-data.js` | What is in season (European Commission) and how long food keeps (USDA FoodKeeper) |
| `js/recipes.js`, `js/recipes-*.js` | The recipes, with maker, licence, page and votes |
| `js/planner.js` | Meal planner and shopping list |
| `js/store.js` | What is saved on the phone |
| `js/pod.js` | Pods and update messages |
| `js/cookbook.js` | People's own recipes and how they are shared |
| `js/backup.js` | Locked backup files |
| `js/config.js` | Maker, source link, donation link and server |
| `js/net.js` | The optional account, locks and syncing |
| `js/merge.js` | Puts the changes of two devices together |
| `js/community.js` | Account, forum, votes and Ripe screens |
| `js/words.js`, `js/languages.js` | Turns the screen into Dutch or German |
| `js/text-app.js`, `js/text-people.js` | All lines in English, Dutch and German |
| `js/plus.js`, `js/plus-data.js`, `js/checks-data.js` | Choosing together, what you kept, your first screen, riddle, practice, checklists |
| `js/social.js`, `js/social-data.js` | Private messages, help, privacy statement, the open book |
| `js/fit.js` | Accessibility settings, reading aloud, what a screen reader hears |
| `js/plans.js`, `js/plans-data.js` | The Change screen: plans, research and what changed |
| `js/wild.js`, `js/wild-data.js` | Wild food, and the page about allergies and safety |
| `js/health.js` | Health and protein; the answers are in `js/guide.js` |
| `js/sources.js` | Where everything comes from |
| `js/loved.js`, `js/loved-data.js` | The search for all recipes, and top rated ones on other sites as a link |
| `js/learned.js` | What we learned from other groups, and small jobs |
| `js/who.js` | Who can see what, for every screen |
| `js/text-es.js`, `js/text-fr.js` | The same lines in Spanish and French, loaded only when chosen |
| `server/` | The optional server |
| `sw.js` | Offline use. Change `VERSION` with every release |
| `js/table.js` | Open tables, requests and seats |
| `js/library.js` | Reads free recipes from Wikibooks as plain text |
| `js/links.js` | Other websites, checked weekly |
| `js/install.js` | How to install the app on each device |
| `js/gallery.js` | A gallery page of someone's own recipes |
| `js/picture.js` | Makes photos small and clean, and pictures to share |
| `js/friends.js` | Organisations that promised to help |
| `js/text-new.js` | The newest lines in three languages |
| `site/` | The website, one page |
| `brand/` | Icons, see [BRAND.md](BRAND.md) |
| `js/guide.js` | The help guide and its search |
| `js/rewards.js` | What filled days open, and composting |
| `js/invite.js` | Challenge tips and calendar files |
| `js/scale.js` | Scales amounts that people typed |
| `COOKBOOK.md` | Design of the open cookbook |
| `TABLES.md` | Design of open tables, safety and video |
| `VEGGIECOIN.md` | Draft plan for coins you can buy and give away |
| `POINTS.md` | Proposal for points, the Potluck and passing on the project |
| `GOVERNANCE.md` | How users decide together |
| `FOUNDATIONS.md` | Which existing projects to build on, and why |
| `SOCIAL.md` | Design of the social platform |
| `LAUNCH.md` | The way to the App Store, week by week |
| `COUNTRIES.md` | Where the app can go, taxes, and country hosts |
| `PLAN.md` | What is done, what is next and who does it |

## Join in

**We are looking for help, from people and from AI agents of any brand.** Pick something from [HELP-WANTED.md](HELP-WANTED.md).

Peasful was started by Gala Apps and is meant to belong to everyone who uses it. Read [CONTRIBUTING.md](CONTRIBUTING.md) to help, [GOVERNANCE.md](GOVERNANCE.md) for how we decide, and [AI.md](AI.md) for how we use AI tools.

The code is open source under the AGPL 3.0 or later. Our own texts are under CC BY-SA 4.0. Each recipe has its own free licence, shown under it. Details are in [LICENSING.md](LICENSING.md).

## Good to know

- We have not cooked the recipes ourselves. No dietitian has reviewed the health texts.
- The free recipes are written by volunteers and not checked by us. The filters for animal ingredients and allergens are word lists, so they can miss something.
- The Eat out search has only been tested with sample data, not the live map service.
