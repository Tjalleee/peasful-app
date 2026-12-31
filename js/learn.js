// For people who never cooked, or lost touch with it. Nothing is assumed, and no question is too small.
// Five of the rated recipes that are easy to begin with, and what you learn from each.
export const FIRST = [['cranberry-salad', 'No stove. You learn to cut and to mix.'], ['caraway-cabbage', 'One pan. You learn to fry gently.'], ['potato-cakes', 'You learn to shape and to turn.'], ['lemon-potatoes', 'One dish. You learn to use the oven.'], ['chickpea-spinach', 'One pot. You learn to build up flavour.']];

// Shown under any recipe that uses the word. First the pattern, then the word, then what it means.
export const WORDS = [
  [/\bsimmer/i, 'Simmer', 'Small bubbles, not wild ones. Turn the heat low once it boils.'],
  [/\b(sauté|saute)/i, 'Sauté', 'Fry in a little oil on medium heat, and stir now and then.'],
  [/\bdic(e|ed|ing)\b/i, 'Dice', 'Cut in small cubes, somewhere between a pea and a sugar cube.'],
  [/\bminc(e|ed|ing)\b/i, 'Mince', 'Cut as small as you can.'],
  [/\bjulienne/i, 'Julienne', 'Cut in thin sticks, like matches.'],
  [/\bknead/i, 'Knead', 'Push the dough away with your palm, fold it back, turn it, repeat. Until it feels smooth and springy.'],
  [/\bfold (in|the|gently)/i, 'Fold in', 'Mix gently from the bottom up with a big spoon, so the air stays in.'],
  [/\bwhisk/i, 'Whisk', 'Beat fast with a whisk or a fork, until it is smooth.'],
  [/\bpur[ée]e/i, 'Purée', 'Blend or mash until it is smooth.'],
  [/\bmarinat|\bmarinad/i, 'Marinate', 'Let it lie in a sauce, so it takes on the taste.'],
  [/\bpreheat/i, 'Preheat', 'Turn the oven on before you start, so it is hot when you need it. About 10 minutes.'],
  [/\bal dente/i, 'Al dente', 'Cooked, with a little bite left in the middle.'],
  [/\btranslucent|\bglassy/i, 'Translucent', 'The onion looks like cloudy glass, no longer white.'],
  [/\bseason (to|with)|\bto taste/i, 'To taste', 'Add a little, taste, and add more if you like. You decide.'],
  [/\bpinch/i, 'A pinch', 'As much as you can hold between thumb and finger.'],
  [/\bproof|\brise\b|\bdoubled in size/i, 'Let it rise', 'Leave the dough somewhere warm under a cloth, until it is about twice as big.'],
  [/\bblanch/i, 'Blanch', 'A minute or two in boiling water, then straight into cold water.'],
  [/\bdeep[- ]?fr(y|ied)/i, 'Deep-fry', 'Cook in a lot of hot oil. Not the best first dish: hot oil can catch fire, so never leave it alone.'],
  [/\btbsp\b|\btablespoons?\b/i, 'Tablespoon (tbsp)', 'A big soup spoon, 15 ml.'],
  [/\btsp\b|\bteaspoons?\b/i, 'Teaspoon (tsp)', 'A small spoon, 5 ml.'],
  [/\bcups?\b/i, 'Cup', 'An American measure, about 240 ml. Use the same mug for everything and you come close.'],
  [/°\s?F\b|\bdegrees F/i, 'Degrees Fahrenheit', '350 °F is about 175 °C, 400 °F is about 200 °C.'],
  [/\boz\b|\bounces?\b/i, 'Ounce (oz)', 'About 28 grams.'],
  [/\b(lb|lbs|pounds?)\b/i, 'Pound (lb)', 'About 450 grams.'],
];
export const wordsIn = (lines) => { const all = lines.join('\n'); return WORDS.filter(([test]) => test.test(all)).map(([, word, means]) => [word, means]); };

export const HELP = [
  ['Too salty', 'Make more of it: add water, tomatoes, coconut milk or some cooked potato. A little lemon helps too.'],
  ['Too spicy', 'Stir in coconut milk or plant yoghurt, or eat it with more bread or rice.'],
  ['It tastes of nothing', 'Usually it needs salt. Still flat? Add something sour, like lemon or vinegar.'],
  ['Too watery', 'Take the lid off and let it bubble a few minutes longer.'],
  ['Too thick', 'Add a small splash of water and stir. Repeat.'],
  ['It is stuck or burnt', 'Turn off the heat. Move the good part to another pot and don\'t scrape the bottom. Taste it: often it is still fine. Soak the pan.'],
  ['Still hard inside', 'Add some water, put a lid on, and give it 5 more minutes. Then check again.'],
  ['Oil is on fire', 'Turn off the heat if you can reach it safely. Never use water. Get everyone out, close the door and call the fire brigade.'],
  ['I have leftovers', 'Let them cool and put them in the fridge soon. Rice needs more care: cool it within an hour, eat it within a day, and heat it once, until it steams.', 'https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker', 'UK food safety advice'],
];

// Food as something to make, not only something to eat. No scores and no right answer.
export const ART = [
  'Cook with one colour. Everything on the plate is green, or orange, or purple.',
  'Paint with sauce. Put a spoonful on the plate and pull it through with the back of the spoon.',
  'Make a landscape: mashed potato hills, a broccoli forest, a river of gravy.',
  'Put five textures on one plate: something crunchy, creamy, chewy, juicy and crisp.',
  'Cook a memory. What did a kitchen you loved smell like? Make a plant version of that.',
  'Cook a song. What would it taste like: loud, soft, sour, sweet?',
  'Everyone brings one ingredient. Nobody says which. Then you make one dish together.',
  'Make a portrait of someone at the table out of vegetables. Then they eat it.',
  'Leave empty space. Put a small dish in the middle of your biggest plate, like a painting.',
  'Make one ingredient the star. Prepare a carrot in three ways on the same plate.',
];
