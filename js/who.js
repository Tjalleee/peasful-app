// Who can see it. Every screen has one answer, shown right under its title, in the same words everywhere.
// me: only you. link: who you send it to. two: you and one friend. friends. team: you and the team. known: you, and our server knows it too. all: everyone. out: a search goes to another service. '': nothing of you on this screen.
export const LEVELS = {
  me: ['Only you', 'It stays on this phone. With an account it is also in your locked copy, which we can\'t read.', 0],
  link: ['Only who you send it to', 'Nothing leaves this phone until you send it. Whoever has your message or link can read what is in it.', 0],
  two: ['Only you and this friend', 'Locked on your phone. We can\'t read it. Our server does see who writes to whom, and when.', 0],
  friends: ['Only your friends', 'Locked on your phone. We can\'t read it. Our server does see who is friends with whom, and when something was shared.', 0],
  team: ['Only you and the team', 'People from the team can read this. It is not locked, because they have to be able to answer.', 1],
  known: ['You, and our server', 'Others don\'t see it. Whoever runs the server could look it up.', 1],
  all: ['Everyone', 'This is public. Anyone can read and copy it, also without an account.', 2],
  out: ['You, and one other service', 'What you search here goes to that service. The screen says which one. We don\'t see it.', 1],
};
const list = (s) => s.trim().split(/\s+/);
export const SCREENS = Object.fromEntries(Object.entries({
  me: list('welcome tonight challenges today cook lists back recipe cookbook steps new-dish dish plan pantry swap feel saving fun first food tool sauce home basket freezer week stock label garden grow cooked books at-my-table paste cook-world kept front riddle practice checks quiet world-dish times measure mute fit change one-plan changed'),
  link: list('gallery buddy together tables new-table table letter statement decide host choose got-list build'),
  out: list('eat-out free free-recipe'),
  known: list('account news notify my-people move letters'),
  team: list('help-ask team team-help'),
  all: list('post community write join person profile add-line lines fediverse'),
  '': list('loved guide answer host_country rewards compost economy canteen learn install support friends privacy rules food-guide tools foods ripe keep abroad sauces rescue meals world instead say find taste colours sums ready who-sees help open-book privacy-statement for-everyone our-way wild wild-plant wild-dish safety health sources learned small-jobs'),
}).flatMap(([k, l]) => l.map((x) => [x, k])));
const ICON = ['<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'];
// A closed lock, an open eye or a globe, always with words: a sign alone is never clear enough.
export const label = (level) => { const x = LEVELS[level]; return x ? `<details class="who w${x[2]}"><summary><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[x[2]]}</svg><span>Who can see this?</span> <b>${x[0]}</b></summary><p class="small">${x[1]}</p><a class="back" href="#who-sees">See it for everything</a></details>` : ''; };
// The whole list, for the screen that explains it.
export const TABLE = [
  ['Check-ins, how you feel, plans, week, kitchen, garden, notes', 'me'], ['Shopping list and saved dishes', 'me'], ['Your own recipes, until you share them', 'me'], ['A challenge, an update or a table that you send', 'link'], ['Private messages', 'two'], ['Friends posts, with their photos', 'friends'], ['Questions to the team, and an appeal', 'team'], ['Who your friends are, your votes and your reports', 'known'], ['Questions, recipes, events, ideas and polls in the community', 'all'], ['Your name, username, profile and Ripe', 'all'], ['Tips and corrections in the food guide', 'all'], ['A search for places or in the free library', 'out'],
];
