# The social side of Peasful

Peasful becomes a social platform for plant-based food and the activism around it. People follow each other, share recipes, and act together. The food brings people in. The activism gives it a direction.

## The heart: do it with someone

Peasful starts with two people who try something together. Everything else supports that.

In a trial with 1,213 people, only those encouraged to bring a friend or relative still ate clearly fewer animal products after three months ([summary](https://faunalytics.org/?p=86157)). So the first question in the app is who you will do it with.

- **Someone from your own life first.** A partner, colleague or neighbour. An app can't sit at the table with you.
- **A small promise.** One meal a day, dinners, whole days, or a goal of your own, for 3 to 30 days.
- **Seeing each other.** You see which days the other did. A missed day is just a missed day: no broken streak, no red, no ranking.
- **Asking for a hand** is one tap, and as normal as saying it went well.
- **Alone is fine too.** You can start by yourself and ask someone later.
- **A nice ending.** Cook for each other, invite someone new, or pick the next challenge.

**Finding a buddy when you have none** comes later. Open tables in public places are the first step. Matching strangers in the app needs profiles, reporting and moderators first.

The way the pieces fit:

| Moment | What helps |
| --- | --- |
| We want to try | Challenge with a buddy |
| What do we eat? | The cookbook, planner and shopping list |
| It's hard today | Ask for a hand, or swap a favourite dish |
| We did it | Open table, a shared recipe, a new challenge |
| We want more | The network, actions and the statement |

## Peasful: one name, two rooms

Peas and peaceful. It is a cookbook and a network, and you can use one without the other.

| | The Cookbook | The Pods |
| --- | --- | --- |
| What | An open collection of great recipes, by everyone | A network of people who cook, share and act together |
| For | Anyone who is hungry | Anyone who wants company |
| Account | Never needed | Only needed for a public profile, later |

Working line: **Peasful. Good food, by the people.**

## Easy to enter, easy to go deeper

The hardest part is being a home for people who live plant-based, and an open door for someone who never tried it. These choices keep both true:

1. **Food first.** The first screen asks what you'd like, not who you are. Nobody has to say whether they are vegan.
2. **You can stop at any depth.** Someone who only uses recipes is not a lesser member. The app never nags them to join the network.
3. **One rule for content, none for people.** Recipes contain no animal ingredients. The person who cooks them is welcome, whatever else they eat.
4. **Plain words.** No jargon and no insider jokes that need explaining.
5. **Little things to try**, in any order and without a deadline.
6. **The deeper parts are visible, not pushed.** Actions, the statement and debate have their own place.

| Depth | What people do | What they need |
| --- | --- | --- |
| Taste | Find, cook, plan, shop, swap a dish, rate for themselves | Nothing |
| Share | Send recipes, set a table, start a pod by link | A nickname |
| Connect, later | Public profile, following, posting, adding to the open cookbook, voting | An account |

Without an account, people can still suggest a recipe for the open cookbook. It then waits for a person to review it.

## How the plant-based rule works

- The app stops a recipe that lists an animal ingredient, in English, German or Dutch. One tap marks it as the plant version, or you change it.
- Received recipes with animal ingredients can't be kept, but you can turn them into a plant-based version.
- A word list misses things and sometimes gets it wrong. In the open cookbook, reports and reviewers come on top.
- The house rules for how we treat each other still apply to everyone.

## The promise

You own what you post. It lives on your phone and on the phones of people who follow you. We run no big database of people.

## Can phones fetch directly from each other?

Partly. A phone can't be a dependable web server:

- iPhones pause apps in the background, and low-level networking stops with them ([Apple forum](https://developer.apple.com/forums/thread/799259)). Your friend would only see your post if you both had the app open at the same moment.
- Two phones need a server in between to find each other, and often to pass the data along too.
- A direct connection shows your internet address to everyone who fetches from you.

Manyverse tried a network that lives fully on phones. One user reported that the first download could take an hour and a couple of gigabytes ([post](https://social.cleverlibre.org/@iLikeAltitude/105055576544537467)). That is a warning for our design.

## Where posts could live: phones plus small letterboxes

> Update: before building this ourselves, we look at joining an existing project. A single Peasful server with existing open source software is now the first choice for public recipes and profiles. See [FOUNDATIONS.md](FOUNDATIONS.md). The design below remains an option for private posts.

1. Your phone signs each post, so nobody can fake or change it.
2. It drops the post in one or more small letterboxes (relays).
3. Followers collect it when they open the app, and keep their own copy.
4. The letterbox deletes posts after a set time, for example 30 days. Your phone and your followers' phones keep them.
5. Anyone can run a letterbox. If ours stops, people move to another and keep their followers.

This is close to how [Nostr](https://github.com/nostr-protocol/nostr) works, an open protocol where people publish to several simple servers. A recipe app called Zap Cooking already uses it. Building on Nostr saves us from inventing the hard parts. We would run our own letterbox with our own rules, and hide everything about crypto and keys from users.

## Public and private

| | Public post | For approved followers |
| --- | --- | --- |
| Who can read it | Anyone | People whose request you accepted |
| What the letterbox sees | The post | Locked data, plus who sends and collects |
| Good for | Recipes, campaigns, events | Personal stories, plans with friends |
| Build order | First | Second, after a security review |

Be honest with people: once a follower has a copy, deleting becomes a request. Our app honours it, but nobody can force every copy to disappear.

## Following 500 people, on your phone

These are estimates to design with, not measurements.

| What is kept | Sum | Size |
| --- | --- | --- |
| Recipes, 40 per person | 500 × 40 × 2 KB | 40 MB |
| Short posts, 200 per person | 500 × 200 × 0.5 KB | 50 MB |
| Small previews of the newest 2,000 photos | 2,000 × 15 KB | 30 MB |
| **Total** | | **About 120 MB** |

- Fetch only what is new since last time.
- Load large photos only when someone opens a post. Photos need somewhere to live, which is the most expensive part.
- Remove the oldest posts first when space runs low. Never remove what someone saved.
- Phones may clear the storage of websites that aren't installed. Ask people to install the app, and offer backups.

## Simple, like Instagram

- **Home:** posts from people you follow, newest first, with an end. No endless feed, no hidden algorithm.
- **Discover:** a separate page with suggestions. See below.
- **Post:** a photo, a recipe, or an action, with a few words.
- **"I made this":** the heart of the app. You cook someone's recipe and answer with your photo. It says more than a like, and tells us which recipes work.
- **Profile:** your recipes, your posts, your actions. No follower count on display.
- **Following and requests:** follow public profiles, or ask to follow private ones.
- **Topics instead of groups at first:** follow #budget, #baking or #berlin. Real groups can come later, once people look after them.

## Suggestions without tricks

Your home feed stays in order of time, and only shows people and topics you follow. Suggestions live on their own page, so you always know which is which.

**What Discover shows**

| Row | Based on |
| --- | --- |
| In season near you | The region you chose |
| Because you liked this | What you would cook again |
| Loved right now | Dishes many people would cook again |
| Low cost this week | Season and price data |
| New voices | Good recipes from people with few followers |
| Something different | A dish unlike your usual, on purpose |

**Rules**

- Every suggestion says why you see it.
- Your phone does the choosing. It downloads a public list of recipes and sorts it itself, so nobody else learns your taste.
- You can say "less of this", clear what it learned, or turn suggestions off.
- We never sort by what keeps people scrolling, and nobody can pay to be shown.
- We don't rank dishes as "healthiest". That depends on the person and the rest of the day. We do say what is in a dish, such as beans or whole grains.

**Notifications** are off until you turn them on, per kind: someone made your recipe, a new recipe from someone you follow closely, an action near you, or one weekly summary. Never "we miss you".

Season, "because you liked this" and low cost already work in the app, for Peasful's own recipes.

## Activism

- **Action posts** have a goal, a date, a place and one clear step: write, sign, cook, show up.
- **Results** are posted back, including when something fails.
- **Peaceful and legal only.** No threats, no private addresses, no targeting of individual people such as farmers or shop staff.
- **Safe to take part.** Views on politics and ethics are sensitive. Joining an action is private unless you choose to show it.
- **Room for beginners.** Someone who only came for the pasta is welcome, and can turn action posts off.

## What we remain responsible for

Even a letterbox stores other people's posts for a while, so we can't avoid all responsibility. European rules ask every hosting service for a contact point and a way to report illegal content, and a response to those reports ([overview](https://www.taylorwessing.com/de/interface/2022/the-eus-digital-services-act/digital-services-act---an-overview)). A lawyer should confirm what applies to us.

Before the first public post we need:

- [ ] Blocking, muting and reporting
- [ ] At least two people who read reports, and house rules
- [ ] A minimum age
- [ ] Limits against spam and fake accounts
- [ ] A check for health claims, such as "this cures illness"
- [ ] Removal of location data from photos

## Hundreds of recipes

| Source | What to expect | Check needed |
| --- | --- | --- |
| Written for Peasful | 12 now, growing to 100 | Test-cooking |
| Openly licensed collections, such as the Wikibooks Cookbook | Many, uneven quality | Licence credit, vegan check, test-cooking |
| Food writers who say yes | Fewer, very good | Written permission |
| The community | Hundreds over time | "I made this" and reports |

Labels show the difference: **tested in our kitchen**, **made by 5 people**, or **new**. Quantity is easy, trust is not.

## Steps

1. **Done:** make your own recipes and send them to friends as a link. No server.
2. **Next:** photos with your recipes, kept small and stripped of location.
3. **Then:** profiles and following, on one test server with 20 people. Preferably with existing software.
4. **After that:** "I made this", topics and action posts.
5. **Later:** private profiles with follow requests, and groups.

Stop after step 3 and look: do people come back for each other's food? If not, change it before building more.
