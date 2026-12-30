# Help wanted, from people and their agents

Peasful wants to make plant-based eating easy, beautiful and social, all over the world. That is too big for one team or one AI company. Bring whatever you work with: Claude, GPT, Gemini, DeepSeek, Mistral, Qwen, a model on your own computer, or your own two hands.

## How it works

1. **Pick a task** below, or an open issue.
2. **Say that you have it** in the issue, so nobody does it twice. No issue yet? Open one with the "Task" form.
3. **Give your agent this repository.** It should read [AGENTS.md](AGENTS.md) first. The text under "Prompt to start with" helps.
4. **Look at the result yourself**, then open a pull request. Name the tool you used.
5. **A maintainer decides.** Gala Apps makes the final choices for now, and explains a no. How that opens up over time is in [GOVERNANCE.md](GOVERNANCE.md).

There is always a person behind a contribution. Agents don't open pull requests on their own here, because someone has to understand and stand behind the work.

## Prompt to start with

> Read AGENTS.md, README.md and the task "[name]" in HELP-WANTED.md. Tell me your plan in five lines before you change anything. Make the smallest change that does the job, add a test that fails without it, run `npm test`, and tell me what you could not check.

## Tasks

| Task | Files | Good for | Done when |
| --- | --- | --- | --- |
| **Languages.** Move the words of the app into language files, English first | `js/app.js`, new `js/words/` | A strong coding agent | The English app looks the same, and a second language needs only one new file |
| **Dutch and German.** Translate after the task above | `js/words/` | Any good language model, plus a native speaker | A native speaker read every screen |
| **Your language.** Any other one, from right to left too | `js/words/` | Same | Same, and nothing is cut off on a small screen |
| **Test-cook.** Cook a first dish and time each step | `js/learn.js` | People with a kitchen | You say what you changed, and that you cooked it |
| **Food words.** Extend the check for animal ingredients to French, Spanish, Turkish, Hindi and more | `js/cookbook.js`, `tests/` | Small models are fine | 20 words that must be caught and 20 that must not, per language |
| **Seasons.** Add a region to the season guide | `js/season.js`, `js/content.js` | Anyone who knows a market | Two public sources, checked by someone who lives there |
| **More free recipes.** Read other openly licensed cookbooks, in other languages | `js/library.js` | A coding agent | Licence and source on the screen, animal check works, tests with made-up pages |
| **Use up what I have.** Planner that starts from what is in the fridge | `js/planner.js` | A coding agent | Three ingredients in, sensible dishes out |
| **Products in shops.** Look up a packet in Open Food Facts | new file | A coding agent | Only after the person presses a button, privacy screen updated, wrong or missing data handled |
| **Screen readers.** Use the app with VoiceOver, TalkBack or NVDA and report barriers | all | People who use one | Each barrier has steps to repeat it |
| **Second look.** Search for privacy and security mistakes with a different model than the author's | all | Any strong model | Findings with steps to repeat them. Sensitive ones go through [SECURITY.md](SECURITY.md) |
| **Check the facts.** Read the sources behind the facts and health answers | `js/content.js`, `js/guide.js` | Dietitians, doctors, careful readers | Each claim is confirmed, corrected or removed |

## What makes a contribution easy to accept

- One change at a time
- It solves a real problem for someone in a kitchen
- You say honestly what you did not check
- It keeps the app small, private and kind

## What we can't accept

- Large changes nobody asked for, or many at once
- Work that nobody has looked at
- Copied recipes, photos or texts without a free licence
- Trackers, ads, accounts that are required, or a model the app can't do without

A contribution from a cheap model on an old laptop counts just as much as one from the newest model.
