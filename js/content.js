// Recipes, swaps and facts. Recipes were written for this app and still need
// test-cooking by people: see PLAN.md.

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// A rough guide per region, including produce kept in storage. Needs a check by
// people who live there: see PLAN.md. Month 1 is the first list.
const northWest = [
  'kale, leeks, Brussels sprouts, carrots, beetroot, cabbage', 'kale, leeks, parsnips, carrots, beetroot, cabbage', 'leeks, spinach, carrots, beetroot, cabbage',
  'rhubarb, spinach, radishes, spring onions', 'asparagus, rhubarb, spinach, radishes', 'strawberries, peas, asparagus, new potatoes, courgettes',
  'tomatoes, courgettes, green beans, berries, peas, carrots', 'tomatoes, courgettes, peppers, sweetcorn, plums, carrots', 'pumpkin, tomatoes, courgettes, peppers, plums, beetroot, apples',
  'pumpkin, apples, leeks, beetroot, carrots, cabbage', 'pumpkin, kale, leeks, parsnips, beetroot, carrots', 'kale, leeks, Brussels sprouts, pumpkin, carrots, beetroot',
].map((x) => x.split(', '));
const south = [
  'oranges, artichokes, cauliflower, leeks, spinach, carrots', 'oranges, artichokes, fennel, broccoli, spinach, carrots', 'artichokes, asparagus, fennel, oranges, spinach, carrots',
  'asparagus, artichokes, peas, strawberries, spinach', 'asparagus, peas, strawberries, courgettes, cherries', 'tomatoes, courgettes, peppers, green beans, apricots, cherries',
  'tomatoes, courgettes, peppers, aubergines, green beans, melons', 'tomatoes, courgettes, peppers, aubergines, figs, melons', 'tomatoes, courgettes, peppers, aubergines, figs, grapes, pumpkin',
  'pumpkin, grapes, fennel, spinach, apples', 'pumpkin, oranges, cauliflower, broccoli, fennel, carrots', 'oranges, artichokes, cauliflower, broccoli, leeks, carrots',
].map((x) => x.split(', '));
export const REGIONS = {
  nw: { name: 'North-west Europe', months: northWest },
  south: { name: 'Southern Europe', months: south },
  sh: { name: 'Southern Australia, New Zealand and similar', months: northWest.map((_, i) => northWest[(i + 6) % 12]) },
  other: { name: 'Somewhere else', months: null },
};

