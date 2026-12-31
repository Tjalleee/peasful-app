// Turns the short lines of cook-data.js into a recipe: amounts for any number of people, and steps in the chosen language.
import { COOK, VERBS } from './cook-data.js';
import { ALL, WORLD, food } from './food.js';
import { BASIC, FACT, findFood } from './facts.js';
import { WILD_COOK, WILD_FOODS } from './wild-data.js';
import { inLang } from './words.js';

export const KINDS = [['s', 'Soup and stew'], ['c', 'Curry'], ['n', 'Pasta and noodles'], ['r', 'Rice and grains'], ['m', 'Main dishes'], ['o', 'From the oven'], ['b', 'Bread and pancakes'], ['l', 'Salads'], ['d', 'Vegetables and dips'], ['k', 'Small bites and wraps'], ['w', 'Something sweet']];
const CURRY = /^(in|lk|bd|pk|np)-/, dishes = new Map(WORLD.flatMap((g) => g.list.map((d) => [d.id, { ...d, region: g.name }])));
const SAY = new Map(VERBS.trim().split('\n').map((l) => { const [k, en, nl, de, es, fr] = l.split('|'), row = [en, nl, de]; row.es = es; row.fr = fr; return [k, row]; }));
const five = (l) => { const [en, nl, de, es, fr] = l.split('|'), row = [en, nl, de]; row.es = es; row.fr = fr; return row; };
const FOUND = new Map(Object.entries(WILD_FOODS).map(([id, l]) => [id, { id, name: five(l), wild: true }]));
const parse = (id, min, kind, items, steps) => {
  const list = items.split(',').map((x) => { const [f, a] = x.split(' '), [, n, unit] = /^([\d.]+)([a-z]*)$/i.exec(a); return { f: food(f) ?? FOUND.get(f), n: Number(n), unit }; });
  const parts = steps.split(' ').map((s) => { const [, k, who, n] = /^(\w)(\d*)(?::(\d+))?$/.exec(s); return { k, who: [...who].map((i) => list[i - 1].f), n: Number(n ?? 0) }; });
  return { id, min: Number(min), kind: kind === 's' && CURRY.test(id) ? 'c' : kind, list, steps: parts, foods: list.map((x) => x.f), oven: parts.some((p) => 'oOI'.includes(p.k)), blend: parts.some((p) => p.k === 'u') };
};
export const COOKED = new Map(COOK.trim().split('\n').map((l) => { const [id, ...rest] = l.split('|'), d = dishes.get(id); return [id, { ...parse(id, ...rest), name: d.name, land: d.land, what: d.what, region: d.region }]; }));
// Dishes with wild plants stand apart, so nothing ever suggests one to someone who didn't go and look for it.
export const WILD = new Map(WILD_COOK.trim().split('\n').map((l) => { const [id, min, kind, items, steps, ...name] = l.split('|'); return [id, { ...parse(id, min, kind, items, steps), names: five(name.join('|')) }]; }));


// Units: teaspoon, tablespoon, tin, handful, bunch, slice, leaf, clove. One word for one, one for more.
const UNIT = { t: 'tsp|tl|TL|cdta|c. à c.', T: 'tbsp|el|EL|cda|c. à s.', tin: 'tin/tins|blik/blikken|Dose/Dosen|lata/latas|boîte/boîtes', h: 'handful/handfuls|handje/handjes|Handvoll|puñado/puñados|poignée/poignées', b: 'bunch/bunches|bosje/bosjes|Bund|manojo/manojos|botte/bottes', s: 'slice/slices|plak/plakken|Scheibe/Scheiben|rebanada/rebanadas|tranche/tranches', l: 'leaf/leaves|blad/bladeren|Blatt/Blätter|hoja/hojas|feuille/feuilles', c: 'clove/cloves|teen/tenen|Zehe/Zehen|diente/dientes|gousse/gousses' };
const AT = ['en', 'nl', 'de', 'es', 'fr'], PART = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const number = (n) => { const whole = Math.floor(n), rest = PART[n - whole]; return rest ? `${whole || ''}${rest}` : String(n); };
export function howMuch(x, people, lang) {
  const n = (x.n * people) / 2, unit = x.f.id === 'garlic' && !x.unit ? 'c' : x.unit;
  if (unit === 'g' || unit === 'ml') return `${n < 20 ? Math.ceil(n) : Math.round(n / 5) * 5} ${unit}`;
  const v = 'tT'.includes(unit || '-') ? Math.max(0.25, Math.round(n * 4) / 4) : unit === 'tin' || !unit ? Math.max(0.25, Math.ceil(n * 4 - 0.01) / 4) : Math.max(0.5, Math.ceil(n * 2 - 0.01) / 2);
  if (!unit) return number(v);
  const [one, more] = UNIT[unit].split('|')[Math.max(0, AT.indexOf(lang))].split('/');
  return `${number(v)} ${v > 1 && more ? more : one}${unit === 'tin' ? ' (400 g)' : ''}`;
}
// In grams for the shopping list, so the same thing from two dishes adds up. Null when it only makes sense in words.
export function inGrams(x, people) {
  const n = (x.n * people) / 2, num = FACT.get(x.f.id)?.num ?? {};
  if (x.unit === 'g') return Math.ceil(n); if (x.unit === 'tin') return Math.ceil(n * 400); return !x.unit && num.p ? Math.ceil(n * num.p) : null;
}
export const shopping = (c, people, lang) => c.list.map((x) => { const g = inGrams(x, people); return { id: x.f.id, n: g ?? 0, note: g === null ? howMuch(x, people, lang) : '' }; });

export function recipeOf(id, people, lang) {
  const c = COOKED.get(id) ?? WILD.get(id); if (!c) return null;
  const say = (f) => inLang(f.name, lang), names = (l) => l.map(say).join(', ');
  const steps = c.steps.map((s) => inLang(SAY.get(s.k), lang).replace('{x}', () => names(s.who)).replace('{y}', () => (s.who.length ? `${lang === 'fr' ? ' ' : ''}: ${names(s.who)}` : '')).replace('{m}', s.n).replace('{w}', Math.round((s.n * people) / 20) * 10));
  return { name: c.names ? say({ name: c.names }) : c.name, min: c.min, items: c.list.map((x) => `${howMuch(x, people, lang)} ${say(x.f)}`), steps };
}

// What you would still have to buy, not counting what most kitchens have.
export const missing = (c, have) => [...new Set(c.foods)].filter((f) => !have.has(f.id) && !BASIC.has(f.id));
const weight = (() => { const n = new Map(); for (const c of COOKED.values()) for (const f of new Set(c.foods)) n.set(f.id, (n.get(f.id) ?? 0) + 1); return (f) => 1 / Math.sqrt(n.get(f.id) ?? 1); })();
// Dishes like the ones you made or kept. The more unusual the shared ingredient, the more it says.
export function likeThese(refs, pool) {
  const mine = refs.map((r) => COOKED.get(r)).filter(Boolean); if (!mine.length) return [];
  return pool.filter((c) => !refs.includes(c.id)).map((c) => { let best = null, top = 0; for (const m of mine) { let n = c.kind === m.kind ? 0.2 : 0; for (const f of new Set(c.foods)) if (m.foods.includes(f)) n += weight(f); if (n > top) { top = n; best = m; } } return { c, why: best, n: top }; }).filter((x) => x.why && x.n > 0.6).sort((a, b) => b.n - a.n);
}
export { ALL, dishes, findFood };
