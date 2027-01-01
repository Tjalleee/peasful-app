import test from 'node:test';
import assert from 'node:assert/strict';
import { LEFT_OUT, PLANTS, SAFE, SOURCES } from '../js/wild.js';
import { PORTIONS } from '../js/health.js';
import { GUIDE, findAnswers } from '../js/guide.js';
import { food } from '../js/food.js';
import { readFileSync, readdirSync } from 'node:fs';
import { ALL_SOURCES } from '../js/sources.js';
import { linksIn } from '../tools/check-links.mjs';
import { PLANT_SOURCES } from '../js/wild.js';

const whole = (r, id) => assert.ok(r.length === 3 && r.every((x) => x.trim()) && r.es.trim() && r.fr.trim(), id);
test('every wild plant says how to know it and what looks like it, in every language', () => {
  assert.equal(PLANTS.length, 8); assert.equal(SAFE.length, 8); assert.match(SAFE[0][0], /not completely sure/);
  for (const p of PLANTS) { for (const k of ['name', 'know', 'double', 'pick', 'watch']) whole(p[k], `${p.id} ${k}`); assert.ok(p.from >= 1 && p.to <= 12 && p.from <= p.to); }
  for (const p of [...LEFT_OUT.flatMap((x) => [x.name, x.why]), ...SAFE]) whole(p, 'rule'); for (const [, u] of SOURCES) assert.match(u, /^https:/);
});
test('nothing that people die of, and nothing that is unsafe raw', () => {
  const text = [...PLANTS.map((p) => p.name[0])].join(' ').toLowerCase();
  assert.ok(!/mushroom|wild garlic|ramson|elder|carrot|parsnip|parsley root|hogweed|angelica|bilberr|sorrel/.test(text), text);
  assert.match(PLANTS.find((p) => p.id === 'chestnut').double[0], /horse chestnut is poisonous/i);
});
test('health answers have a source and say what is against us too', () => {
  const top = (q) => findAnswers(q)[0]?.id; for (const [q, id] of [['is vegan food healthy', 'healthy'], ['build muscle', 'sport'], ['soy hormones', 'soy'], ['my grandmother is old', 'older'], ['are fake meat burgers ok', 'substitutes']]) assert.equal(top(q), id, q);
  const say = (id) => GUIDE.find((g) => g.id === id).a.join(' '); assert.match(say('healthy'), /stroke/); assert.match(say('older'), /lost muscle/); assert.match(say('calcium'), /broke bones more often/); assert.match(say('healthy'), /B12/);
  for (const [id, g, n] of PORTIONS) { assert.ok(food(id), id); assert.ok(n > 0 && n < g / 3); }
});
test('every link in the app is a named source, or a place to go', () => {
  const goes = /^https:\/\/(github\.com|creativecommons\.org|www\.openstreetmap\.org|www\.happycow\.net|world\.openfoodfacts\.org|veganuary\.com|www\.vegansociety\.com|www\.tweedekamer\.nl|www\.bundestag\.de|www\.europarl\.europa\.eu)\//;
  const dir = new URL('../js/', import.meta.url), used = readdirSync(dir).filter((f) => f.endsWith('.js') && !f.startsWith('recipes-')).flatMap((f) => linksIn(readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual([...new Set(used)].filter((u) => !goes.test(u) && !ALL_SOURCES.has(u)), []); for (const p of PLANTS) assert.ok(PLANT_SOURCES[p.id]?.length, p.id);
});
test('we name who we learned from, and every link leads somewhere', async () => {
  const { LEARNED, JOBS } = await import('../js/learned.js'), { LIST } = await import('../js/plans.js'), { SCREENS } = await import('../js/who.js'), { EVENTS } = await import('../server/api.mjs');
  const there = (to) => (to.startsWith('plan-') ? LIST.some((p) => p.id === to.slice(5)) : Object.hasOwn(SCREENS, to));
  for (const x of LEARNED) { assert.match(x.src, /^https:/); whole(x.does, x.who); whole(x.made, x.who); assert.ok(there(x.to), x.to); } for (const [, , min, to] of JOBS) { assert.ok(min > 0); assert.ok(there(to), to); } assert.ok(EVENTS.includes('left') && EVENTS.includes('animals'));
});

test('every recipe is made by people, free to share, and from plants', async () => {
  const { RECIPES, LICENCES, MAKERS, loadRecipes, pageOf } = await import('../js/recipes.js'), { food, holdsIn } = await import('../js/food.js'), { LABEL_WORDS } = await import('../js/kitchen-data.js'); await loadRecipes();
  assert.ok(RECIPES.length >= 500, `${RECIPES.length} recipes`); assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  // Words that look like animals and are not, read one by one on 1 January 2027: shapes, tools, plant milks and vegan versions.
  const fine = /(?:lait|cr[eè]me)s? (?:ou cr[eè]me )?(?:de |d['’])?(?:coco|noix de coco|amandes?|soja|riz|[ée]peautre|v[ée]g[ée]tal)|beurre d['’]arachide|beurre de cacahu[eè]tes|avec son lait|hachoir à viande|sans [œo]e?uf|(?:soy|rice|coconut|plant|vegan|non-dairy) (?:milk|butter)|peanut butter|pflanzenmilch|vegane[rmn]? (?:streu)?k[äa]se|ei-ersatz/gi;
  for (const r of RECIPES) {
    assert.ok(r.name && r.items.length >= 2 && r.steps.length && r.items.every((x) => x.trim()) && r.steps.every((x) => x.trim()), r.id); assert.match(r.id, new RegExp(`^${r.lang}-[a-z0-9-]{2,57}$`));
    assert.ok(LICENCES[r.lic] && MAKERS[r.src], r.id); assert.match(pageOf(r), /^https:\/\//); assert.ok(r.votes >= 0 && r.serves >= 0 && r.min >= 0 && r.foods.every((x) => food(x)), r.id);
    for (const line of r.items) assert.doesNotMatch(line.replace(fine, ''), /(?<![\p{L}-])(?:lait|beurre|[œo]e?ufs?|fromage|parmesan|miel|yaourt|viande|poulet|poisson|jambon|lard|milk|butter(?!nut| beans?)|cheese|eggs?|honey|chicken|beef|pork|fish|anchov\w*|gelatine?|milch|k[äa]se|eier|honig|sahne|fleisch)(?![\p{L}])/iu, `${r.id}: ${line}`);
  }
  // The allergens people look for most, checked against the words on the page.
  for (const [a, w] of Object.entries(LABEL_WORDS)) { const re = new RegExp(`(?<![\\p{L}])(?:${w})(?![\\p{L}])`, 'iu'); for (const r of RECIPES) if (r.items.some((x) => re.test(x.replace(/gluten-?free|sans gluten|glutenfrei/gi, '')))) assert.ok(holdsIn(r).includes(a), `${r.id} ${a}: ${r.items.find((x) => re.test(x))}`); }
  const { LOVED, KINDS } = await import('../js/loved-data.js'); for (const [name, by, stars, votes, url, lang, kind] of LOVED) { assert.ok(name && by && KINDS[kind] && ALL_SOURCES.has(url), name); assert.ok(stars >= 4.9 && stars <= 5 && votes >= (lang === 'en' ? 100 : 30), name); }
});
test('nothing that AI wrote about cooking comes back', () => {
  const files = readdirSync(new URL('../js/', import.meta.url)); for (const f of ['cook-data', 'world-cook', 'more-data', 'meals-data', 'ideas', 'ideas-more', 'checks-data', 'learn']) assert.ok(!files.includes(`${f}.js`), f);
});
test('one search finds recipes in every language by the names you know, and leaves allergies out', async () => {
  const { createLoved } = await import('../js/loved.js'), { loadRecipes } = await import('../js/recipes.js'), { food, holdsIn, words } = await import('../js/food.js'); await loadRecipes(); const id = (x) => x, nl = { 'Lentil soup': 'Linzensoep' }; let avoid = [];
  const { find } = createLoved({ h: id, press: id, ui: {}, locale: () => 'nl', tr: (x) => nl[x] ?? x, recipeCard: id, fits: (r) => !holdsIn(r).some((x) => avoid.includes(x)), names: (l) => l.flatMap((x) => words(food(x))) });
  assert.ok(find('linzensoep').liked.some((x) => x[0] === 'Best Lentil Soup')); const l = find('linzen').own; assert.ok(l.some((r) => r.lang === 'fr') && l.some((r) => r.lang === 'en') && l.some((r) => r.lang === 'de'), 'a Dutch word finds all three'); assert.ok(find('puree').own.length && find('purée').own.length === find('puree').own.length);
  avoid = ['soy']; assert.ok(find('tofu').own.every((r) => !holdsIn(r).includes('soy'))); const none = find('zzzz'); assert.equal(none.own.length + none.liked.length, 0);
});

test('seasons and storage come from a source, and only speak of things we know', async () => {
  const { CALENDAR, CLIMATES, KEEPS, guessClimate, inSeason, seasonOf, seasonRecipes, timeOf } = await import('../js/season.js'), { food } = await import('../js/food.js'), { loadRecipes } = await import('../js/recipes.js'); await loadRecipes();
  assert.equal(CALENDAR.size, 12); for (const l of CALENDAR.values()) { assert.ok(l.length > 3); for (const x of l) assert.ok(food(x), x); } assert.deepEqual([12, 2, 3, 6, 11].map(seasonOf), ['winter', 'winter', 'spring', 'summer', 'autumn']);
  for (const [id, k] of KEEPS) { assert.ok(food(id), id); assert.ok(Object.values(k).some(Boolean), id); for (const v of Object.values(k)) assert.ok(!v || v === 'ripe' || v === 'no' || timeOf(v, 'en-GB'), `${id} ${v}`); }
  assert.equal(timeOf('1-2w', 'nl-NL'), '1-2 weken'); assert.equal(timeOf('1m', 'en-GB'), '1 month'); assert.equal(KEEPS.get('potato').cold, 'no');
  assert.deepEqual(['Europe/Copenhagen', 'Europe/Berlin', 'Europe/Rome', 'Asia/Tokyo'].map(guessClimate), ['sea', 'land', 'south', '']); assert.ok(inSeason('sea', 1).includes('kale')); assert.deepEqual(inSeason('', 1), []);
  for (const c of Object.keys(CLIMATES)) for (const m of [1, 4, 7, 10]) assert.ok(seasonRecipes(inSeason(c, m)).length >= 6, `${c} ${m}`);
});
test('a dish someone loves leads to real recipes, in five languages', async () => {
  const { DISHES, closest } = await import('../js/swap.js'), { byId, loadRecipes } = await import('../js/recipes.js'), { food, holdsIn, words } = await import('../js/food.js'); await loadRecipes(); const names = (l) => l.flatMap((x) => words(food(x))), first = (q) => closest(q, names)[0]?.id;
  for (const d of DISHES) { for (const id of d.ids) assert.ok(byId(id), id); for (const n of [...d.name, d.name.es, d.name.fr]) assert.ok(n && closest(n, names).some((r) => d.ids.includes(r.id)), n); }
  for (const [q, id] of [['lasagne met gehakt', 'fr-lasagnes-au-tofu'], ['Roerei met spek', 'en-tofu-scramble-ii'], ['ei', 'en-tofu-scramble-ii'], ['Hähnchen', 'de-schnelles-pilz-frikassee'], ['wafels', 'de-waffeln']]) assert.equal(first(q), id, q);
  assert.ok(closest('kip met kikkererwten', names).some((r) => r.foods.includes('chickpeas'))); assert.deepEqual(closest('zzzz', names), []); assert.deepEqual(closest('', names), []); assert.ok(!closest('reis', names).some((r) => r.id === 'en-tofu-scramble-ii'), 'rice is not an egg');
  assert.ok(closest('burger', names, (r) => !holdsIn(r).includes('soy')).every((r) => !holdsIn(r).includes('soy')));
});

test('the twenty challenges fit in an invitation, in five languages', async () => {
  const { FUN, goalOf } = await import('../js/fun.js'), { LENGTHS, cleanChallenge } = await import('../js/challenge.js'), all = FUN.flatMap((g) => g.list); assert.equal(all.length, 20);
  for (const g of FUN) for (const l of ['en', 'nl', 'de', 'es', 'fr']) { assert.ok(goalOf({ goal: g.name }, l)); for (const x of g.list) { const own = goalOf(x, l); assert.ok(own && own.length <= 60, own); assert.ok(LENGTHS.includes(x.days)); assert.equal(cleanChallenge({ kind: 'own', own, days: x.days, start: '2027-01-02' })?.own, own); } }
});