// Amounts are for two people. [amount, unit, ingredient]; amount 0 = no number.
export const RECIPES = [
  { id: 'lentil-soup', has: [], tags: ['pulses', 'soup'], name: 'Red lentil and carrot soup', min: 30, pots: 1, cost: 1, needs: ['carrots'], look: 'orange', allergens: 'None in the basic recipe. Check your stock cube for celery.',
    items: [[150, 'g', 'red lentils'], [3, '', 'carrots'], [1, '', 'onion'], [2, 'cloves', 'garlic'], [1, 'tsp', 'ground cumin'], [800, 'ml', 'vegetable stock'], [1, 'tbsp', 'oil'], [0, '', 'lemon juice and salt']],
    steps: ['Chop the onion, garlic and carrots. Fry gently in the oil for 5 minutes.', 'Stir in the cumin for half a minute, until it smells warm.', 'Rinse the lentils and add them with the stock. Simmer for 15 to 20 minutes, until everything is soft.', 'Blend, or leave it chunky. Finish with lemon juice and salt.'] },
  { id: 'kale-stew', has: [], tags: ['pulses', 'soup'], name: 'Garlicky kale and white bean stew', min: 40, pots: 1, cost: 1, needs: ['kale'], look: 'green', allergens: 'None in the basic recipe. Check your stock cube for celery.',
    items: [[200, 'g', 'kale, thick stems removed'], [1, 'tin', 'white beans'], [3, '', 'potatoes'], [1, '', 'onion'], [4, 'cloves', 'garlic'], [600, 'ml', 'vegetable stock'], [1, 'tsp', 'smoked paprika'], [2, 'tbsp', 'olive oil']],
    steps: ['Slice the onion and garlic. Fry in the oil until golden.', 'Add the paprika, then the potatoes in small cubes and the stock. Simmer for 15 minutes.', 'Add the chopped kale and drained beans. Cook for 10 minutes more.', 'Crush a few beans and potatoes against the pan to thicken it.'] },
  { id: 'chickpea-curry', has: [], tags: ['pulses', 'curry'], name: 'Creamy chickpea curry', min: 30, pots: 2, cost: 1, needs: [], look: 'gold', allergens: 'None in the basic recipe.',
    items: [[1, 'tin', 'chickpeas'], [1, 'tin', 'chopped tomatoes'], [200, 'ml', 'coconut milk'], [1, '', 'onion'], [2, 'cloves', 'garlic'], [1, 'tbsp', 'curry powder'], [150, 'g', 'rice'], [1, 'tbsp', 'oil']],
    steps: ['Cook the rice as the packet says.', 'Fry the chopped onion in the oil for 8 minutes. Add the garlic and curry powder for 1 minute.', 'Add the tomatoes, coconut milk and drained chickpeas. Simmer for 15 minutes.', 'Season with salt, and a pinch of sugar if the tomatoes are sharp.'] },
  { id: 'beet-pasta', has: ['gluten', 'nuts'], tags: ['pasta'], name: 'Bright pink beetroot pasta', min: 25, pots: 2, cost: 1, needs: ['beetroot'], look: 'pink', allergens: 'Wheat, walnuts.',
    items: [[200, 'g', 'dried pasta without egg'], [250, 'g', 'cooked beetroot'], [40, 'g', 'walnuts'], [1, 'cloves', 'garlic'], [2, 'tbsp', 'olive oil'], [1, 'tbsp', 'lemon juice']],
    steps: ['Boil the pasta in salted water. Save a cup of the water.', 'Toast the walnuts in a dry pan until they smell nutty.', 'Blend the beetroot, garlic, oil, lemon and half the walnuts with a splash of pasta water.', 'Toss with the pasta and top with the other walnuts.'] },
  { id: 'lentil-bolognese', has: ['gluten', 'soy'], tags: ['pulses', 'pasta'], name: 'Deep, dark lentil bolognese', min: 40, pots: 2, cost: 1, needs: [], look: 'red', allergens: 'Wheat, soy, celery.',
    items: [[200, 'g', 'dried pasta without egg'], [1, 'tin', 'brown lentils'], [1, 'tin', 'chopped tomatoes'], [1, '', 'onion'], [1, '', 'carrots'], [1, 'stick', 'celery'], [2, 'tbsp', 'tomato paste'], [1, 'tbsp', 'soy sauce'], [2, 'tbsp', 'olive oil']],
    steps: ['Chop the onion, carrot and celery very small. Fry in the oil for 10 minutes.', 'Add the drained lentils and fry until they start to brown.', 'Stir in the tomato paste for 2 minutes. Let it darken.', 'Add the tomatoes and soy sauce. Simmer for 20 minutes while the pasta cooks.'] },
  { id: 'tofu-noodles', has: ['nuts', 'soy', 'gluten'], tags: ['tofu', 'pasta'], name: 'Sticky peanut noodles', min: 20, pots: 2, cost: 2, needs: [], look: 'gold', allergens: 'Peanuts, soy, wheat.',
    items: [[150, 'g', 'wheat noodles without egg'], [200, 'g', 'firm tofu'], [3, 'tbsp', 'peanut butter'], [2, 'tbsp', 'soy sauce'], [1, 'tbsp', 'lime juice'], [1, 'tsp', 'sugar'], [0, '', 'any quick vegetables, sliced'], [1, 'tbsp', 'oil']],
    steps: ['Cook the noodles. Save half a cup of the water.', 'Tear the tofu into bites and fry in the oil until crisp. Add the vegetables for 3 minutes.', 'Whisk the peanut butter, soy sauce, lime and sugar with hot noodle water until smooth.', 'Toss everything together while hot.'] },
  { id: 'summer-tray', has: [], tags: ['pulses'], name: 'Roast summer vegetables with beans', min: 45, pots: 1, cost: 2, needs: ['courgettes', 'peppers'], look: 'red', allergens: 'None in the basic recipe.',
    items: [[1, '', 'courgette'], [1, '', 'red pepper'], [300, 'g', 'tomatoes'], [1, '', 'red onion'], [1, 'tin', 'white beans'], [3, 'tbsp', 'olive oil'], [1, 'tsp', 'dried oregano']],
    steps: ['Heat the oven to 200 °C.', 'Cut the vegetables into chunks. Toss with the oil, oregano and salt on a tray.', 'Roast for 25 minutes.', 'Stir in the drained beans and roast for 10 minutes more. Eat with bread, rice or potatoes.'] },
  { id: 'potato-pan', has: ['soy'], tags: ['tofu'], name: 'Crispy potatoes with smoky tofu', min: 35, pots: 1, cost: 1, needs: [], look: 'gold', allergens: 'Soy.',
    items: [[500, 'g', 'potatoes'], [200, 'g', 'smoked tofu'], [1, '', 'onion'], [3, 'tbsp', 'oil'], [0, '', 'chives or parsley']],
    steps: ['Slice the potatoes thinly and pat them dry.', 'Fry in the oil on medium heat for 20 minutes. Turn them only now and then.', 'Add the sliced onion and tofu cubes. Fry for 10 minutes, until crisp.', 'Finish with salt, pepper and herbs.'] },
  { id: 'pumpkin-dal', has: [], tags: ['pulses', 'curry', 'soup'], name: 'Pumpkin dal', min: 35, pots: 1, cost: 1, needs: ['pumpkin'], look: 'orange', allergens: 'Mustard, if you use the seeds.',
    items: [[400, 'g', 'pumpkin or squash'], [150, 'g', 'red lentils'], [1, '', 'onion'], [3, 'cm', 'fresh ginger'], [1, 'tsp', 'turmeric'], [1, 'tsp', 'cumin seeds'], [700, 'ml', 'water'], [2, 'tbsp', 'oil']],
    steps: ['Rinse the lentils. Simmer with the cubed pumpkin, turmeric and water for 20 minutes.', 'Fry the sliced onion in the oil until brown at the edges.', 'Add the ginger and cumin seeds for 1 minute, until they sizzle.', 'Pour the hot onions over the dal and add salt.'] },
  { id: 'pea-risotto', has: ['gluten'], tags: ['soup'], name: 'Lemony pea and barley pot', min: 40, pots: 1, cost: 1, needs: ['peas'], look: 'green', allergens: 'Barley (gluten). Check your stock cube for celery.',
    items: [[180, 'g', 'pearl barley'], [250, 'g', 'peas, fresh or frozen'], [1, '', 'onion'], [900, 'ml', 'vegetable stock'], [1, '', 'lemon'], [2, 'tbsp', 'olive oil']],
    steps: ['Fry the chopped onion in the oil for 5 minutes. Stir in the barley.', 'Add the stock and simmer for 30 minutes, stirring now and then.', 'Add the peas for the last 4 minutes.', 'Stir in lemon zest, a squeeze of juice and plenty of pepper.'] },
  { id: 'asparagus-pasta', has: ['gluten'], tags: ['pasta'], name: 'Asparagus pasta with crunchy crumbs', min: 25, pots: 2, cost: 2, needs: ['asparagus'], look: 'green', allergens: 'Wheat.',
    items: [[200, 'g', 'dried pasta without egg'], [400, 'g', 'green asparagus'], [1, 'slice', 'old bread'], [2, 'cloves', 'garlic'], [3, 'tbsp', 'olive oil'], [1, '', 'lemon']],
    steps: ['Crumble the bread and fry in a third of the oil until golden. Set aside.', 'Boil the pasta. Add the sliced asparagus for the last 3 minutes. Save a cup of the water.', 'Warm the garlic in the rest of the oil.', 'Toss it all with lemon and a splash of pasta water. Top with the crumbs.'] },
  { id: 'spinach-potatoes', has: [], tags: ['curry'], name: 'Golden potatoes with spinach', min: 30, pots: 1, cost: 1, needs: ['spinach'], look: 'green', allergens: 'Mustard, if you use the seeds.',
    items: [[500, 'g', 'potatoes'], [300, 'g', 'spinach'], [1, '', 'onion'], [2, 'cloves', 'garlic'], [1, 'tsp', 'cumin seeds'], [1, 'tsp', 'turmeric'], [3, 'tbsp', 'oil'], [0, '', 'lemon juice and salt']],
    steps: ['Cut the potatoes into small cubes. Fry in the oil with a lid on for 12 minutes, stirring now and then.', 'Add the sliced onion and cumin seeds. Fry without the lid until golden.', 'Stir in the garlic and turmeric for 1 minute.', 'Fold in the spinach until it wilts. Finish with lemon juice and salt.'] },
  { id: 'overnight-oats', has: ['soy', 'gluten'], tags: ['breakfast'], name: 'Apple and cinnamon oats', min: 10, pots: 0, cost: 1, needs: [], look: 'gold', allergens: 'Oats (may contain gluten), soy.',
    items: [[100, 'g', 'rolled oats'], [250, 'ml', 'soy milk with added calcium and B12'], [1, '', 'apple'], [1, 'tsp', 'cinnamon'], [2, 'tbsp', 'ground linseed']],
    steps: ['Grate the apple.', 'Mix everything in a jar.', 'Leave in the fridge overnight, or for at least 2 hours.', 'Eat cold, or warm it with a splash of milk.'] },
];

