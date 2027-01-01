import test from 'node:test';
import assert from 'node:assert/strict';
import { decodePick, encodePick, matches } from '../js/plus.js';
import { cleanPlus } from '../js/plus-data.js';
import { clean } from '../js/store.js';
import { cleanKitchen } from '../js/kitchen.js';

test('things from an old version still open: a week with a dish of the world, and what someone cooked', () => {
  assert.deepEqual(cleanKitchen({ log: [{ id: '2026-12-31 world:in-chana-masala', ref: 'world:in-chana-masala', name: 'x', on: '2026-12-31' }] }).log.length, 1);
});
test('choosing together: the link holds everything and refuses nonsense', () => {
  const p = { refs: ['recipe:fr-gaspacho', 'recipe:en-samosa', 'recipe:de-linsen-dal'], votes: [3, 6] }; assert.deepEqual(decodePick(`#${encodePick(p)}`), p); assert.deepEqual(matches(p).map((x) => x.yes), [2, 1, 1]); assert.equal(matches(p)[0].ref, 'recipe:en-samosa');
  for (const bad of ['#pick-', '#pick-world.nope_recipe.en-samosa', '#pick-recipe.en-samosa_recipe.en-samosa', '#pick-recipe.fr-gaspacho_recipe.en-samosa~f', '#pick-<b>']) assert.equal(decodePick(bad), null, bad);
});
test('what plus keeps is checked, and old data keeps working', () => {
  const none = cleanPlus(null); assert.deepEqual(clean({}).plus, none); const full = { hearts: ['world:es-gazpacho'], seen: ['food:kale'], going: { ref: 'world:es-gazpacho', i: 2, on: '2026-12-31' }, off: ['fact'], order: ['fact', 'eat'], boxes: { 'fr:kale': [2, '2026-12-31'] }, checks: ['start-1'], riddle: { on: '2026-12-31', clues: 2, done: false, tries: ['Kale'] } };
  assert.deepEqual(clean({ plus: full }).plus, full); assert.deepEqual(cleanPlus({ hearts: ['<b>', 'x:y', 5], seen: 'no', going: { ref: 'world:a', i: -1, on: 'never' }, off: ['nope'], boxes: { 'fr:<b>': [1, '2026-12-31'], 'fr:a': [9, 'x'] }, checks: ['A B'], riddle: { on: 'x' } }), none);
});
