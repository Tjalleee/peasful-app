// Every filled pea is a day someone did what they planned, on their own or with a friend.
// Peas open something to do next. They never run out, and a missed day takes nothing away.
export const REWARDS = [
  { id: 'play', need: 1, name: 'Play with your food', what: 'Ideas to turn a plate into a canvas', to: 'learn' },
  { id: 'animals', need: 3, name: 'A letter for the animals', what: 'A template for the people who represent you', to: 'for-animals' },
  { id: 'economy', need: 7, name: 'Seven ways to a fairer food economy', what: 'Small things you can do where you live', to: 'economy' },
  { id: 'canteen', need: 14, name: 'A message to your canteen', what: 'Ask for a good plant-based dish at work or school', to: 'canteen' },
  { id: 'host', need: 30, name: 'Start something where you live', what: 'A simple plan for a monthly dinner', to: 'host' },
];
export const isOpen = (r, peas, early = []) => peas >= r.need || early.includes(r.id);
export const nextReward = (peas) => REWARDS.find((r) => r.need > peas) ?? null;
export const justOpened = (peas) => REWARDS.find((r) => r.need === peas) ?? null;

export const ECONOMY = [
  ['Buy a share in a farm', 'In community supported agriculture you pay a farm for a season and get part of the harvest. The farm knows what it will earn.'],
  ['Join a food co-op', 'The members own the shop and decide what is on the shelves.'],
  ['Buy what grows near you now', 'Ask at the market who grew it. Late in the day, prices often drop.'],
  ['Grow one thing', 'A pot of herbs on a windowsill is enough to start. Swap seeds and cuttings with neighbours.'],
  ['Give time to a community garden or kitchen', 'They are often short of hands. You learn a lot, and you eat together.'],
  ['Share what is left', 'Look for a public food shelf or a food sharing group near you, or start one on your street.'],
  ['Ask your shop', 'Tell them which local beans, grains or vegetables you would buy. Shops notice when several people ask.'],
];
export const CANTEEN = 'Hello,\n\nThank you for cooking for us. I would love to see one plant-based main dish every day that is as good as the rest: filling, well seasoned and not only a side salad.\n\nMaybe something like a lentil curry, chilli with beans or a baked potato with toppings. I would be happy to ask colleagues what they like, or to taste a first version.\n\nWould you be open to trying it for a week?\n\nKind regards,\n';
export const HOST = ['Pick one fixed evening a month. Always the same one, so nobody has to ask.', 'Find a place: your kitchen, a park, or a community kitchen.', 'Ask three people first. Each of them brings one more.', 'Choose one big pot dish. Everyone brings an ingredient, bread or fruit.', 'Ask about allergies before you shop.', 'Cook together, not for them. Give everyone a job, also the ones who never cook.', 'Before people leave, agree on the next date and who picks the dish.'];

export const COMPOST = {
  green: 'Fruit and vegetable scraps, coffee grounds, tea leaves, fresh plant cuttings',
  brown: 'Dry leaves, torn cardboard, paper without shine, straw, small twigs',
  out: 'Oil, cooked leftovers, meat, dairy, sick plants, and litter of cats and dogs',
  steps: ['Pick your way. A garden: a heap or bin. A balcony or kitchen: a worm bin or a bokashi bucket. No space: a public collection or a community garden.', 'Put a small box with a lid next to your cutting board. That is your first day.', 'Outside, start with a layer of browns. Add greens on top and cover them with browns again.', 'Use clearly more browns than greens. Two to three times as much is a common rule.', 'It should feel like a squeezed-out sponge. Too dry? Add water. Too wet? Add cardboard.', 'Turn it now and then, so air gets in. A bad smell means it needs air and browns.', 'Wait. After some months it is dark, crumbly and smells like a forest. Feed your herbs with it.'],
  url: 'https://www.epa.gov/recycle/composting-home',
};
