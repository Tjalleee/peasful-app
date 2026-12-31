import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../js/kitchen.js';
import { eventsFile } from '../js/invite.js';
import { clean } from '../js/store.js';
import { food } from '../js/food.js';

test('a week: planning, moving, keeping and using again never loses a meal', () => {
  assert.equal(k.monday('2026-12-31'), '2026-12-28'); assert.equal(k.monday('2027-01-03'), '2026-12-28'); assert.equal(k.addDays('2026-12-31', 1), '2027-01-01'); assert.equal(k.between('2027-03-27', '2027-03-29'), 2, 'summer time changes nothing');
  let w = k.setMeal([], '2026-12-28', 'd', { ref: 'recipe:x', name: 'Soup' }); w = k.setMeal(w, '2026-12-29', 'd', { name: 'Eating out' }); w = k.moveMeal(w, '2026-12-28-d', '2026-12-29-d'); assert.deepEqual(w.map((x) => [x.id, x.name]).sort(), [['2026-12-28-d', 'Eating out'], ['2026-12-29-d', 'Soup']]);
  const menu = k.asMenu(w, '2026-12-28'); assert.equal(menu.length, 2); const next = k.useMenu(k.setMeal([], '2027-01-04', 'd', { name: 'Mine' }), menu, '2027-01-04'); assert.deepEqual(next.map((x) => x.name).sort(), ['Mine', 'Soup'], 'what was planned stays');
});
test('the kitchen survives saving, and rubbish is thrown out', () => {
  const id = 'a1b2c3d4e5f6a7b8', full = { week: [{ id: '2026-12-31-d', ref: 'recipe:lentil-soup', name: 'Soup' }], menus: [{ id, name: 'Easy', list: [{ d: 0, slot: 'd', ref: '', name: 'Soup' }] }], stock: [{ id, food: 'kale', name: 'Kale', place: 'f', by: '2027-01-02', note: '1 bag' }], gone: [{ id, food: 'kale', name: 'Kale', lost: true, on: '2026-12-31' }], often: [{ id: 'own-soap', own: 'Soap', times: 3, weekly: true }], order: ['x', 'v'], notes: [{ id: 'recipe:lentil-soup', body: 'More lemon' }], log: [{ id: '2026-12-31 recipe:lentil-soup', ref: 'recipe:lentil-soup', name: 'Soup', on: '2026-12-31' }], books: [{ id, name: 'Weekdays', refs: ['recipe:lentil-soup'] }], people: [{ id, name: 'Mira', leave: ['nuts'], here: true }], nope: ['coriander'], garden: [{ id, crop: 'radish', on: '2026-12-31', note: '', got: 40, done: false }], us: true };
  assert.deepEqual(clean({ kitchen: full }).kitchen, full); const none = k.cleanKitchen(null); assert.deepEqual(clean({}).kitchen, none); assert.deepEqual(k.cleanKitchen({ week: [{ id: '2026-13-99-d', name: 'x' }, { id: '2026-12-31-q', name: 'x' }], stock: [{ id: '<b>', name: 'x' }], log: [{ id: 'x', ref: 'recipe:a', on: '2026-12-31' }], books: 'x', notes: [{ id: 'evil:1', body: 'x' }], order: ['<'], garden: [{ id, crop: '../x', on: '2026-12-31' }] }), none);
});
test('lines and whole lists are read, whatever way people write them', () => {
  for (const [l, name, n, note] of [['- 2 x 400 g tins of tomatoes', 'tomatoes', 0, '2 x 400 g tins'], ['oats 500 g', 'oats', 500, ''], ['1,5 kg potatoes', 'potatoes', 1500, ''], ['½ cup rice', 'rice', 0, '½ cup'], ['[ ] soy sauce', 'soy sauce', 0, ''], ['2 blikken kikkererwten', 'kikkererwten', 0, '2 blikken'], ['1 el olijfolie', 'olijfolie', 0, '1 el']]) assert.deepEqual(k.readLine(l), { name, n, note }, l);
  assert.deepEqual(k.readList('bread, 2 onions\n\noats 500 g; soap').map((x) => x.name), ['bread', 'onions', 'oats', 'soap']); assert.deepEqual(k.readList(''), []);
  const l = [{ id: 'onion', own: '', n: 5, note: '' }, { id: 'own-soap', own: 'Soap', n: 0, note: 'blue' }]; assert.deepEqual(k.decodeList(`#${k.encodeList(l)}`), l); for (const x of ['#list-', '#list-!!!', '#list-aGk', '']) assert.equal(k.decodeList(x), null, x);
});
test('a pasted recipe is sorted, and nothing is made up', () => {
  const r = k.readRecipe('Lentil soup\nServes 4\nTotal time: 1 hour 10 min\nIngredients:\n- 200 g lentils\n- 1 onion\nMethod\n1. Fry the onion.\n2) Add lentils and boil for 20 minutes.\nNotes\nGreat cold'); assert.deepEqual(r, { name: 'Lentil soup', serves: 4, min: 70, items: ['200 g lentils', '1 onion'], steps: ['Fry the onion.', 'Add lentils and boil for 20 minutes.'] });
  const nl = k.readRecipe('Pompoensoep\nIngrediënten\n1 pompoen\n1 ui\nBereiding\nSnijd alles klein.\nKook het gaar.'); assert.deepEqual([nl.items.length, nl.steps.length, nl.serves, nl.min], [2, 2, '', '']); const bare = k.readRecipe('Rice bowl\n200 g rice\n1 lime\nBoil the rice and squeeze the lime over it.'); assert.deepEqual([bare.items.length, bare.steps.length], [2, 1]); assert.equal(k.readRecipe('hello'), null);
  assert.deepEqual(k.inStep('Fry the onions until golden, then add the lentils.', ['1 onion', '200 g red lentils', '1 lemon, the juice']), ['1 onion', '200 g red lentils']);
});
test('labels: what comes from animals, what is unsure, and traces kept apart', () => {
  const has = (t) => k.readLabel(t).animal.length > 0, a = k.readLabel('Sugar, wheat flour, whey powder, E471, colour: E120. May contain traces of nuts and milk.'); assert.deepEqual(a.animal.map((x) => x.hit), ['E120', 'whey']); assert.deepEqual(a.unsure.map((x) => x.hit), ['E471']); assert.deepEqual([a.has, a.maybe, a.traces], [['gluten'], ['nuts'], true]);
  for (const t of ['Butterreinfett', 'magere melkpoeder', 'bijenwas', 'Eier', 'honey', 'E-904', 'E 441', 'zout, scharreleieren', 'fish sauce', 'Milchzucker', 'crème fraîche', 'chicken']) assert.ok(has(t), t);
  for (const t of ['coconut milk', 'cocoa butter', 'cacaoboter', 'Kokosmilch', 'haverdrink', 'peanut butter', 'butter beans', 'butternut squash', 'Kan sporen van melk bevatten.', 'E300, E330', 'soy milk', 'oyster mushrooms']) assert.ok(!has(t), t);
  assert.deepEqual(k.readLabel('Sojaöl, Weizenstärke, Selleriesaat').has, ['gluten', 'soy', 'celery']); assert.deepEqual(k.readLabel('nutmeg, maltodextrin, coconut').has, []);
});
test('dates, garden and sums', () => {
  const s = k.soon([{ name: 'a', by: '2027-01-02', place: 'f' }, { name: 'b', by: '2026-12-30', place: 'f' }, { name: 'c', by: '2026-12-01', place: 'z' }, { name: 'd', by: '', place: 'c' }], '2026-12-31'); assert.deepEqual(s.map((x) => [x.name, x.left]), [['b', -1], ['a', 2]]); assert.deepEqual(k.lostMost([{ name: 'a', lost: true }, { name: 'a', lost: true }, { name: 'b', lost: false }]).map((x) => [x.name, x.n]), [['a', 2]]);
  for (const c of k.CROPS) { assert.ok(food(c.id), c.id); assert.ok((c.ins || c.out) && c.harvest && c.days > 20 && c.days < 260 && c.where, c.id); } for (const id of k.GRAINS.keys()) assert.ok(food(id), id); assert.ok(k.sowNow(4).length > 15); assert.deepEqual(k.sowNow(1), []); assert.equal(k.ready({ crop: 'radish', on: '2027-04-01' }), '2027-04-29');
  assert.equal(k.tinFactor({ d: 20 }, { d: 26 }), 1.69); assert.equal(k.tinFactor({ d: 0 }, { d: 26 }), null); assert.deepEqual(k.split(50, 3, 10), { all: 55, each: 18.34 }); assert.equal(k.split(50, 0, 10), null); const b = k.dough(1, 800, 70); assert.ok(Math.abs(b.flour + b.water + b.salt + b.yeast - 800) < 3); assert.deepEqual(k.startTimes('00:20', [{ name: 'a', min: 30 }, { name: 'b', min: 10 }]).map((x) => x.start), ['23:50', '00:10']); assert.deepEqual(k.startTimes('x', []), []);
  assert.equal(k.toUS('200 g flour at 180 °C'), '7.1 oz flour at 356 °F'); const f = eventsFile([{ id: 'x', date: '2027-01-02', title: 'Kale, first' }, { id: 'y', date: '2027-01-02', time: '18:30', title: 'Soup' }]); assert.match(f, /DTSTART;VALUE=DATE:20270102\r\n/); assert.match(f, /DTSTART:20270102T183000\r\n/); assert.match(f, /Kale\\, first/);
});
