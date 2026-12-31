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
  const top = (q) => findAnswers(q)[0]?.id; for (const [q, id] of [['is vegan food healthy', 'healthy'], ['build muscle', 'sport'], ['soy hormones', 'soy'], ['my grandmother is old', 'older'], ['are fake meat burgers ok', 'substitutes'], ['my mother is worried', 'worried']]) assert.equal(top(q), id, q);
  const say = (id) => GUIDE.find((g) => g.id === id).a.join(' '); assert.match(say('healthy'), /stroke/); assert.match(say('older'), /lost muscle/); assert.match(say('calcium'), /broke bones more often/); assert.match(say('healthy'), /B12/);
  for (const [id, g, n] of PORTIONS) { assert.ok(food(id), id); assert.ok(n > 0 && n < g / 3); }
});
test('every link in the app is a named source, or a place to go', () => {
  const goes = /^https:\/\/(github\.com|creativecommons\.org|www\.openstreetmap\.org|www\.happycow\.net|world\.openfoodfacts\.org|veganuary\.com|www\.vegansociety\.com|www\.tweedekamer\.nl|www\.bundestag\.de|www\.europarl\.europa\.eu)\//;
  const dir = new URL('../js/', import.meta.url), used = readdirSync(dir).filter((f) => f.endsWith('.js')).flatMap((f) => linksIn(readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual([...new Set(used)].filter((u) => !goes.test(u) && !ALL_SOURCES.has(u)), []); for (const p of PLANTS) assert.ok(PLANT_SOURCES[p.id]?.length, p.id);
});
test('we name who we learned from, and every link leads somewhere', async () => {
  const { LEARNED, JOBS } = await import('../js/learned.js'), { LIST } = await import('../js/plans.js'), { SCREENS } = await import('../js/who.js'), { EVENTS } = await import('../server/api.mjs');
  const there = (to) => (to.startsWith('plan-') ? LIST.some((p) => p.id === to.slice(5)) : Object.hasOwn(SCREENS, to));
  for (const x of LEARNED) { assert.match(x.src, /^https:/); whole(x.does, x.who); whole(x.made, x.who); assert.ok(there(x.to), x.to); } for (const [, , min, to] of JOBS) { assert.ok(min > 0); assert.ok(there(to), to); } assert.ok(EVENTS.includes('left') && EVENTS.includes('animals'));
});
test('recipes with a rating name their maker, their licence holds and they come first', async () => {
  const { RATED, LOVED, KINDS, ratedPage } = await import('../js/loved-data.js'), { RECIPES } = await import('../js/content.js'), { ALL_SOURCES } = await import('../js/sources.js'), { rank } = await import('../js/planner.js');
  assert.deepEqual(RECIPES, RATED, 'no recipe without a maker and a rating'); assert.ok(!readdirSync(new URL('../js/', import.meta.url)).some((f) => /cook-data|world-cook/.test(f))); assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  for (const r of RATED) {
    const [stars, votes, who, page] = r.rated; assert.ok(stars >= 3.5 && stars <= 5 && votes >= 40, r.id); assert.match(page, /^[a-z0-9-]+$/); assert.ok(ALL_SOURCES.has(ratedPage(r)));
    assert.match(who, /^(USDA|National|Centers for Disease)/, `${r.id}: only works of the US government itself are free`);
    if (r.items.some((i) => /^dried .*beans/.test(i[2]))) assert.match(r.steps.join(' '), /overnight.*Throw that water away.*boil hard for 30 minutes/, r.id);
  }
  for (const [name, by, stars, votes, url, lang, kind] of LOVED) { assert.ok(name && by && KINDS[kind] && ALL_SOURCES.has(url), name); assert.ok(stars >= 4.9 && stars <= 5 && votes >= (lang === 'en' ? 100 : 30), name); }
  const [first] = rank({ wants: [], avoid: [], month: 11, region: 'other' }, () => 0); assert.ok(first.rated);
  assert.ok(!rank({ wants: [], avoid: [], month: 5, region: 'nw' }).some((r) => r.tags.includes('side')));
});
test('one search finds recipes everywhere, in your own language, and leaves allergies out', async () => {
  const { createLoved } = await import('../js/loved.js'), id = (x) => x, nl = { 'Lentil soup': 'Linzensoep' }; let avoid = [];
  const { find } = createLoved({ h: id, press: id, ui: {}, locale: () => 'nl', tr: (x) => nl[x] ?? x, recipeCard: id, leave: () => avoid, fits: (r, a) => !r.has.some((x) => a.includes(x)) });
  assert.ok(find('linzensoep').liked.some((x) => x[0] === 'Best Lentil Soup')); assert.ok(find('beans').own.length); assert.ok(find('rice tofu').own.some((r) => r.id === 'crusty-rice'));
  avoid = ['soy']; assert.ok(!find('tofu').own.some((r) => r.has.includes('soy'))); const none = find('zzzz'); assert.equal(none.own.length + none.liked.length, 0);
});
