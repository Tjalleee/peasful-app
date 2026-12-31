import test from 'node:test';
import assert from 'node:assert/strict';
import { COOKED, howMuch, inGrams, likeThese, missing, recipeOf, shopping } from '../js/world-cook.js';
import { LISTS, decodePick, due, encodePick, matches, riddleOf } from '../js/plus.js';
import { cleanPlus } from '../js/plus-data.js';
import { clean } from '../js/store.js';
import { cleanKitchen } from '../js/kitchen.js';

const LANGS = ['en', 'nl', 'de', 'es', 'fr'];
test('every dish of the world can be cooked: all ingredients are used, in five languages', () => {
  assert.ok(COOKED.size >= 254);
  for (const c of COOKED.values()) {
    assert.ok(c.list.length > 1 && c.steps.length > 1 && c.min >= 5 && c.min <= 130, c.id); const used = new Set(c.steps.flatMap((s) => s.who.map((f) => f.id)));
    for (const x of c.list) assert.ok(x.f && !x.f.missing && x.n > 0 && (used.has(x.f.id) || /-oil$/.test(x.f.id)), `${c.id}: ${x.f?.id}`);
    for (const l of LANGS) for (const s of recipeOf(c.id, 3, l).steps) assert.ok(s && !/[{}]|undefined|NaN/.test(s), `${c.id} ${l}: ${s}`);
    assert.ok(c.steps.reduce((n, s) => n + ('wT'.includes(s.k) ? 0 : s.n), 0) <= c.min * 1.6, `${c.id} takes longer than it says`);
  }
});
test('beans that are dangerous half cooked come from a tin, and roots that must be cooked are cooked', () => {
  for (const c of COOKED.values()) for (const x of c.list) { if (/^(kidney|white|black|pinto|butter)-beans$/.test(x.f.id)) assert.equal(x.unit, 'tin', c.id); if (x.f.id === 'cassava') assert.ok(c.steps.some((s) => s.k === 'B' && s.n >= 25 && s.who.includes(x.f)), c.id); if (['green-beans', 'bean-sprouts'].includes(x.f.id)) assert.ok(c.steps.some((s) => 'BSmofbdlLO'.includes(s.k)), c.id); }
});
test('amounts grow with the people and add up on the list', () => {
  const x = (id, n, unit = '') => ({ f: { id }, n, unit }); assert.equal(howMuch(x('rice', 150, 'g'), 4, 'en'), '300 g'); assert.equal(howMuch(x('garlic', 2), 1, 'en'), '1 clove'); assert.equal(howMuch(x('garlic', 2), 2, 'nl'), '2 tenen'); assert.equal(howMuch(x('chickpeas', 1, 'tin'), 4, 'de'), '2 Dosen (400 g)'); assert.equal(howMuch(x('lemon', 0.5), 2, 'fr'), '½'); assert.equal(howMuch(x('cumin', 1, 't'), 3, 'es'), '1½ cdta');
  assert.equal(inGrams({ f: { id: 'chickpeas' }, n: 1, unit: 'tin' }, 2), 400); const l = shopping(COOKED.get('in-chana-masala'), 2, 'en'); assert.equal(l.find((y) => y.id === 'chickpeas').n, 800); assert.ok(l.find((y) => y.id === 'cumin').note);
  assert.deepEqual(cleanKitchen({ log: [{ id: '2026-12-31 world:in-chana-masala', ref: 'world:in-chana-masala', name: 'x', on: '2026-12-31' }] }).log.length, 1);
  const c = COOKED.get('es-gazpacho'); assert.ok(missing(c, new Set()).length > missing(c, new Set(['tomato'])).length); const near = likeThese(['in-chana-masala'], [...COOKED.values()]); assert.ok(near.length && near.every((y) => y.c.id !== 'in-chana-masala')); assert.deepEqual(likeThese([], [...COOKED.values()]), []);
});
test('choosing together: the link holds everything and refuses nonsense', () => {
  const p = { refs: ['world:in-chana-masala', 'recipe:lentil-soup', 'world:es-gazpacho'], votes: [3, 6] }; assert.deepEqual(decodePick(`#${encodePick(p)}`), p); assert.deepEqual(matches(p).map((x) => x.yes), [2, 1, 1]); assert.equal(matches(p)[0].ref, 'recipe:lentil-soup');
  for (const bad of ['#pick-', '#pick-world.nope_recipe.lentil-soup', '#pick-recipe.lentil-soup_recipe.lentil-soup', '#pick-world.es-gazpacho_recipe.lentil-soup~f', '#pick-<b>']) assert.equal(decodePick(bad), null, bad);
});
test('riddle, practice and checklists', () => {
  assert.equal(riddleOf('2027-01-01'), riddleOf('2027-01-01')); assert.ok(new Set(Array.from({ length: 28 }, (_, i) => riddleOf(`2027-02-${String(i + 1).padStart(2, '0')}`).id)).size === 28);
  assert.ok(due(undefined, '2027-01-01')); assert.ok(!due([2, '2027-01-01'], '2027-01-03')); assert.ok(due([2, '2027-01-01'], '2027-01-04'));
  assert.equal(new Set(LISTS.map((x) => x.id)).size, LISTS.length); for (const l of LISTS) for (const row of [l.name, ...l.list]) assert.ok(row.length === 3 && row.es && row.fr && row.every((x) => x.trim()), l.id);
});
test('what plus keeps is checked, and old data keeps working', () => {
  const none = cleanPlus(null); assert.deepEqual(clean({}).plus, none); const full = { hearts: ['world:es-gazpacho'], seen: ['food:kale'], going: { ref: 'world:es-gazpacho', i: 2, on: '2026-12-31' }, off: ['fact'], order: ['riddle', 'eat'], boxes: { 'fr:kale': [2, '2026-12-31'] }, checks: ['start-1'], riddle: { on: '2026-12-31', clues: 2, done: false, tries: ['Kale'] } };
  assert.deepEqual(clean({ plus: full }).plus, full); assert.deepEqual(cleanPlus({ hearts: ['<b>', 'x:y', 5], seen: 'no', going: { ref: 'world:a', i: -1, on: 'never' }, off: ['nope'], boxes: { 'fr:<b>': [1, '2026-12-31'], 'fr:a': [9, 'x'] }, checks: ['A B'], riddle: { on: 'x' } }), none);
});