// [what people love about it, what gives you that]
export const SWAPS = [
  { name: 'Lasagne', title: 'Deep, dark lentil lasagne', recipe: 'lentil-bolognese', allergens: 'walnuts, soy, wheat and oats', s: [['For the rich, meaty layer', 'Brown lentils and walnuts, fried until dark'], ['For the depth', 'Tomato paste and a spoon of miso'], ['For the creamy top', 'Olive oil, flour, oat milk and nutmeg']] },
  { name: 'Carbonara', title: 'Silky, smoky carbonara', allergens: 'soy and wheat', s: [['For the silky sauce', 'Silken tofu blended with hot pasta water'], ['For the smoky bites', 'Smoked tofu, fried crisp with soy sauce'], ['For the cheesy, eggy taste', 'Yeast flakes and a pinch of black salt']] },
  { name: 'Schnitzel', title: 'Golden, crunchy schnitzel', allergens: 'celery, soy, mustard and wheat', s: [['For the tender middle', 'Thick celeriac slices, boiled until soft'], ['For the coating that sticks', 'Flour, soy milk and mustard'], ['For the crunch', 'Breadcrumbs, shallow fried, with lemon']] },
  { name: 'Butter chicken', title: 'Creamy tomato butter curry', recipe: 'chickpea-curry', allergens: 'soy and cashews', s: [['For the filling bites', 'Torn tofu, spiced and roasted'], ['For the creamy sauce', 'Cashews blended into the tomatoes'], ['For the buttery finish', 'Vegan butter and dried fenugreek leaves']] },
  { name: 'Spaghetti bolognese', title: 'Slow-cooked lentil bolognese', recipe: 'lentil-bolognese', allergens: 'wheat, soy and celery', s: [['For the bite', 'Brown lentils, fried until they catch a little'], ['For the savoury depth', 'Soy sauce and well-browned tomato paste'], ['For the cheese on top', 'Yeast flakes blended with nuts and salt']] },
  { name: 'Burger', title: 'Smoky black bean burger', allergens: 'oats, soy and wheat', s: [['For the browned crust', 'Black beans dried in the oven first, then fried hot'], ['For holding together', 'Oats and ground linseed'], ['For the smoky taste', 'Smoked paprika, soy sauce and fried onion']] },
  { name: 'Döner', title: 'Crispy, spiced döner', allergens: 'soy or wheat, and sesame', s: [['For the crispy strips', 'Seitan or oyster mushrooms, fried hard'], ['For the döner taste', 'Cumin, paprika, oregano and garlic'], ['For the cool sauce', 'Soy yoghurt, garlic and lemon, or tahini']] },
  { name: 'Pancakes', title: 'Fluffy weekend pancakes', allergens: 'wheat and soy', s: [['For the rise', 'Baking powder and a spoon of vinegar'], ['For the egg', 'Soy milk and a spoon of oil'], ['For the golden edge', 'Vegan butter in a medium-hot pan']] },
  { name: 'Mac and cheese', title: 'Velvety mac and cheese', allergens: 'wheat, cashews and mustard', s: [['For the velvety sauce', 'Boiled potato and carrot, blended with cashews'], ['For the cheesy tang', 'Yeast flakes, mustard and lemon'], ['For the crust', 'Breadcrumbs with oil, grilled until brown']] },
  { name: 'Scrambled eggs', title: 'Soft golden scramble', allergens: 'soy', s: [['For the soft curds', 'Crumbled firm tofu with a little silken tofu'], ['For the colour', 'A pinch of turmeric'], ['For the eggy taste', 'Black salt, added at the end']] },
  { name: 'Tuna salad', title: 'Seaside chickpea salad', allergens: 'mustard, and soy if your mayonnaise has it', s: [['For the flaky texture', 'Chickpeas crushed with a fork'], ['For the taste of the sea', 'Nori flakes and capers'], ['For the creaminess', 'Vegan mayonnaise and mustard']] },
  { name: 'Chocolate mousse', title: 'Dark, airy chocolate mousse', allergens: 'often soy, in the chocolate', s: [['For the airiness', 'Chickpea water, whisked until stiff'], ['For the richness', 'Good dark chocolate without milk'], ['For the balance', 'A pinch of salt and a little sugar']] },
];

