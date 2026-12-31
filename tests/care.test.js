import test from 'node:test';
import assert from 'node:assert/strict';
import { LEFT_OUT, PLANTS, SAFE, SOURCES, plantsIn } from '../js/wild.js';
import { COOKED, WILD, recipeOf } from '../js/world-cook.js';
import { PORTIONS, PROTEIN, filling } from '../js/health.js';
import { GUIDE, findAnswers } from '../js/guide.js';
import { food } from '../js/food.js';
import { readFileSync, readdirSync } from 'node:fs';
import { ALL_SOURCES } from '../js/sources.js';
import { BEANS } from '../js/facts.js';
import { linksIn } from '../tools/check-links.mjs';
import { PLANT_SOURCES } from '../js/wild.js';

const whole = (r, id) => assert.ok(r.length === 3 && r.every((x) => x.trim()) && r.es.trim() && r.fr.trim(), id);
test('every wild plant says how to know it and what looks like it, in every language', () => {
  assert.equal(PLANTS.length, 8); assert.equal(SAFE.length, 8); assert.match(SAFE[0][0], /not completely sure/);
  for (const p of PLANTS) { for (const k of ['name', 'know', 'double', 'pick', 'watch']) whole(p[k], `${p.id} ${k}`); assert.ok(p.from >= 1 && p.to <= 12 && p.from <= p.to); }
  for (const p of [...LEFT_OUT.flatMap((x) => [x.name, x.why]), ...SAFE]) whole(p, 'rule'); for (const [, u] of SOURCES) assert.match(u, /^https:/);
});
test('nothing that people die of, and nothing that is unsafe raw', () => {
  const text = [...PLANTS.map((p) => p.name[0]), ...[...WILD.values()].flatMap((c) => c.foods.map((f) => f.id))].join(' ').toLowerCase();
  assert.ok(!/mushroom|wild garlic|ramson|elder|carrot|parsnip|parsley root|hogweed|angelica|bilberr|sorrel/.test(text), text);
  const step = (id, k, f) => WILD.get(id).steps.some((s) => k.includes(s.k) && s.who.some((x) => x.id === f) && (!s.n || s.n >= 3));
  for (const c of WILD.values()) for (const f of c.foods) { if (f.id === 'nettle') assert.ok(step(c.id, 'B', 'nettle') || c.steps.some((s, i) => s.k === 'a' && s.who.includes(f) && c.steps[i + 1].k === 'm'), `${c.id}: nettles must be cooked`); if (f.id === 'rosehip') assert.ok(step(c.id, 'e', 'rosehip')); if (f.id === 'chestnut') assert.equal(c.steps[0].k, '_'); }
  assert.match(PLANTS.find((p) => p.id === 'chestnut').double[0], /horse chestnut is poisonous/i);
});
test('wild dishes stay apart from what the app suggests', () => {
  assert.equal(WILD.size, 10); for (const c of WILD.values()) { assert.ok(!COOKED.has(c.id)); assert.ok(plantsIn(c).length, c.id); whole(c.names, c.id); assert.ok(c.list.every((x) => x.f), c.id); for (const l of ['en', 'nl', 'de', 'es', 'fr']) { const r = recipeOf(c.id, 3, l); assert.ok(r.steps.length > 2 && r.steps.every((s) => s && !/undefined|\{/.test(s)), `${c.id} ${l}`); } }
});
test('health answers have a source and say what is against us too', () => {
  const top = (q) => findAnswers(q)[0]?.id; for (const [q, id] of [['is vegan food healthy', 'healthy'], ['build muscle', 'sport'], ['soy hormones', 'soy'], ['my grandmother is old', 'older'], ['are fake meat burgers ok', 'substitutes'], ['my mother is worried', 'worried']]) assert.equal(top(q), id, q);
  const say = (id) => GUIDE.find((g) => g.id === id).a.join(' '); assert.match(say('healthy'), /stroke/); assert.match(say('older'), /lost muscle/); assert.match(say('calcium'), /broke bones more often/); assert.match(say('healthy'), /B12/);
  for (const [id, g, n] of PORTIONS) { assert.ok(food(id), id); assert.ok(n > 0 && n < g / 3); } for (const id of PROTEIN) assert.ok(food(id), id); assert.ok([...COOKED.values()].filter(filling).length > 60);
});
test('every link in the app is a named source, or a place to go', () => {
  const goes = /^https:\/\/(github\.com|creativecommons\.org|www\.openstreetmap\.org|www\.happycow\.net|world\.openfoodfacts\.org|veganuary\.com|www\.vegansociety\.com|www\.tweedekamer\.nl|www\.bundestag\.de|www\.europarl\.europa\.eu)\//;
  const dir = new URL('../js/', import.meta.url), used = readdirSync(dir).filter((f) => f.endsWith('.js')).flatMap((f) => linksIn(readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual([...new Set(used)].filter((u) => !goes.test(u) && !ALL_SOURCES.has(u)), []); for (const p of PLANTS) assert.ok(PLANT_SOURCES[p.id]?.length, p.id);
});
test('fresh green beans always cook for ten minutes or more', () => {
  for (const c of [...COOKED.values(), ...WILD.values()]) for (const f of c.foods.filter((x) => x.id === 'green-beans' && BEANS.has(x.id))) { let min = 0, inPan = false; for (const s of c.steps) { if (s.who.includes(f) && 'BSfbodPO'.includes(s.k)) min += s.n; else if (s.who.includes(f) && s.k === 'a') inPan = true; else if (inPan && 'mlB'.includes(s.k)) min += s.n; } assert.ok(min >= 10, `${c.id}: ${min} minutes`); }
});
test('we name who we learned from, and every link leads somewhere', async () => {
  const { LEARNED, JOBS } = await import('../js/learned.js'), { LIST } = await import('../js/plans.js'), { SCREENS } = await import('../js/who.js'), { EVENTS } = await import('../server/api.mjs');
  const there = (to) => (to.startsWith('plan-') ? LIST.some((p) => p.id === to.slice(5)) : Object.hasOwn(SCREENS, to));
  for (const x of LEARNED) { assert.match(x.src, /^https:/); whole(x.does, x.who); whole(x.made, x.who); assert.ok(there(x.to), x.to); } for (const [, , min, to] of JOBS) { assert.ok(min > 0); assert.ok(there(to), to); } assert.ok(EVENTS.includes('left') && EVENTS.includes('animals'));
});
test('recipes with a rating name their maker, their licence holds and they come first', async () => {
  const { RATED, LOVED, KINDS, ratedPage } = await import('../js/loved-data.js'), { RECIPES } = await import('../js/content.js'), { ALL_SOURCES } = await import('../js/sources.js'), { rank } = await import('../js/planner.js');
  assert.deepEqual(RECIPES.slice(0, RATED.length), RATED); assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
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
  const { find } = createLoved({ h: id, press: id, ui: {}, locale: () => 'nl', tr: (x) => nl[x] ?? x, recipeCard: id, lang: () => 'nl', world: [...COOKED.values()], card: id, leave: () => avoid, fits: (r, a) => !r.has.some((x) => a.includes(x)), worldFits: () => true });
  assert.ok(find('linzensoep').liked.some((x) => x[0] === 'Best Lentil Soup')); assert.ok(find('lentil soup').own.length && find('tofu').far.length); assert.ok(find('rice tofu').own.some((r) => r.id === 'crusty-rice'));
  avoid = ['soy']; assert.ok(!find('tofu').own.some((r) => r.has.includes('soy'))); const none = find('zzzz'); assert.equal(none.own.length + none.far.length + none.liked.length, 0);
});
