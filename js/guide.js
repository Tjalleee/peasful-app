// The help guide. Short answers first, a source for every health claim, and clear limits.
// Health answers are drafts until a dietitian has approved them, and the screen says so.
const NHS = ['NHS, the vegan diet', 'https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/'];
const DGE = ['German Nutrition Society, 2024', 'https://ernaehrungs-umschau.de/fileadmin/Ernaehrungs-Umschau/pdfs/pdf_2024/07_24/EU07_2024_M382_M386.pdf'];
const BLOAT = ['NHS, bloating', 'https://www.nhs.uk/symptoms/bloating/'];
const BEANS = ['Winham and Hutchins, 2011', 'https://pubmed.ncbi.nlm.nih.gov/22104320/'];

import { tr } from './words.js';
export const TOPICS = { body: 'Feeling good', swap: 'Instead of', make: 'Make it yourself', people: 'Life around the table' };
// q: the question. words: other ways people ask it. a: the answer. src: where health facts come from.
export const GUIDE = [
  { id: 'protein', topic: 'body', q: 'How do I get enough protein?', words: 'protein muscles strong gym sport tofu beans eiwit eiweiss full', src: [NHS],
    a: ['Put something from this list in every main meal: beans, lentils, chickpeas, peas, tofu, tempeh, seitan or soy drink. Nuts, seeds, bread and oats add to it.', 'You don\'t have to combine them in one meal. Different ones over the day is fine.', 'Tasty start: lentils in your pasta sauce, crispy tofu on noodles, hummus on bread.'] },
  { id: 'b12', topic: 'body', q: 'Do I need vitamin B12?', words: 'b12 vitamin supplement pill tired tingling nerves', src: [DGE, NHS],
    a: ['Yes, if you eat fully plant-based. Plants don\'t give you a reliable amount.', 'The simple way is a supplement. Drinks, cereals or yeast flakes with added B12 help too, if you have them often. Check the label.', 'A pharmacist can tell you which supplement and how much. Numb or tingling hands or feet, or being tired all the time? See a doctor.'] },
  { id: 'bloating', topic: 'body', q: 'My belly is bloated. What helps?', words: 'bloating bloated gas wind belly stomach fart flatulence beans cramps opgeblazen buik winden blähungen', src: [BEANS, BLOAT],
    a: ['Often it settles. In one small study, 45% of people who ate pinto beans every day noticed more wind in the first week, and about 20% after two months.', 'Start small: a few spoons of beans a day, then slowly more. Red lentils and rinsed beans from a can are a gentle start.', 'Eat smaller meals, chew well, drink water and move a little after eating.', 'See a doctor if you feel bloated for three weeks or more, more than 12 times a month, or if you also lose weight, see blood or have strong pain.'] },
  { id: 'iron', topic: 'body', q: 'Where do I get iron?', words: 'iron tired pale anaemia blood period ijzer eisen', src: [NHS],
    a: ['Lentils, beans, wholemeal bread, dark green leaves, nuts, and dried apricots or figs.', 'Your body takes up less iron from plants than from meat. Something with vitamin C in the same meal helps: lemon, peppers or an orange.', 'Have coffee and tea between meals rather than with them.', 'Worried, or heavy periods? A doctor can test your blood. Don\'t take iron pills without a test.'] },
  { id: 'calcium', topic: 'body', q: 'What about my bones?', words: 'calcium bones vitamin d fracture milk teeth osteoporosis botten knochen', src: [NHS, DGE],
    a: ['This one deserves attention: vegans seem to break bones a little more often. The evidence is still weak.', 'Choose plant drinks with added calcium and shake the carton. Tofu set with calcium, tahini, broccoli and kale count too.', 'Vitamin D: many people need a supplement in autumn and winter, whatever they eat.', 'Using your muscles is good for your bones as well.'] },
  { id: 'iodine', topic: 'body', q: 'Iodine and omega-3?', words: 'iodine iodide salt seaweed omega fish oil algae thyroid jodium jod', src: [NHS, DGE],
    a: ['Iodine is easy to miss. Look for salt or plant drinks with added iodine, or ask a pharmacist about a supplement. Go easy on seaweed: some kinds hold far too much.', 'Omega-3: ground linseed, chia, walnuts and rapeseed oil. Some people add algae oil.', 'Thyroid problems? Ask your doctor first.'] },
  { id: 'special', topic: 'body', q: 'Pregnant, a child, older or ill?', words: 'pregnant pregnancy baby child kids teenager breastfeeding ill medicine diabetes old zwanger schwanger kind', src: [NHS],
    a: ['Then general tips are not enough. Talk to a doctor or dietitian before you change how you eat.', 'It is a good question to bring: "I would like to eat more plants. What should I watch for?"'] },
  { id: 'cravings', topic: 'body', q: 'I miss the old taste', words: 'craving miss cheese bacon hungry snack junk food takeaway zin lust', src: [],
    a: ['That is normal, and it says nothing about your willpower. Ask what you miss: salty, smoky, creamy, crunchy or sweet?', 'Then go and get exactly that. Smoked tofu with soy sauce, fries with garlic mayo, chocolate without milk.', 'Still hungry after a meal? Add beans, nuts or a bigger portion.'] },
  { id: 'milk', topic: 'swap', q: 'Instead of milk', words: 'milk coffee tea porridge cappuccino melk milch oat soy', src: [NHS],
    a: ['For coffee: oat drink, the kind for baristas foams best.', 'For cooking and baking: unsweetened soy or oat drink, the same amount.', 'For protein, soy and pea drinks come closest. Choose one with added calcium and B12.'] },
  { id: 'butter', topic: 'swap', q: 'Instead of butter', words: 'butter margarine baking frying toast boter', src: [],
    a: ['For frying: olive, rapeseed or sunflower oil.', 'For baking: a block of vegan butter, the same amount. In many cakes, oil works too: use about a fifth less.', 'On bread: a plant spread, hummus, nut butter or mashed avocado.'] },
  { id: 'eggs', topic: 'swap', q: 'Instead of eggs', words: 'egg eggs baking binding meringue omelette scramble cake eieren eier ei', src: [],
    a: ['To hold a burger or cookie together: 1 tablespoon of ground linseed with 3 tablespoons of water. Wait 10 minutes. That stands in for one egg.', 'For a light cake: a teaspoon of baking soda with a tablespoon of vinegar.', 'For foam and meringue: the water from a can of chickpeas, whisked for 5 to 10 minutes.', 'For breakfast: crumbled tofu, fried with turmeric. Black salt gives the eggy taste.'] },
  { id: 'cheese', topic: 'swap', q: 'Instead of cheese', words: 'cheese pizza pasta parmesan cream kaas käse feta grated', src: [],
    a: ['On pasta: yeast flakes, or nuts ground with salt and garlic.', 'On pizza: a vegan cheese that melts, or a thin layer of cashew cream. Brands differ a lot, so try a few.', 'In a salad: tofu in cubes, a night in lemon, salt and oregano.', 'Most vegan cheeses hold little protein. Add beans or nuts to the meal.'] },
  { id: 'cream', topic: 'swap', q: 'Instead of cream or yoghurt', words: 'cream yoghurt yogurt sauce dessert whipped sour room sahne', src: [],
    a: ['In curry and soup: coconut milk.', 'In pasta sauce: oat or soy cream, or cashews blended with water.', 'For something fresh on top: soy yoghurt with lemon and salt.'] },
  { id: 'mince', topic: 'swap', q: 'Instead of mince or chicken', words: 'mince meat chicken beef pork bolognese strips stew gehakt kip hackfleisch hähnchen vlees fleisch', src: [],
    a: ['For mince: brown lentils, fried until dark, or soy mince. Soy sauce and tomato paste bring the depth.', 'For strips and chunks: torn tofu, seitan, soy chunks or oyster mushrooms. Fry them hot and season well.', 'In a stew: big beans, chickpeas, mushrooms and a spoon of miso.'] },
  { id: 'grill', topic: 'swap', q: 'Something for the grill', words: 'grill bbq barbecue sausage burger steak summer skewer barbecueën worst', src: [],
    a: ['Skewers with smoked tofu, peppers and onion. Corn with lime and chilli. Thick slices of cauliflower with spices.', 'Brush the marinade on before and after grilling. Oil keeps it from sticking.', 'Bring enough for others. It tends to disappear first.'] },
  { id: 'fish', topic: 'swap', q: 'Instead of fish', words: 'fish tuna salmon sushi sea vis fisch', src: [NHS],
    a: ['For the taste of the sea: nori flakes and capers.', 'For a sandwich: chickpeas crushed with vegan mayonnaise, mustard and nori.', 'For fish and chips: tofu or banana blossom in batter.', 'Fish is also a source of omega-3. See "Iodine and omega-3?"'] },
  { id: 'honey', topic: 'swap', q: 'Instead of honey', words: 'honey syrup sweet honing honig gelatine', src: [],
    a: ['Maple, agave or date syrup. In a dressing, a spoon of jam is lovely too.', 'For setting a dessert: agar powder instead of gelatine. The packet says how much.'] },
  { id: 'oatmilk', topic: 'make', q: 'Make oat drink', words: 'oat milk homemade diy cheap havermelk hafermilch', src: [],
    a: ['Blend 80 g oats with 1 litre of ice-cold water and a pinch of salt for 30 seconds. Not longer, or it gets slimy.', 'Pour it through a clean cloth. Don\'t squeeze hard.', 'Keep it in the fridge, use it within three days, and shake it first.', 'Homemade has no added calcium or B12. Get those another way.'] },
  { id: 'mayo', topic: 'make', q: 'Make mayonnaise', words: 'mayo mayonnaise sauce aioli homemade diy', src: [],
    a: ['Put 100 ml unsweetened soy drink in a tall cup with a teaspoon of mustard, a teaspoon of vinegar and a pinch of salt.', 'Add 200 ml sunflower oil. Put a hand blender on the bottom, switch it on, and pull it up slowly.', 'It thickens in seconds. Garlic makes it aioli. Keep it in the fridge and use it within three days.'] },
  { id: 'cashew', topic: 'make', q: 'Make a creamy sauce from nuts', words: 'cashew cream sauce cheese homemade diy nuts', src: [],
    a: ['Pour boiling water over 100 g cashews and wait 20 minutes. Drain.', 'Blend with 120 ml fresh water, 2 tablespoons of yeast flakes, lemon juice, garlic and salt.', 'No cashews, or a nut allergy? Sunflower seeds work too, and cost less.'] },
  { id: 'tofu', topic: 'make', q: 'Make tofu taste of something', words: 'tofu bland boring crispy fry marinade smaak', src: [],
    a: ['Press it: wrap it in a cloth, put something heavy on top, 15 minutes.', 'Tear it into chunks. Rough edges get crispy.', 'Toss with soy sauce, then with a spoon of cornstarch. Fry in hot oil and leave it alone until it is golden underneath.', 'Add the sauce at the very end.'] },
  { id: 'family', topic: 'people', q: 'My family eats differently', words: 'family partner kids parents husband wife cook two meals gezin familie', src: [],
    a: ['Cook one base for everyone, and let people add their own things: tacos, curry, pasta, bowls.', 'Start with dishes that were always plant-based, so nobody has to miss anything.', 'Ask them to pick the dish. People like what they chose.'] },
  { id: 'party', topic: 'people', q: 'Dinners, parties and Christmas', words: 'party birthday christmas dinner invited friends restaurant feest verjaardag kerst', src: [],
    a: ['Tell the host early, and offer to bring a big dish that everyone can share.', 'Let the food do the talking. If someone asks why, one honest sentence is enough.'] },
  { id: 'slip', topic: 'people', q: 'It didn\'t work out today', words: 'slip fail failed cheat ate mistake guilty stop give up', src: [],
    a: ['Then today was a day like other days. Nothing is lost.', 'Was there no time, no idea, or no company? Pick the one that fits and make that easier for tomorrow.', 'Tell your challenge friend. They probably know the feeling.'] },
  { id: 'money', topic: 'people', q: 'How do I keep it cheap?', words: 'cheap money budget price expensive goedkoop duur geld billig', src: [],
    a: ['Build on dried beans, lentils, oats, rice, potatoes and what is in season.', 'Meat and cheese substitutes are often the expensive part. Use them for fun, not for every day.', 'Cook double and freeze half.'] },
];
const norm = (v) => String(v).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const SMALL = new Set('the a an i is my me to of do does how what why can in it for and or with get enough de het een ik ich der die das instead need make hoe wat wie was ist krijg genoeg genug heb habe nodig brauche bekomme plaats van mijn mein meine wo waar haal zu te'.split(' '));
// The best answers first. It runs on the phone, so nobody sees what people worry about.
export function findAnswers(question, max = 5) {
  const ask = [...new Set((norm(question).match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w.length > 1 && !SMALL.has(w)))];
  if (!ask.length) return [];
  return GUIDE.map((g) => {
    const title = norm(`${g.q} ${tr(g.q, false)}`).match(/[\p{L}\p{N}]+/gu), words = norm(g.words).split(' ');
    const hit = (list, w) => (list.includes(w) ? 2 : w.length > 3 && list.some((x) => x.length > 3 && (x.startsWith(w) || w.startsWith(x))) ? 1 : 0);
    return { g, score: ask.reduce((n, w) => n + 2 * hit(title, w) + hit(words, w), 0) };
  }).filter((x) => x.score).sort((a, b) => b.score - a.score).slice(0, max).map((x) => x.g);
}
