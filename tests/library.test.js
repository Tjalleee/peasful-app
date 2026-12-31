import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCKS } from '../js/languages.js';
import { setLanguage, tr } from '../js/words.js';
import { readFileSync, readdirSync } from 'node:fs';
import { findRecipes, openRecipe, plainText, readRecipe } from '../js/library.js';
import { animalWords, cleanDish, cleanTags, cleanWiki } from '../js/cookbook.js';
import { clean } from '../js/store.js';
import { FIRST, wordsIn } from '../js/learn.js';
import { REWARDS, isOpen, justOpened, nextReward } from '../js/rewards.js';
import { writeLetter } from '../js/letter.js';
import { calendarFile, decodeIdea, encodeIdea } from '../js/invite.js';
import { GUIDE, TOPICS, findAnswers } from '../js/guide.js';
import { deviceOf } from '../js/install.js';
import { judge, linksIn } from '../tools/check-links.mjs';

const PAGE = `{{recipesummary|servings = 4|time = 20 minutes}}
== Ingredients ==
=== Sauce ===
* 2 [[Cookbook:Cup|cups]] [[Cookbook:Tomato|tomatoes]]<ref>{{cite web|title=x}}</ref>
* [[File:A.jpg|thumb|A [[Cookbook:Pan|pan]]]]1 onion<script>alert(1)</script>
== Procedure ==
# Heat to {{convert|350|F|C}}.
# Cut into {{convert|1|-|2|cm}} pieces, ''gently''.
== Warnings ==
* Boil the beans first.
[[Category:Vegan recipes]]`;
const reply = (json, ok = true) => async () => ({ ok, json: async () => json });
const pageReply = (content, extra = {}) => reply({ query: { pages: [{ pageid: 7, title: 'Cookbook:Test Stew', categories: [{ title: 'Category:Vegan recipes' }], revisions: [{ slots: { main: { content } } }], ...extra }] } });