// strength: how sure we can be. Facts that don't flatter vegan diets belong here too.
export const FACTS = [
  { t: 'Eating plants is kind to plants too. Of all the calories in the food crops we feed to animals, only about 12% come back to people as meat, milk and eggs.', s: 'University of Minnesota, 2013', u: 'https://iopscience.iop.org/article/10.1088/1748-9326/8/3/034015', k: 'Study of the world\'s most important crops. Grass is not included' },
  { t: 'If crops went straight to people instead of to animals and fuel, the same fields could give up to 70% more food calories.', s: 'University of Minnesota, 2013', u: 'https://iopscience.iop.org/article/10.1088/1748-9326/8/3/034015', k: 'A calculation of what is possible, not a prediction' },
  { t: 'Not all animal feed competes with our food. About 86% of it is grass, leaves, leftovers of crops and other things people don\'t eat.', s: 'Mottet and others, FAO, 2017', u: 'https://research.wur.nl/en/publications/livestock-on-our-plates-or-eating-at-our-table-a-new-analysis-of-', k: 'Measured by weight. A third of the world\'s grain still goes to animals' },
  { t: 'In high-income countries, a vegan diet can cut food costs by up to a third.', s: 'University of Oxford, 2021', u: 'https://www.ox.ac.uk/news/2021-11-11-sustainable-eating-cheaper-and-healthier-oxford-study', k: 'Modelling study of 150 countries' },
  { t: 'In lower-income countries, healthier diets tend to cost more than what people usually eat now.', s: 'World Economic Forum, 2021', u: 'https://www.weforum.org/stories/2021/11/vegan-vegetarian-flexitarian-diets-save-money-new-research/', k: 'Same modelling study' },
  { t: 'A vegan diet needs a source of vitamin B12, such as a supplement.', s: 'German Nutrition Society, 2024', u: 'https://ernaehrungs-umschau.de/fileadmin/Ernaehrungs-Umschau/pdfs/pdf_2024/07_24/EU07_2024_M382_M386.pdf', k: 'Expert position' },
  { t: 'Well-planned vegan diets can meet the nutritional needs of adults.', s: 'Academy of Nutrition and Dietetics, 2025', u: 'https://pubmed.ncbi.nlm.nih.gov/39923894/', k: 'Expert position' },
  { t: 'People asked to bring a friend along still ate clearly less meat three months after a 30-day challenge.', s: 'Faunalytics, on a 2024 study', u: 'https://faunalytics.org/?p=86157', k: 'Trial with 1,213 people' },
  { t: 'Only about one in five new vegans and vegetarians switched overnight. Most took it step by step.', s: 'Faunalytics', u: 'https://faunalytics.org/?p=53787', k: 'Study of 222 people' },
  { t: 'Vegan diets may come with weaker bones and more fractures. The evidence is still weak, but calcium and vitamin D deserve attention.', s: 'German Nutrition Society, 2024', u: 'https://ernaehrungs-umschau.de/fileadmin/Ernaehrungs-Umschau/pdfs/pdf_2024/07_24/EU07_2024_M382_M386.pdf', k: 'Low certainty' },
  { t: 'Dropping VAT on fruit and vegetables and raising it on meat and milk could prevent about 20,000 deaths in Germany.', s: 'Thünen Institute, 2025', u: 'https://idw-online.de/en/news845476', k: 'Modelling study' },
  { t: 'In a study of 55,504 people in the UK, vegan diets caused about 75% less greenhouse gas than diets with a lot of meat.', s: 'University of Oxford, 2023', u: 'https://pubmed.ncbi.nlm.nih.gov/37474804/', k: 'Real diets combined with farm data' },
  { t: 'Vegan diets put about 66% less pressure on wildlife, and used about 54% less water, than diets with a lot of meat.', s: 'University of Oxford, 2023', u: 'https://pubmed.ncbi.nlm.nih.gov/37474804/', k: 'Same study, with a wide margin of uncertainty' },
  { t: 'Without meat and dairy, the world could be fed with about three quarters less farmland.', s: 'University of Oxford, 2018', u: 'https://ora.ox.ac.uk/objects/pubs:854765', k: 'Data from almost 40,000 farms' },
  { t: 'More than 80 billion land animals are killed for food every year. Fish come on top of that.', s: 'Our World in Data', u: 'https://ourworldindata.org/animal-welfare', k: 'Based on UN statistics' },
  { t: 'About three in four farmed land animals live on factory farms.', s: 'Our World in Data', u: 'https://ourworldindata.org/how-many-animals-are-factory-farmed', k: 'Estimate, because few countries count this' },
  { t: 'Farmed animals cause about 12% of the greenhouse gas that comes from people.', s: 'Food and Agriculture Organization, 2023', u: 'https://www.fao.org/newsroom/detail/new-fao-report-maps-pathways-towards-lower-livestock-emissions/', k: 'UN estimate for 2015. Other studies come out higher' },
  { t: 'Farming threatens 24,000 of the 28,000 species that are at risk of extinction.', s: 'UN Environment Programme, 2021', u: 'https://www.unep.org/en/news-and-stories/press-release/our-global-food-system-primary-driver-biodiversity-loss', k: 'All farming together, not only animals' },
  { t: 'Six in ten kilos of wasted food come from homes. On average, that is 79 kg per person every year.', s: 'UN Environment Programme, 2024', u: 'https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report', k: 'Estimate for 2022' },
  { t: 'At least 1.3 billion people earn a living with farmed animals. A fair change includes them.', s: 'Food and Agriculture Organization', u: 'https://www.fao.org/animal-production', k: 'UN estimate' },
];

