// Picks meals for a few days and adds everything up into one shopping list.
import { RECIPES } from './content.js';
import { inSeason } from './season.js';

const ALL_WANTS = [['quick', 'Under 30 min'], ['season', 'In season'], ['pulses', 'Beans and lentils'], ['pasta', 'Pasta and noodles'], ['curry', 'Curry'], ['soup', 'Soup and stew'], ['tofu', 'Tofu']];
// Only what we have recipes for.
export const WANTS = ALL_WANTS.filter(([k]) => ['quick', 'season'].includes(k) || RECIPES.some((r) => r.tags.includes(k)));
export const AVOID = [['nuts', 'Nuts and peanuts'], ['soy', 'Soy'], ['gluten', 'Gluten']];

const NOT_DINNER = ['breakfast', 'sweet', 'snack', 'bake', 'side'];
export const byId = (id) => RECIPES.find((r) => r.id === id);

const fits = (r, want, when) => (want === 'quick' ? r.min <= 30 : want === 'season' ? inSeason(r, when) === true : r.tags.includes(want));

// Best matches first. Allergies are strict, wishes are not. Off-season dishes go last.
export function rank({ wants, avoid, month, region }, random = Math.random) {
  const when = { month, region };
  return RECIPES.filter((r) => !r.tags.some((t) => NOT_DINNER.includes(t)) && !r.has.some((h) => avoid.includes(h)))
    .map((r) => ({ r, score: wants.filter((w) => fits(r, w, when)).length + (inSeason(r, when) === false ? -2 : 0.5) + random() * 0.4 }))
    .sort((a, b) => b.score - a.score).map((x) => x.r);
}

export function makePlan({ days, people, wants, avoid, twice, month, region }, random = Math.random) {
  const pool = rank({ wants, avoid, month, region }, random);
  const meals = [];
  for (let left = days, i = 0; left > 0 && pool.length; i++) {
    const d = twice ? Math.min(2, left) : 1;
    meals.push({ id: pool[i % pool.length].id, days: d });
    left -= d;
  }
  return { people, wants, avoid, twice, meals, ticked: [] };
}

export function changeMeal(plan, index, when, random = Math.random) {
  const used = plan.meals.map((m) => m.id);
  const next = rank({ ...plan, ...when }, random).find((r) => !used.includes(r.id));
  return next ? { ...plan, meals: plan.meals.map((m, i) => (i === index ? { ...m, id: next.id } : m)) } : plan;
}

export function amount(n, unit) {
  if (!n) return '';
  let v;
  if (unit === 'g' || unit === 'ml') v = Math.ceil(n / 5) * 5;
  else if (unit === 'tbsp' || unit === 'tsp') v = Math.round(n * 2) / 2 || 0.5;
  else v = Math.ceil(n * 2 - 0.01) / 2;
  if (unit === 'tin') return `${v} ${v > 1 ? 'tins' : 'tin'}`;
  if (unit === 'cloves') return `${v} ${v > 1 ? 'cloves' : 'clove'}`;
  return `${v}${unit ? ` ${unit}` : ''}`;
}

const HOME = /^(oil|olive oil|ground cumin|cumin seeds|smoked paprika|curry powder|turmeric|dried oregano|sugar|cinnamon|soy sauce|water|vegetable stock|flour|baking powder|vinegar|mustard|cocoa powder|tahini|caraway seeds|bay leaf|dried thyme|dried sage|mixed dried herbs.*|a pinch of.*|chilli flakes.*|salt and pepper)$/;
const CHILL = /tofu|soy milk|soy cream|^frozen/;
const DRY = /lentils|beans(?!.*green)|chickpeas|chopped tomatoes|pasta|noodles|rice|barley|oats|coconut milk|tomato paste|peanut butter|walnuts|linseed|bread|couscous|tortillas|chocolate|breadcrumbs|dried tomatoes|dried cranberries/;
const GROUPS = ['Fruit and vegetables', 'Chilled', 'Tins and dry goods', 'You may have this at home'];
const groupOf = (name) => (HOME.test(name) ? 3 : CHILL.test(name) ? 1 : DRY.test(name) ? 2 : 0);
// The same thing under one name, so it shows up once.
const SAME = { 'onion': 'onions', 'lemon juice': 'lemon', 'lemon juice and salt': 'lemon' };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export function shoppingList(plan) {
  const sums = new Map();
  for (const { id, days } of plan.meals) {
    const r = byId(id);
    if (!r) continue;
    for (const [n, unit, raw] of r.items) {
      if (raw === 'water') continue;
      const name = SAME[raw] ?? raw;
      // Lemon is bought whole, however the recipe measures it.
      const u = name === 'lemon' ? '' : unit;
      const need = name === 'lemon' ? (unit === '' && n ? n : 0.5) : n;
      const key = `${name}|${u}`;
      const old = sums.get(key) ?? { name, unit: u, n: 0 };
      old.n += (need * plan.people * days) / 2;
      sums.set(key, old);
    }
  }
  const whole = (i) => (['', 'tin', 'slice', 'stick'].includes(i.unit) ? { ...i, n: Math.ceil(i.n - 0.01) } : i);
  const items = [...sums.values()].map(whole).map((i) => ({ key: slug(`${i.name} ${i.unit}`), label: `${amount(i.n, i.unit)} ${i.name}`.trim(), group: groupOf(i.name), name: i.name }));
  return GROUPS.map((title, g) => ({ title, items: items.filter((i) => i.group === g).sort((a, b) => a.name.localeCompare(b.name)) })).filter((g) => g.items.length);
}

export const listAsText = (groups) => groups.map((g) => `${g.title}\n${g.items.map((i) => `- ${i.label}`).join('\n')}`).join('\n\n');

// "Cook with what I have": everyday things most kitchens have don't count as missing.
const BASICS = /\b(oil|salt|water|sugar|garlic|cumin|paprika|turmeric|curry powder|oregano|cinnamon|stock|soy sauce|lemon juice|lime juice|herbs|chives|linseed|quick vegetables|flour|baking powder|vinegar|mustard|cocoa powder|caraway|bay leaf|thyme|sage|salt|dressing|parsley|coriander|basil)\b/;
const mainPart = (x) => x.replace(/,.*$/, '').replace(/\b(red|brown|white|dried|fresh|green|cooked|firm|smoked|old|chopped|ground|pearl|rolled|wheat|ripe|frozen|dark|pure|toasted sandwich|without egg|or squash)\b/g, '').replace(/ with .*$/, '').replace(/\s+/g, ' ').trim();
const one = (x) => x.replace(/ies$/, 'y').replace(/(ch|sh|to)es$/, '$1').replace(/([^su])s$/, '$1');
export const needsOf = (r) => [...new Set(r.items.map((i) => (Array.isArray(i) ? i[2] : i)).filter((x) => !BASICS.test(x)).map(mainPart).filter(Boolean))];
export const PANTRY = [...new Set(RECIPES.flatMap(needsOf).map(one))].sort();
export function cookWith(have, avoid = []) {
  if (!have.length) return [];
  return RECIPES.filter((r) => !r.has.some((h) => avoid.includes(h))).map((r) => { const needs = needsOf(r), missing = needs.filter((x) => !have.includes(one(x))); return { r, missing, got: needs.length - missing.length }; })
    .filter((x) => x.got).sort((a, b) => a.missing.length - b.missing.length || b.got - a.got).slice(0, 6);
}