test('wiki pages become plain, complete recipes', () => {
  const d = readRecipe('Test Stew', PAGE, 7);
  assert.deepEqual(d.items, ['Sauce:', '2 cups tomatoes', '1 onionalert(1)']); // tags go, and h() escapes the rest
  assert.deepEqual(d.steps, ['Heat to 350 F.', 'Cut into 1 - 2 cm pieces, gently.']);
  assert.equal(d.warn, 'Boil the beans first.'); assert.equal(d.info, 'Serves 4. 20 minutes'); assert.match(d.from, /CC BY-SA 4\.0/);
  assert.deepEqual(clean({ dishes: [d] }).dishes[0], d, 'survives saving');
  assert.equal(readRecipe('T', '{|\n|1 cup\n|}\n== Ingredients ==\n* a\n== Procedure ==\n# b', 1), null, 'amounts in tables are not guessed');
  assert.equal(readRecipe('T', `== Ingredients ==\n* a\n== Procedure ==\n${'# step\n'.repeat(41)}`, 1), null, 'never cut off halfway');
  assert.equal(plainText('a [https://x.example label] b'), 'a label b');
});
test('only vegan pages open, and problems have a clear name', async () => {
  assert.equal((await openRecipe('Test Stew', pageReply(PAGE))).name, 'Test Stew');
  await assert.rejects(openRecipe('Test Stew', pageReply(PAGE, { categories: undefined })), /unknown/);
  await assert.rejects(openRecipe('Test Stew', pageReply('nothing here')), /unreadable/);
  await assert.rejects(openRecipe('Test Stew', reply({}, false)), /offline/);
  await assert.rejects(openRecipe('../evil?x', pageReply(PAGE)), /unknown/);
});
test('a search stays inside the vegan recipes', async () => {
  let asked;
  const names = await findRecipes('beans" OR incategory:"Meat', async (url) => { asked = new URL(url); return { ok: true, json: async () => ({ query: { search: [{ title: 'Cookbook:B' }, { title: 'Cookbook:A' }, { title: 'Cookbook:<x>' }, null] } }) }; });
  assert.equal(asked.searchParams.get('srsearch'), 'incategory:"Vegan recipes" beans or incategory meat');
  assert.deepEqual(names, ['A', 'B']);
});
test('animal ingredients in the free library are noticed', () => {
  for (const x of ['1 kg meat', '4 large eggs', '2 tbsp honey', '¼ cup ghee', '100 g clams']) assert.equal(animalWords([x]).length, 1, x);
  for (const x of ['oyster mushrooms', 'veggie butter', 'egg replacer', 'meat substitute', 'pumpkin meat']) assert.deepEqual(animalWords([x]), [], x);
  assert.equal(cleanWiki('Rice an\' Peas'), 'Rice an\' Peas'); assert.equal(cleanWiki('a/b'), ''); assert.equal(cleanDish({ name: 'x', items: ['a'], steps: ['b'] }).wiki, undefined);
});
test('first dishes are plant-based, and kitchen words are explained', () => {
  for (const d of FIRST) { assert.deepEqual(animalWords(d.items.filter((x) => !/without egg/.test(x))), [], d.id); assert.ok(d.steps.length > 5); }
  assert.deepEqual(wordsIn(['Dice the onion and simmer.']).map(([w]) => w), ['Simmer', 'Dice']);
});
test('broken and hijacked links are caught', () => {
  assert.equal(judge('https://a.org/x', 200, 'https://www.a.org/x')[0], 'ok');
  assert.equal(judge('https://doi.org/10.1/x', 200, 'https://publisher.example/x')[0], 'ok');
  assert.equal(judge('https://a.org/x', 404, 'https://a.org/x')[0], 'broken');
  assert.equal(judge('https://a.org/x', 200, 'https://casino.example/')[0], 'broken');
  assert.equal(judge('https://a.org/x', 200, 'https://a.org/')[0], 'broken');
  assert.equal(judge('http://a.org/', 200, 'http://a.org/')[0], 'broken');
  assert.equal(judge('https://a.org/x', 403, 'https://a.org/x')[0], 'unsure');
  assert.deepEqual(linksIn("url: 'https://a.org/x', `https://b.org/${id}`"), ['https://a.org/x']);
});
test('every device gets its own steps, and every file works offline', () => {
  assert.equal(deviceOf('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 5), 'ios'); assert.equal(deviceOf('Mozilla/5.0 (Macintosh)', 0), 'mac');
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 16)'), 'android'); assert.equal(deviceOf('Windows NT 10.0'), 'windows'); assert.equal(deviceOf('X11; Linux'), 'linux');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of readdirSync(new URL('../js/', import.meta.url))) assert.ok(sw.includes(`'${f.replace('.js', '')}'`), `${f} is missing in sw.js`);
});
test('peas open rewards, and older saved data keeps its days', () => {
  assert.equal(nextReward(0).id, 'play'); assert.equal(nextReward(99), null); assert.equal(justOpened(3).id, 'animals'); assert.equal(justOpened(4), null);
  assert.ok(isOpen(REWARDS[1], 3) && !isOpen(REWARDS[1], 2) && isOpen(REWARDS[1], 0, ['animals']));
  const old = { me: { id: 'aaaaaaaa', name: 'M' }, pod: { id: 'bbbbbbbb', name: 'P', challenge: { kind: 'compost', days: 7, start: '2026-12-30' }, members: { aaaaaaaa: { name: 'M', done: [0, 1] } } } };
  assert.equal(clean(old).peas, 2); assert.equal(clean({ ...old, peas: 9 }).peas, 9); assert.equal(clean({ peas: -4 }).peas, 0); assert.equal(clean(old).pod.challenge.kind, 'compost');
  for (const lang of ['en', 'de', 'nl']) { const l = writeLetter({ lang, why: '', asks: ['veg', 'cages'], name: '', topic: 'animals' }); assert.match(l.body, /2026/); assert.doesNotMatch(l.body, /VAT|Mehrwertsteuer|btw/); }
});
test('a challenge travels as a tip, and a dinner fits in a calendar', () => {
  for (const x of [{ kind: 'waste', days: 7, own: '' }, { kind: 'own', days: 14, own: 'Bake bread - 100% ours' }]) assert.deepEqual(decodeIdea(decodeURIComponent(encodeIdea(x))), x);
  for (const x of ['try-', 'try-own-7', 'try-meal-8', 'try-constructor-7', 'try-meal']) assert.equal(decodeIdea(x), null, x);
  const file = calendarFile({ id: 'aaaaaaaa', dish: 'Soup, bread; more\nX', by: 'Zoë', date: '2026-12-31', time: '23:00', area: 'é'.repeat(40) }, new Date(0));
  assert.match(file, /DTSTART:20261231T230000\r\nDTEND:20270101T010000\r\n/); assert.match(file, /SUMMARY:Soup\\, bread\\; more\\nX/);
  for (const line of file.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75);
});
test('the help guide understands everyday questions', () => {
  const top = (q) => findAnswers(q)[0]?.id;
  for (const [q, id] of [['how do i get enough protein', 'protein'], ['gas from beans', 'bloating'], ['opgeblazen buik', 'bloating'], ['what can I use instead of eggs in cake', 'eggs'], ['something on the BBQ', 'grill'], ['B12', 'b12'], ['is it expensive?', 'money'], ['I am pregnant', 'special'], ['käse', 'cheese']]) assert.equal(top(q), id, q);
  assert.deepEqual(findAnswers('how do I'), []); assert.deepEqual(findAnswers('xyzzy'), []);
  for (const g of GUIDE) { assert.ok(TOPICS[g.topic] && g.a.length); if (g.topic === 'body' && g.id !== 'cravings') assert.ok(g.src.length, `${g.id} needs a source`); }
  assert.equal(new Set(GUIDE.map((g) => g.id)).size, GUIDE.length);
  assert.deepEqual(clean({ helped: { b12: 'yes', iron: 'maybe', '<x>': 'no' } }).helped, { b12: 'yes' });
});
test('people make their own tags', () => {
  assert.deepEqual(cleanTags(' #Mexican, mexican ,For a crowd,, <b>'), ['mexican', 'for a crowd', '<b>']); assert.equal(cleanTags('a,b,c,d,e,f,g,h,i,j').length, 8);
  const d = cleanDish({ name: 'x', items: ['a'], steps: ['b'], tags: 'raw, Asian' }); assert.deepEqual(d.tags, ['raw', 'asian']); assert.deepEqual(cleanDish(d).tags, d.tags); assert.deepEqual(cleanDish({ name: 'x', items: ['a'], steps: ['b'] }).tags, []);
});

test('every line has all three languages, with the same marks', () => {
  const seen = new Set(), marks = (s) => (s.match(/#|\{\d?\}|<\/?\d>/g) ?? []).map((m) => m.replace(/\d(?=\})/, '')).sort().join(' ');
  for (const b of BLOCKS) {
    assert.equal(b.length, 3, b.join(' | ')); assert.ok(b.every((x) => x.trim()), b[0]); assert.ok(!seen.has(b[0]), `twice: ${b[0]}`); seen.add(b[0]);
    for (const t of b.slice(1)) assert.equal(marks(t), marks(b[0]), t);
  }
});
test('sentences with names and numbers are translated too', () => {
  setLanguage('nl'); assert.equal(tr('Low cost, in season, 30 min, one pot'), 'Goedkoop, in het seizoen, 30 min, één pan'); assert.equal(tr('December: kale, leeks.'), 'December: boerenkool, prei.'); assert.equal(tr('Hello Mira, good to see you'), 'Hallo Mira, fijn dat je er bent');
  setLanguage('de'); assert.equal(tr('3 answers'), '3 Antworten'); setLanguage('en'); assert.equal(tr('Today'), 'Today');
});
test('every recipe, fact and answer can be read in Dutch and German', async () => {
  const c = await import('../js/content.js'), l = await import('../js/learn.js'), { GUIDE, findAnswers } = await import('../js/guide.js');
  const all = [c.RECIPES.flatMap((r) => [r.name, r.allergens, ...r.steps, ...r.items.map((i) => i[2])]), c.SWAPS.flatMap((s) => [s.name, s.title, s.allergens, ...s.s.flat()]), c.FACTS.flatMap((f) => [f.t, f.k]), l.FIRST.flatMap((f) => [f.name, f.info, f.learn, ...f.items, ...f.steps]), l.WORDS.flatMap((w) => [w[1], w[2]]), l.HELP.flatMap((x) => [x[0], x[1]]), l.ART, GUIDE.flatMap((g) => [g.q, ...g.a])].flat().filter(Boolean);
  const digits = (s) => (s.match(/\d+/g) ?? []).sort().join(' ');
  for (const lang of ['nl', 'de']) { setLanguage(lang); for (const x of all) { const said = tr(x, false); assert.ok(BLOCKS.some((b) => b[0] === x), `not translated: ${x}`); assert.equal(digits(said), digits(x), `other numbers: ${said}`); } }
  setLanguage('nl'); assert.equal(findAnswers('hoe krijg ik genoeg ijzer')[0].id, GUIDE.find((g) => /iron/.test(g.q)).id); assert.equal(tr('1 tin chickpeas'), '1 blik kikkererwten'); setLanguage('en');
});
test('the food guide is whole: every word leads somewhere, in three languages', async () => {
  const f = await import('../js/food.js'), full = (row, n) => assert.ok(row.length === n && row.every((x) => x.trim()), JSON.stringify(row));
  assert.equal(new Set(f.ALL.map((x) => x.id)).size, f.ALL.length); for (const x of [...f.ALL, ...f.TOOLS]) { full(x.name, 3); full(x.tip, 3); } assert.equal(new Set(f.TOOLS.map((x) => x.id)).size, f.TOOLS.length);
  for (const c of [...f.COMBOS, ...f.IDEAS.map((m) => m.list)]) for (const x of c) assert.ok(!x.missing, x.missing);
  assert.equal(new Set(f.IDEAS.map((m) => m.list.map((x) => x.id).sort().join())).size, f.IDEAS.length, 'every meal once'); assert.equal(new Set(f.COMBOS.map((c) => c.map((x) => x.id).sort().join())).size, f.COMBOS.length, 'every pair once');
  for (const g of f.WORLD) for (const d of g.list) { assert.match(d.land, /^[A-Z]{2}$/); full(d.what, 3); } for (const g of f.SWAPS) for (const s of g.list) { full(s.from, 3); full(s.to, 3); }
  for (const s of f.SAY) full(s.list, 4); for (const l of ['en', 'nl', 'de']) assert.ok(f.SAY.some((s) => s.lang === l));
});
test('meal ideas leave out what someone is allergic to', async () => {
  const { mealsFor, holds, food } = await import('../js/food.js');
  for (const k of ['nuts', 'soy', 'gluten', 'sesame']) { const l = mealsFor({ avoid: [k] }); assert.ok(l.length > 40, k); for (const m of l) assert.ok(!holds(m.list).includes(k)); }
  const is = (id, ...want) => assert.deepEqual(holds([food(id)]).sort(), want.sort(), id); is('peanut-butter', 'nuts'); is('soy-sauce', 'soy', 'gluten'); is('hummus', 'sesame'); is('tamarind'); is('nutmeg'); is('coconut-milk'); is('chickpea-flour'); is('rice-noodles');
  assert.ok(mealsFor({ words: 'kikkererwten spinazie' }).length > 2); assert.ok(mealsFor({ with: 'pumpkin' }).every((m) => m.list.some((x) => x.id === 'pumpkin')));
});
test('storage, seasons, shop names, sauces and quick fixes are complete', async () => {
  const f = await import('../js/food.js'), { LISTS, weekOf } = await import('../js/ideas.js'), full = (l, n) => { assert.equal(l.length, n, l.join('|')); for (const x of l) assert.ok(x?.trim() && x === x.trim(), l.join('|')); };
  for (const x of f.ALL) { const s = f.SHELVES.get(x.id); assert.ok(s, x.id); full(Object.values(s.shop), 8); for (const m of [s.nw, s.south]) assert.ok(!m || (m.from >= 1 && m.from <= 12 && m.to >= 1 && m.to <= 12), x.id); } assert.equal(f.SHELVES.size, f.ALL.length); assert.equal(f.PLACES.flatMap((p) => p.list).length, f.ALL.length); for (const p of f.PLACES) full(p.name, 3);
  const has = (id, m) => f.ripe(f.food(id), m); assert.deepEqual([has('kale', 1), has('kale', 6), has('strawberry', 6), has('strawberry', 12), has('banana', 6)], [true, false, true, false, false], 'winter runs over the new year');
  const sauces = f.SAUCE_KINDS.flatMap((k) => k.list); assert.equal(new Set(sauces.map((s) => s.id)).size, sauces.length); for (const s of sauces) { full(s.name, 3); for (const x of s.list) assert.ok(!x.missing, x.missing); } assert.ok(f.holds(sauces.find((s) => s.id === 'peanut-sauce').list).includes('nuts'));
  for (const g of f.FIXES) for (const x of g.list) { full(x.from, 3); full(x.to, 3); } const dishes = f.WORLD.flatMap((g) => g.list.map((d) => d.land + d.name)); assert.equal(new Set(dishes).size, dishes.length); assert.equal(new Set(f.MEAL_KINDS.map((k) => k.id)).size, f.MEAL_KINDS.length);
  const weeks = LISTS.find((g) => g.id === 'week').list; assert.equal(weeks.length, 52); assert.deepEqual([weekOf('2027-01-01'), weekOf('2027-01-08'), weekOf('2028-12-31')], [0, 1, 51]); assert.match(weeks[weekOf('2027-11-01')][0], /World Vegan Day/); assert.match(weeks[weekOf('2027-10-16')][0], /World food day/);
});
test('facts per ingredient are complete, and what we count with is right', async () => {
  const f = await import('../js/facts.js'), g = await import('../js/food.js'), ids = (l) => l.map((x) => x.id), known = (l) => l.every((x) => g.food(x)), codes = (l) => l.map(([k]) => k);
  assert.equal(g.FACT.size, g.ALL.length); for (const x of g.ALL) { const a = g.FACT.get(x.id); assert.ok(a, x.id); assert.ok(codes(f.SHELVES_IN_SHOP).includes(a.shelf) && 'bmvstkf'.includes(a.role) && codes(f.COLOURS).includes(a.colour) && 'ybcn'.includes(a.freeze), x.id); assert.ok([...a.taste].every((t) => codes(f.TASTES).includes(t)) && [...a.ways].every((t) => codes(f.WAYS).includes(t)), x.id); assert.ok(a.swaps.length && known(a.swaps) && !a.swaps.includes(x.id), x.id); for (const [w, n] of a.mins) assert.ok(a.ways.includes(w) && n > 0 && n < 200, x.id); }
  for (const x of ['kidney-beans', 'cassava', 'elderberry', 'green-beans', 'yam']) assert.ok(f.COOK_WELL.has(x) && !g.FACT.get(x).ways.includes('r'), x);
  for (const d of g.WORLD.flatMap((x) => x.list)) { assert.ok(d.list.length && known(ids(d.list)), d.name); } assert.equal(new Set(g.WORLD.flatMap((x) => x.list).map((d) => d.id)).size, 260); for (const s of g.SAUCE_KINDS.filter((k) => k.id !== 'mix').flatMap((k) => k.list)) assert.ok(s.with.length && known(ids(s.with)), s.id);
  for (const [w, id] of [['Eggplant', 'aubergine'], ['garbanzo beans', 'chickpeas'], ['kikærter', 'chickpeas'], ['Tomaten', 'tomato'], ['ZUCCHINI', 'courgette'], ['ziemniak', 'potato']]) assert.equal(f.findFood(w)?.id, id, w); assert.equal(f.findFood('unicorn'), null); assert.equal(f.findFood(''), null);
  assert.equal(f.round(f.toGrams(g.food('flour'), 2, 'cup')), 250); assert.equal(f.toGrams(g.food('onion'), 2, 'piece'), 260); assert.equal(f.toGrams(g.food('saffron'), 1, 'cup'), null); assert.equal(f.toGrams(g.food('flour'), NaN, 'cup'), null);
  assert.ok(g.ripe(g.food('strawberry'), 12, 'sh') && g.ripe(g.food('strawberry'), 4, 'south') && !g.ripe(g.food('strawberry'), 4, 'nw') && !g.ripe(g.food('strawberry'), 6, 'other'));
});
test('meals from what you have, with swaps, without what you leave out', async () => {
  const f = await import('../js/facts.js'), g = await import('../js/food.js'), found = f.mealsFrom(['chickpeas', 'spinach', 'rice']); assert.ok(found.length); assert.deepEqual(f.mealsFrom([]), []);
  for (let i = 1; i < found.length; i++) assert.ok(found[i - 1].missing.length <= found[i].missing.length); const s = f.mealsFrom(['chickpeas', 'spinach', 'rice'], { max: 9999 }).find((x) => x.instead.length); assert.ok(g.FACT.get(s.instead[0][0].id).swaps.includes(s.instead[0][1].id));
  for (const x of ['nuts', 'soy', 'gluten', 'sesame', 'mustard', 'celery', 'lupin', 'sulphites']) { for (const { m } of f.mealsFrom(['rice', 'bread', 'firm-tofu', 'walnut'], { avoid: [x], max: 9999 })) assert.ok(!g.holds(m.list).includes(x)); for (let i = 0; i < 30; i++) { const b = f.buildMeal({ avoid: [x] }); assert.ok(!g.holds([...b.list, ...b.sauce.list]).includes(x), x); assert.equal(new Set(b.list).size, b.list.length); assert.ok(b.list.length >= 5); } }
  const kale = g.food('kale'), b = f.buildMeal({ keep: [kale], colour: 'g' }); assert.ok(b.list.includes(kale)); const buy = f.bestToBuy(['chickpeas', 'rice']); assert.ok(buy.length && buy[0].n >= buy.at(-1).n && !['chickpeas', 'rice'].includes(buy[0].f.id));
  const t = f.balance([g.food('red-lentils'), g.food('coconut-milk')]); assert.ok(t.lacks.some((x) => x.taste === 'Sour')); assert.ok(!t.lacks.some((x) => x.taste === 'Creamy or rich'));
});
test('the shopping list adds up, follows the shop and survives saving', async () => {
  const f = await import('../js/facts.js'), g = await import('../js/food.js'); let b = f.addTo([], [{ id: 'onion', n: 100 }, { id: 'rice', n: 150 }]); b = f.addTo(b, [{ id: 'onion', n: 100 }, { id: 'own-soap', own: 'Soap' }]); assert.deepEqual(b.map((x) => x.n), [200, 150, 0]);
  b[0].done = true; b = f.addTo(b, [{ id: 'onion', n: 50 }]); assert.deepEqual([b[0].n, b[0].done], [50, false]); assert.deepEqual(f.byShelf(b).map((x) => x.title), ['Fruit, vegetables and herbs', 'Pasta, grains and beans', 'Other things']); assert.equal(f.forPeople(g.food('rice'), 4), 300); assert.equal(f.forPeople(g.food('cumin'), 4), 0);
  assert.deepEqual(clean({ basket: [{ ...b[0], price: 250, star: true, shop: 'Market', note: '2 bags' }] }).basket[0].price, 250); assert.deepEqual(f.byShelf(b, ['x', 'd']).map((x) => x.k), ['x', 'd', 'v']); assert.deepEqual(clean({ basket: b, have: ['rice'], leave: ['nuts', 'x'] }).basket, b); const bad = clean({ basket: [{ id: '<b>' }, { id: 'onion', n: -5, own: 3 }, { id: 'onion' }, { id: 'own-x' }, null], have: 'x', leave: [{}] }); assert.deepEqual([bad.basket, bad.have, bad.leave], [[{ id: 'onion', own: '', n: 0, done: false, note: '', price: 0, star: false, shop: '' }], [], []]);
});
test('one search finds everything, in every language', async () => {
  const { searchAll } = await import('../js/facts.js'), kinds = (q, l) => new Set(searchAll(q, l).map((x) => x.kind)); assert.equal(searchAll('eggplant', 'en')[0].to, 'food-aubergine'); assert.equal(searchAll('boerenkool', 'nl')[0].to, 'food-kale'); assert.ok(kinds('lentil', 'en').size >= 4); assert.deepEqual(searchAll('a', 'en'), []); assert.deepEqual(searchAll('zzqx', 'en'), []);
});
