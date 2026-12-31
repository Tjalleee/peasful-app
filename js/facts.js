// Works out things with the food guide: what to cook with what you have, what a dish lacks, how much to buy, and how long it takes.
// Everything happens on the phone. No screens in here, so it is easy to test.
import { ALL, COMBOS, FACT, IDEAS, SAUCE_KINDS, TOOLS, WORLD, FIXES, blocked, food, ripe, words } from './food.js';
import { inLang } from './words.js';
import { RECIPES } from './content.js';
import { GUIDE } from './guide.js';

export const SHELVES_IN_SHOP = [['v', 'Fruit, vegetables and herbs'], ['b', 'Bread'], ['c', 'Chilled'], ['d', 'Pasta, grains and beans'], ['t', 'Tins and jars'], ['o', 'Oil, sauces and stock'], ['s', 'Spices'], ['n', 'Nuts, seeds and dried fruit'], ['k', 'Baking and sweet'], ['r', 'Plant drinks and cream'], ['x', 'Other things']];
export const WAYS = [['b', 'Boil'], ['s', 'Steam'], ['f', 'Fry'], ['o', 'Oven'], ['g', 'Grill'], ['r', 'Raw'], ['p', 'Blend'], ['q', 'Pickle']];
export const TASTES = [['s', 'Salty'], ['w', 'Sweet'], ['a', 'Sour'], ['u', 'Deep and savoury'], ['f', 'Creamy or rich'], ['g', 'Fresh'], ['c', 'Crunchy'], ['h', 'Hot'], ['b', 'Bitter'], ['m', 'Smoky'], ['e', 'Earthy']];
export const COLOURS = [['g', 'Green'], ['r', 'Red'], ['o', 'Orange'], ['y', 'Yellow'], ['p', 'Purple'], ['w', 'White'], ['n', 'Brown'], ['k', 'Dark']];
export const LEAVE = [['nuts', 'No nuts'], ['soy', 'No soy'], ['gluten', 'No gluten'], ['sesame', 'No sesame'], ['mustard', 'No mustard'], ['celery', 'No celery'], ['lupin', 'No lupin'], ['sulphites', 'No sulphites']];
// Never eat these raw. Most dried beans, green beans, cassava, yam and elderberries can make people ill when they are not cooked well.
export const COOK_WELL = new Set(['kidney-beans', 'white-beans', 'black-beans', 'pinto-beans', 'butter-beans', 'green-beans', 'cassava', 'yam', 'elderberry']);
// Beans with the lectin that official advice warns about.
export const BEANS = new Set(['kidney-beans', 'white-beans', 'black-beans', 'pinto-beans', 'butter-beans', 'green-beans']);
export const SOAKED = new Set(['chickpeas', 'white-beans', 'black-beans', 'kidney-beans', 'pinto-beans', 'butter-beans', 'black-eyed-beans']);
// Most kitchens have these, so they never count as missing.
export const BASIC = new Set(['olive-oil', 'sunflower-oil', 'black-pepper', 'vinegar', 'garlic', 'onion', 'flour', 'vegetable-stock', 'cumin', 'paprika', 'cinnamon', 'oregano', 'thyme', 'mustard', 'soy-sauce', 'turmeric']);
const basic = (f) => BASIC.has(f.id);
const safe = (list, avoid) => !blocked(list, avoid);

// An ingredient by any name we know: three languages, eight shop languages and everyday words.
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').trim();
const NAMED = new Map(); for (const f of ALL) for (const n of words(f)) { const k = norm(n); if (!NAMED.has(k)) NAMED.set(k, f); }
export const findFood = (s) => { const n = norm(s ?? ''); return n ? NAMED.get(n) ?? NAMED.get(n.replace(/(es|s|en|n)$/, '')) ?? NAMED.get(`${n}s`) ?? null : null; };

export const swaps = (f, avoid = []) => (FACT.get(f.id)?.swaps ?? []).map(food).filter((x) => x && safe([x], avoid));

