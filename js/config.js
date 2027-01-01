// Details of this copy of the app. If you run your own version, change these.
export const MAKER = 'Gala Apps';
export const SOURCE_URL = 'https://github.com/Tjalleee/peasful-app';
// Leave empty until a payment page exists. Until then the app never asks for money.
export const DONATE_URL = '';
// Who receives a gift. The button says it. Change this when the foundation exists.
export const RECEIVER = 'Gala Apps';
// 'web', 'fdroid', 'play' or 'ios'. In Apple's store the app shows no gift button, because Apple refuses those for makers that are not an approved charity.
export const PLATFORM = 'web';
// The one-time amount in the friendly question after 30 days.
export const AMOUNT = '€5';
// Where accounts, syncing and the community live. Empty means off, and the app works fully without it.
// When server/main.mjs serves the app, it fills this in by itself.
export const SERVER = '';
// Where people can write to us. Leave it empty until someone reads it every day: an address that nobody answers is worse than none.
export const SUPPORT_EMAIL = '';
// Every euro that comes in or goes out, from the bank: { on: '2027-01-31', eur: -12.5, what: 'Web address, one year' }. Never an estimate, never a name.
export const LEDGER = [];
// The same as in package.json.
export const APP = '0.44.0';