// What people can choose from on the "Help decide" screen. Keep in line with PLAN.md.
export const IDEAS = [
  ['recipes', 'Many more recipes'], ['photos', 'Photos with recipes'], ['languages', 'The app in my language'], ['following', 'Follow people and see what they cook'],
  ['open-cookbook', 'One open cookbook for everyone'], ['nearby', 'Meals and actions near me'], ['leftovers', 'Cook with what I have at home'], ['prices', 'Prices and a weekly budget'],
  ['potluck', 'The Potluck: a place to share food, seeds and skills'], ['questions', 'Ask questions and answer each other'], ['restaurants', 'More places to eat out'], ['sync', 'The same data on all my devices'],
];

// Small things to try, in any order, without a deadline. [id, what, where it leads]
export const CHALLENGES = [
  { id: 'firsts', name: 'Five tasty firsts', intro: 'For anyone who is curious. No rules about the rest of your day.', steps: [
    ['first-soup', 'Cook one pot of something warm', 'recipe-lentil-soup'], ['first-swap', 'Find the plant version of a dish you love', 'swap'],
    ['first-milk', 'Try a plant milk in your coffee, tea or porridge', ''], ['first-out', 'Order something with plants when you eat out', 'eat-out'], ['first-share', 'Let someone else have a taste', '']] },
  { id: 'budget', name: 'Good food, small budget', intro: 'Three days of cooking with one shopping list.', steps: [
    ['budget-plan', 'Plan three days', 'plan'], ['budget-twice', 'Cook once, eat twice', 'plan'], ['budget-season', 'Cook something that is in season now', 'cook']] },
  { id: 'table', name: 'Bring people together', intro: 'Food tastes better with company.', steps: [
    ['table-recipe', 'Send a friend a recipe', 'cookbook'], ['table-pod', 'Start a pod', 'together'], ['table-open', 'Set a table, big or small', 'new-table']] },
];
