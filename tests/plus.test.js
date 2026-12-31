import test from 'node:test';
import assert from 'node:assert/strict';
import { LISTS, decodePick, due, encodePick, matches, riddleOf } from '../js/plus.js';
import { cleanPlus } from '../js/plus-data.js';
import { clean } from '../js/store.js';
import { cleanKitchen } from '../js/kitchen.js';

test('things from an old version still open: a week with a dish of the world, and what someone cooked', () => {
  assert.deepEqual(cleanKitchen({ log: [{ id: '2026-12-31 world:in-chana-masala', ref: 'world:in-chana-masala', name: 'x', on: '2026-12-31' }] }).log.length, 1);
});
test('choosing together: the link holds everything and refuses nonsense', () => {
  const p = { refs: ['world:in-chana-masala', 'recipe:potato-cakes', 'world:es-gazpacho'], votes: [3, 6] }; assert.deepEqual(decodePick(`#${encodePick(p)}`), p); assert.deepEqual(matches(p).map((x) => x.yes), [2, 1, 1]); assert.equal(matches(p)[0].ref, 'recipe:potato-cakes');
  for (const bad of ['#pick-', '#pick-world.nope_recipe.potato-cakes', '#pick-recipe.potato-cakes_recipe.potato-cakes', '#pick-world.es-gazpacho_recipe.potato-cakes~f', '#pick-<b>']) assert.equal(decodePick(bad), null, bad);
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
