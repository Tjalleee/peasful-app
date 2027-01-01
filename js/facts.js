// Works things out for the kitchen: which ingredient a word means, and the shopping list in the order of the shop.
import { ALL, FACT, food, words } from './food.js';

export const SHELVES_IN_SHOP = [['v', 'Fruit, vegetables and herbs'], ['b', 'Bread'], ['c', 'Chilled'], ['d', 'Pasta, grains and beans'], ['t', 'Tins and jars'], ['o', 'Oil, sauces and stock'], ['s', 'Spices'], ['n', 'Nuts, seeds and dried fruit'], ['k', 'Baking and sweet'], ['r', 'Plant drinks and cream'], ['x', 'Other things']];
export const LEAVE = [['nuts', 'No nuts'], ['soy', 'No soy'], ['gluten', 'No gluten'], ['sesame', 'No sesame'], ['mustard', 'No mustard'], ['celery', 'No celery'], ['lupin', 'No lupin'], ['sulphites', 'No sulphites']];
// Most kitchens have these, so they never count as missing.
export const BASIC = new Set(['olive-oil', 'sunflower-oil', 'black-pepper', 'vinegar', 'garlic', 'onion', 'flour', 'vegetable-stock', 'cumin', 'paprika', 'cinnamon', 'oregano', 'thyme', 'mustard', 'soy-sauce', 'turmeric']);

// An ingredient by any name we know: three languages, eight shop languages and everyday words.
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').trim();
const NAMED = new Map(); for (const f of ALL) for (const n of words(f)) { const k = norm(n); if (!NAMED.has(k)) NAMED.set(k, f); }
export const findFood = (s) => { const n = norm(s ?? ''); return n ? NAMED.get(n) ?? NAMED.get(n.replace(/(es|s|en|n)$/, '')) ?? NAMED.get(`${n}s`) ?? null : null; };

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

export { ALL, FACT };
