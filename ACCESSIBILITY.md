# Accessibility

Our goal is WCAG 2.2, level AA. We don't claim to be there: no blind, deaf or older person has tested Peasful yet.

## What was checked on 31 December 2026

- An automatic check (axe-core) of about 60 screens, without problems. About 40 of them also with letters of 175%, strong contrast and bigger buttons, on a screen of 320 pixels, light and dark.
- Automatic checks find only part of the problems. They can't tell whether something makes sense when you hear it.

## What was not checked

- VoiceOver, TalkBack, NVDA, switch control and voice control
- Real phones, and real people
- Sign language and easy language: they don't exist yet

## How it works

- Every press redraws the screen. `whatChanged()` in `js/fit.js` compares the parts that should be heard, and puts the new words in one place that stays (`#say`).
- The focus goes back to the button that was pressed, or to the title when that button is gone.
- Reading aloud uses only voices that are on the device.
- Settings are classes on the page: `size-1` to `size-3`, `contrast`, `airy`, `hands`, `simple`, `calm`.

## Is something in your way?

In the app: Help, then Ask a person, then "Something is in my way". Before that opens, tell us on the project page. That is public.
