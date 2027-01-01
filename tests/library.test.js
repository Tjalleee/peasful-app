import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCKS } from '../js/languages.js';
import { setLanguage, tr } from '../js/words.js';
import { readFileSync, readdirSync } from 'node:fs';
import { findRecipes, openRecipe, plainText, readRecipe } from '../js/library.js';
import { animalWords, cleanDish, cleanTags, cleanWiki } from '../js/cookbook.js';
import { clean } from '../js/store.js';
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
  assert.equal(nextReward(0).id, 'animals'); assert.equal(nextReward(99), null); assert.equal(justOpened(3).id, 'animals'); assert.equal(justOpened(4), null);
  assert.ok(isOpen(REWARDS[0], 3) && !isOpen(REWARDS[0], 2) && isOpen(REWARDS[0], 0, ['animals']));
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
  for (const [q, id] of [['how do i get enough protein', 'protein'], ['gas from beans', 'bloating'], ['opgeblazen buik', 'bloating'], ['instead of milk in coffee', 'milk'], ['B12', 'b12'], ['I am pregnant', 'special']]) assert.equal(top(q), id, q);
  assert.deepEqual(findAnswers('how do I'), []); assert.deepEqual(findAnswers('xyzzy'), []);
  for (const g of GUIDE) { assert.ok(TOPICS[g.topic] && g.a.length); assert.ok(g.src.length, `${g.id} needs a source`); }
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
  setLanguage('nl'); assert.equal(tr('12 votes'), '12 stemmen'); assert.equal(tr('Hello Mira, good to see you'), 'Hallo Mira, fijn dat je er bent');
  setLanguage('de'); assert.equal(tr('3 answers'), '3 Antworten'); setLanguage('en'); assert.equal(tr('Today'), 'Today');
});
test('every fact and answer can be read in Dutch and German', async () => {
  const c = await import('../js/content.js'), { GUIDE, findAnswers } = await import('../js/guide.js');
  const all = [c.FACTS.flatMap((f) => [f.t, f.k]), GUIDE.flatMap((g) => [g.q, ...g.a])].flat().filter(Boolean);
  const digits = (s) => (s.match(/\d+/g) ?? []).sort().join(' ');
  for (const lang of ['nl', 'de']) { setLanguage(lang); for (const x of all) { const said = tr(x, false); assert.ok(BLOCKS.some((b) => b[0] === x), `not translated: ${x}`); assert.equal(digits(said), digits(x), `other numbers: ${said}`); } }
  setLanguage('nl'); assert.equal(findAnswers('hoe krijg ik genoeg ijzer')[0].id, GUIDE.find((g) => /iron/.test(g.q)).id); setLanguage('en');
});
test('the shopping list adds up, follows the shop and survives saving', async () => {
  const f = await import('../js/facts.js'), g = await import('../js/food.js'); let b = f.addTo([], [{ id: 'onion', n: 100 }, { id: 'rice', n: 150 }]); b = f.addTo(b, [{ id: 'onion', n: 100 }, { id: 'own-soap', own: 'Soap' }]); assert.deepEqual(b.map((x) => x.n), [200, 150, 0]);
  b[0].done = true; b = f.addTo(b, [{ id: 'onion', n: 50 }]); assert.deepEqual([b[0].n, b[0].done], [50, false]); assert.deepEqual(f.byShelf(b).map((x) => x.title), ['Fruit, vegetables and herbs', 'Pasta, grains and beans', 'Other things']);
  assert.deepEqual(clean({ basket: [{ ...b[0], price: 250, star: true, shop: 'Market', note: '2 bags' }] }).basket[0].price, 250); assert.deepEqual(f.byShelf(b, ['x', 'd']).map((x) => x.k), ['x', 'd', 'v']); assert.deepEqual(clean({ basket: b, have: ['rice'], leave: ['nuts', 'x'] }).basket, b); const bad = clean({ basket: [{ id: '<b>' }, { id: 'onion', n: -5, own: 3 }, { id: 'onion' }, { id: 'own-x' }, null], have: 'x', leave: [{}] }); assert.deepEqual([bad.basket, bad.have, bad.leave], [[{ id: 'onion', own: '', n: 0, done: false, note: '', price: 0, star: false, shop: '' }], [], []]);
});

test('what we know about ingredients is whole: names, shelves and allergens', async () => {
  const f = await import('../js/facts.js'), g = await import('../js/food.js'), full = (row, n) => assert.ok(row.length === n && row.every((x) => x?.trim()), JSON.stringify(row));
  assert.equal(new Set(g.ALL.map((x) => x.id)).size, g.ALL.length); assert.equal(g.FACT.size, g.ALL.length); assert.equal(g.SHELVES.size, g.ALL.length);
  for (const x of g.ALL) { full(x.name, 3); full(Object.values(g.SHELVES.get(x.id).shop), 8); assert.ok(f.SHELVES_IN_SHOP.some(([k]) => k === g.FACT.get(x.id).shelf), x.id); assert.deepEqual(x.tip, ['', '', ''], 'we give no advice of our own'); }
  for (const [w, id] of [['Eggplant', 'aubergine'], ['garbanzo beans', 'chickpeas'], ['kikærter', 'chickpeas'], ['Tomaten', 'tomato'], ['ZUCCHINI', 'courgette'], ['ziemniak', 'potato']]) assert.equal(f.findFood(w)?.id, id, w); assert.equal(f.findFood('unicorn'), null); assert.equal(f.findFood(''), null);
  const is = (id, ...want) => assert.deepEqual(g.holds([g.food(id)]).sort(), want.sort(), id); is('peanut-butter', 'nuts'); is('soy-sauce', 'soy', 'gluten'); is('hummus', 'sesame'); is('tamarind'); is('nutmeg'); is('coconut-milk'); is('chickpea-flour'); is('rice-noodles');
});
