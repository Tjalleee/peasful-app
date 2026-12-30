# Building with AI, without depending on one

Most of the first version was written with Claude, by Anthropic. Peasful must be able to continue without it, or without any AI at all.

## What keeps us independent

1. **Everything is in this repository**: plans, reasons, rules and tests. Nothing important lives only in a chat.
2. **One set of instructions.** [AGENTS.md](AGENTS.md) is an open format that many tools read, such as Codex, Cursor, Copilot, Gemini CLI, Aider and Claude Code.
3. **Simple technology.** No framework and no build step, so people and small models can both follow it.
4. **Tests decide, not the brand.** Any tool's work passes the same tests and the same human review.
5. **The app itself needs no AI.** If we add an AI feature, it is optional, clearly labelled, replaceable, and never the only way to do something.

## Who does what

| Work | Good fit | Always checked by |
| --- | --- | --- |
| Larger features | A strong coding tool | A maintainer |
| Small fixes and tests | A cheaper or open model, also on your own computer | A maintainer |
| A second look at a change | A different model than the one that wrote it | A maintainer |
| First translations | Any good language model | A native speaker |
| Recipe ideas | Any model | Someone who cooks it |
| Health texts | People first. AI can find sources | A dietitian |
| Privacy and security | AI can look for mistakes | An outside expert |

## Trying a new tool

Give it the same three tasks from PLAN.md that another tool already did: one fix, one feature, one translation. Compare the test results, how much a person had to correct, the time and the cost. Write the outcome here.

| Date | Tool | Task | Corrections needed | Cost |
| --- | --- | --- | --- | --- |
| No comparisons yet | | | | |

## Money and safety

- Donated AI budget has a monthly limit, and we publish what it was spent on.
- Volunteers can use their own tools. Nobody has to pay to take part.
- AI tools get no passwords, no user data and no right to merge or release.
- Automatic AI runs on outside pull requests stay off, because hidden instructions in them could misuse our budget or access.
- We say when AI helped.
