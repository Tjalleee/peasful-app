// Picks meals for a few days, and puts the shopping under each dish.
import { RECIPES, byId } from './recipes.js';
import { holdsIn } from './food.js';
import { scaleLine } from './scale.js';

export { byId };
export const WANTS = [['quick', 'Under 30 min'], ['soup', 'Soup and stew'], ['pasta', 'Pasta and noodles'], ['curry', 'Curry'], ['rice', 'Rice and grains']];
export const AVOID = [['nuts', 'Nuts and peanuts'], ['soy', 'Soy'], ['gluten', 'Gluten']];
// A dish that can be dinner by itself.
export const DINNER = ['soup', 'pasta', 'curry', 'rice', 'dish'];
const wanted = (r, w) => (w === 'quick' ? r.min > 0 && r.min <= 30 : r.kind === w);

// Allergies are strict, wishes are not.
export function rank({ wants, avoid, ok = () => true }, random = Math.random) {
  return RECIPES.filter((r) => DINNER.includes(r.kind) && r.items.length > 4 && ok(r) && !holdsIn(r).some((h) => avoid.includes(h)))
    .map((r) => ({ r, score: wants.filter((w) => wanted(r, w)).length + Math.min(0.5, r.votes / 100) + random() * 0.9 }))
    .sort((a, b) => b.score - a.score).map((x) => x.r);
}
export function makePlan({ days, people, wants, avoid, twice, ok }, random = Math.random) {
  const pool = rank({ wants, avoid, ok }, random), meals = [];
  for (let left = days, i = 0; left > 0 && pool.length; i++) { const d = twice ? Math.min(2, left) : 1; meals.push({ id: pool[i % pool.length].id, days: d }); left -= d; }
  return { people, wants, avoid, twice, meals, ticked: [] };
}
export function changeMeal(plan, index, ok, random = Math.random) {
  const used = plan.meals.map((m) => m.id), next = rank({ ...plan, ok }, random).find((r) => !used.includes(r.id));
  return next ? { ...plan, meals: plan.meals.map((m, i) => (i === index ? { ...m, id: next.id } : m)) } : plan;
}
// The maker says for how many. When the page doesn't say, the lines stay as they are.
export const linesFor = (r, people) => r.items.map((x) => (r.serves ? scaleLine(x, people / r.serves) : x));
export function shoppingList(plan) {
  return plan.meals.map(({ id, days }) => ({ r: byId(id), days })).filter((x) => x.r).map(({ r, days }, n) => ({ title: r.name, lang: r.lang, items: linesFor(r, plan.people * days).filter((x) => !x.endsWith(':')).map((label, i) => ({ key: `${r.id}-${n}-${i}`.slice(0, 80), label, name: label })) }));
}
export const listAsText = (groups) => groups.map((g) => `${g.title}\n${g.items.map((i) => `- ${i.label}`).join('\n')}`).join('\n\n');
// What you can make with what you have. The recipes with the fewest things missing come first.
export function cookWith(have, basic = new Set(), ok = () => true) {
  const got = new Set(have); if (!got.size) return [];
  return RECIPES.filter((r) => r.foods.some((f) => got.has(f)) && ok(r)).map((r) => { const missing = r.foods.filter((f) => !got.has(f) && !basic.has(f)); return { r, missing, hit: r.foods.length - missing.length }; })
    .sort((a, b) => a.missing.length - b.missing.length || b.hit - a.hit || b.r.votes - a.r.votes).slice(0, 24);
}
// Up to three tips: dishes of the same kind that share the most with something you liked. No hidden scores.
export function suggest({ made, saved, ok = () => true }) {
  const liked = RECIPES.filter((r) => made[r.id] === 'yes' || (saved.includes(r.id) && made[r.id] !== 'no')), out = [];
  for (const l of liked.slice(-3).reverse()) {
    const best = RECIPES.filter((r) => !made[r.id] && !saved.includes(r.id) && ok(r) && r.kind === l.kind && !out.some((x) => x.r === r)).map((r) => ({ r, n: r.foods.filter((f) => l.foods.includes(f)).length })).sort((a, b) => b.n - a.n || b.r.votes - a.r.votes)[0];
    if (best?.n) out.push({ r: best.r, why: `Because you like ${l.name}` });
  }
  return out;
}