// Meals from what is there. A swap you have counts as having it, and is named.
export function mealsFrom(have, { avoid = [], kind = '', max = 40 } = {}) {
  if (!have.length) return [];
  const got = new Set(have), out = [];
  for (const m of IDEAS) {
    if ((kind && m.kind !== kind) || !m.list.some((f) => got.has(f.id)) || !safe(m.list, avoid)) continue;
    const missing = [], instead = []; let hit = 0;
    for (const f of m.list) { if (got.has(f.id)) { hit++; continue; } if (basic(f)) continue; const s = swaps(f, avoid).find((x) => got.has(x.id) && !m.list.includes(x)); if (s) { instead.push([f, s]); } else missing.push(f); }
    out.push({ m, missing, instead, hit });
  }
  return out.sort((a, b) => a.missing.length - b.missing.length || b.hit - a.hit || a.instead.length - b.instead.length).slice(0, max);
}
// The one thing that opens the most new meals.
export function bestToBuy(have, avoid = []) {
  const count = new Map(); for (const { missing } of mealsFrom(have, { avoid, max: Infinity })) if (missing.length === 1) count.set(missing[0], (count.get(missing[0]) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([f, n]) => ({ f, n }));
}

const goes = (a, b) => COMBOS.some((c) => c.includes(a) && c.includes(b));
// Which tastes are in a dish, which are not, and what could bring them. Things that go with the dish come first.
export function balance(list, avoid = []) {
  const has = new Set(list.flatMap((f) => [...(FACT.get(f.id)?.taste ?? '')]));
  return { has: TASTES.filter(([k]) => has.has(k)), lacks: ['s', 'a', 'f', 'u', 'g', 'c', 'w'].filter((k) => !has.has(k)).map((k) => ({ taste: TASTES.find((t) => t[0] === k)[1], add: ALL.filter((f) => !list.includes(f) && FACT.get(f.id).taste.includes(k) && 'tksvm'.includes(FACT.get(f.id).role) && safe([f], avoid)).map((f) => ({ f, n: list.filter((x) => goes(f, x)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 4).map((x) => x.f) })).filter((x) => x.add.length) };
}

// A meal in five parts that go well together: something filling, a plant with protein, two vegetables, a sauce and something on top.
export function buildMeal({ avoid = [], colour = '', month = 0, region = 'nw', keep = [], random = Math.random } = {}) {
  const role = (r, list = ALL) => list.filter((f) => FACT.get(f.id).role === r && safe([f], avoid)), out = [...keep], any = (l) => l[Math.floor(random() * l.length)];
  const next = (list) => { const l = list.filter((f) => !out.includes(f)), s = l.map((f) => ({ f, n: out.filter((x) => goes(f, x)).length * 2 + (colour && FACT.get(f.id).colour === colour ? 3 : 0) + (month && ripe(f, month, region) ? 1 : 0) + random() * 2 })).sort((a, b) => b.n - a.n)[0]; if (s) out.push(s.f); };
  if (!out.length) out.push(any(role('v')) ?? any(ALL));
  for (const [r, n] of [['v', 2], ['m', 1], ['b', 1], ['t', 1]]) while (out.filter((f) => FACT.get(f.id).role === r).length < n) { const was = out.length; next(role(r)); if (out.length === was) break; }
  const all = SAUCE_KINDS.filter((k) => !['mix', 'dessert'].includes(k.id)).flatMap((k) => k.list).filter((s) => safe(s.list, avoid)).map((s) => ({ s, n: out.filter((f) => s.with.includes(f)).length * 3 + s.list.filter((f) => out.some((x) => goes(f, x))).length + random() * 2 })).sort((a, b) => b.n - a.n);
  return { list: out, sauce: all[0]?.s ?? null };
}

export const SPOONS = { cup: 1, half: 0.5, quarter: 0.25, tbsp: 1 / 16, tsp: 1 / 48 };
// Kitchen measures to grams. A cup is 240 ml. Null when we don't know the weight.
export function toGrams(f, n, unit) {
  const x = FACT.get(f?.id)?.num ?? {}; if (!(n > 0)) return null;
  if (unit === 'g') return n; if (unit === 'oz') return n * 28.35; if (unit === 'lb') return n * 453.6; if (unit === 'piece') return x.p ? n * x.p : null; if (unit === 'person') return x.s ? n * x.s : null;
  return SPOONS[unit] && x.c ? n * x.c * SPOONS[unit] : null;
}
export const round = (g) => (g < 10 ? Math.round(g * 2) / 2 : g < 100 ? Math.round(g) : Math.round(g / 5) * 5);

// The shopping list in the order of the shop.
export function byShelf(basket, order = []) {
  const all = SHELVES_IN_SHOP.map(([k]) => k), rank = (k) => (order.includes(k) ? order.indexOf(k) : order.length + all.indexOf(k));
  const shelf = (x) => { const f = x.own ? findFood(x.own) : food(x.id); return f ? FACT.get(f.id).shelf : 'x'; };
  return [...SHELVES_IN_SHOP].sort((a, b) => rank(a[0]) - rank(b[0])).map(([k, title]) => ({ k, title, items: basket.filter((x) => shelf(x) === k).sort((a, b) => (b.star ?? false) - (a.star ?? false)) })).filter((g) => g.items.length);
}
// Adding the same thing twice adds up. Something that was ticked off comes back.
export function addTo(basket, items) {
  const out = basket.map((x) => ({ ...x }));
  for (const i of items) { const old = out.find((x) => x.id === i.id); if (old) { old.n = Math.min(99999, (old.done ? 0 : old.n) + (i.n ?? 0)); old.done = false; if (i.note && !old.note) old.note = i.note; } else if (out.length < 200) out.push({ id: i.id, own: i.own ?? '', n: Math.min(99999, Math.round(i.n ?? 0)), done: false, note: i.note ?? '', price: 0, star: false, shop: '' }); }
  return out;
}
export const forPeople = (f, people) => { const x = FACT.get(f.id); return x.num.s && 'bmvf'.includes(x.role) ? round(x.num.s * people) : 0; };

// One search over everything. The best match first: the start of a name, then anywhere in it, then the text.
export function searchAll(q, lang, tr = (x) => x) {
  const n = norm(q); if (n.length < 2) return [];
  const at = (row) => inLang(row, lang), out = [], add = (kind, to, name, names, more = '') => { const l = names.map(norm), p = l.some((x) => x === n) ? 4 : l.some((x) => x.startsWith(n)) ? 3 : l.some((x) => x.includes(n)) ? 2 : more && norm(more).includes(n) ? 1 : 0; if (p) out.push({ kind, to, name, p }); };
  for (const f of ALL) add('Ingredient', `food-${f.id}`, at(f.name), words(f)); for (const t of TOOLS) add('Kitchen thing', `tool-${t.id}`, at(t.name), t.name);
  for (const r of RECIPES) add('Recipe', `recipe-${r.id}`, tr(r.name), [r.name, tr(r.name)], r.items.map((i) => `${i[2]} ${tr(i[2])}`).join(' '));
  for (const s of SAUCE_KINDS.flatMap((k) => k.list)) add('Sauce or mix', `sauce-${s.id}`, at(s.name), s.name); for (const d of WORLD.flatMap((g) => g.list)) add('Dish', `world-${d.id}`, d.name, [d.name], at(d.what));
  for (const g of FIXES) for (const x of g.list) add('Quick fix', 'rescue', at(x.from), x.from, at(x.to)); for (const g of GUIDE) add('Answer', `guide-${g.id}`, tr(g.q), [g.q, tr(g.q)]);
  return out.sort((a, b) => b.p - a.p || a.name.length - b.name.length).slice(0, 40);
}
export { ALL, FACT };
