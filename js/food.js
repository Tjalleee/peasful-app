// What the app knows about ingredients: their names, where they stand in the shop and which allergens they often hold.
// No stories and no advice: those come from people. See js/wiki.js.
import { FOODS, TOOLS_TEXT } from './food-data.js';
import { FACTS } from './facts-data.js';
import { NAMES2, WORDS } from './links-data.js';
import { SHELF } from './shelf-data.js';
import { inLang } from './words.js';
import { RECIPES } from './recipes.js';

const lines = (s) => s.trim().split('\n');
export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// "=id|English|Dutch|German" opens a group. Everything under it belongs to that group.
function grouped(s, make) { const out = []; for (const l of lines(s)) { const p = l.split('|'); if (l[0] === '=') out.push({ id: p[0].slice(1), name: p.slice(1), list: [] }); else out.at(-1).list.push(make(p, out.at(-1).id)); } return out; }
const thing = (p, group) => ({ id: slug(p[0]), group, name: p.slice(0, 3), tip: ['', '', ''] });
export const GROUPS = grouped(FOODS, thing), ALL = GROUPS.flatMap((g) => g.list), TOOL_GROUPS = grouped(TOOLS_TEXT, thing), TOOLS = TOOL_GROUPS.flatMap((g) => g.list);
const byId = new Map(ALL.map((f) => [f.id, f]));
export const food = (id) => byId.get(id);
export const ALL_SHOP = ['fr', 'es', 'da', 'it', 'sv', 'nb', 'pt', 'pl'];
const NORTH = new Map(lines(NAMES2).map((l) => { const [id, sv, nb, pt, pl] = l.split('|'); return [id, { sv, nb, pt, pl }]; }));
export const SHELVES = new Map(lines(SHELF).map((l) => { const [id, fr, es, da, it] = l.split('|'); return [id, { shop: { fr, es, da, it, ...NORTH.get(id) } }]; }));
for (const f of ALL) { const s = SHELVES.get(f.id).shop; f.name.es = s.es; f.name.fr = s.fr; }
const ALSO = new Map(lines(WORDS).map((l) => { const [id, w] = l.split('|'); return [id, w.split(',')]; }));
// Every name we know for something: three languages, eight shop languages and everyday words.
export const words = (f) => [...f.name, ...(ALSO.get(f.id) ?? []), ...Object.values(SHELVES.get(f.id)?.shop ?? {})];
export const FACT = new Map(lines(FACTS).map((l) => { const [id, shelf, has] = l.split('|'); return [id, { shelf, has }]; }));

// On the safe side: things that often hold it count too.
const HOLDS = {
  nuts: /hazelnut|chestnut|peanut|walnut|almond|cashew|pistachio|pecan|pine nuts|peanut|pesto|marzipan/,
  soy: /soy|tofu|tempeh|edamame|miso|tamari\b|hoisin|chocolate|mayonnaise|kimchi/,
  gluten: /bread|tortilla|spaghetti|penne|gnocchi|udon|soba|couscous|bulgur|seitan|spelt|barley|oat|soy sauce|hoisin|miso|pastry|flour|falafel|stock|buckwheat/,
  sesame: /sesame|tahini|hummus|falafel|za'atar|hoisin/,
};
const LETTER = { G: 'gluten', N: 'nuts', P: 'nuts', S: 'soy', E: 'sesame', M: 'mustard', C: 'celery', L: 'lupin', U: 'sulphites' }, HOLD_OF = new Map(ALL.map((f) => [f.id, new Set([...Object.keys(HOLDS).filter((k) => f.name[0] !== 'chickpea flour' && HOLDS[k].test(f.name[0])), ...[...FACT.get(f.id).has].map((x) => LETTER[x])])]));
const KINDS = ['nuts', 'soy', 'gluten', 'sesame', 'mustard', 'celery', 'lupin', 'sulphites'];
export const holds = (list) => KINDS.filter((k) => list.some((f) => HOLD_OF.get(f.id)?.has(k)));
// What a recipe may hold: from the ingredients we know, and from the words its maker used.
export const holdsIn = (r) => { const known = holds(r.foods.map(food).filter(Boolean)); return KINDS.filter((k) => known.includes(k) || r.has.includes(k)); };
// True when a list holds something to leave out: an allergen, or one ingredient someone doesn't like.
export const blocked = (list, avoid) => avoid.length > 0 && (list.some((f) => avoid.includes(f.id)) || holds(list).some((x) => avoid.includes(x)));

export function createFood({ keeps, h, ui, lang, locale, tr, recipeCard, wiki, helper, fits }) {
  const say = (row) => inLang(row, lang()), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1), named = (code) => { try { return cap(new Intl.DisplayNames([locale()], { type: 'language' }).of(code)); } catch { return code; } };
  const SECTIONS = [
    ['Shop and keep', [['home', 'Cook with what I have', 'Recipes with the fewest things missing'], ['week', 'My week', 'Plan meals, and get the shopping list'], ['basket', 'My shopping list', 'In the order of the shop, for as many people as you like'], ['stock', 'What is in my kitchen', 'With dates, so you see what to eat first'], ['keep', 'How long does it keep?', 'In the cupboard, the fridge and the freezer'], ['label', 'Read a label', 'Paste the ingredients and see what comes from animals']]],
    ['Help while you cook', [['ready', 'All ready at the same time', 'When to start each dish'], ['sums', 'Small sums', 'A different cake tin, and sharing the bill']]],
    ['For me', [['at-my-table', 'Who eats with me', 'And what they leave out'], ['cooked', 'What I cooked', 'Your own diary of dishes'], ['books', 'My collections', 'Recipes that belong together'], ['paste', 'Paste a recipe', 'From a message, a note or a website']]],
    ['Look things up', [['foods', 'Ingredients from A to Z', 'Recipes with it, and tips from people'], ['season', 'In season now', 'And what you can cook with it'], ['swap', 'Make my dish vegan', 'Recipes that come close to a dish you love'], ['health', 'Health and protein', 'What is true, and what to watch'], ['wild', 'Wild food', 'Eight plants that are hard to mistake'], ['safety', 'Allergies and safety', 'What we check, and what we can\'t'], ['sources', 'Where this comes from', 'Every source and every maker']]],
  ];
  const views = {
    'food-guide'() { return ['Kitchen helpers', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">Kitchen helpers</h1>${SECTIONS.map(([title, list]) => `<h2>${title}</h2><div class="list">${list.map(([to, a, b]) => `<a class="door" href="#${to}"><b>${a}</b><span>${b}</span></a>`).join('')}</div>`).join('')}<a class="back" href="#lines">Check what others wrote</a>`, 'cook']; },
    foods() {
      const q = (ui.foodText ?? '').trim().toLowerCase(), has = (f) => !q || words(f).some((x) => x.toLowerCase().includes(q)), groups = GROUPS.map((g) => ({ ...g, list: [...g.list, ...wiki.items('food').filter((x) => x.group === g.id)].filter(has).sort((a, b) => say(a.name).localeCompare(say(b.name), lang())) })).filter((g) => g.list.length);
      return ['Ingredients from A to Z', `<a class="back" href="#food-guide">Kitchen helpers</a><h1 tabindex="-1">Ingredients from A to Z</h1><div class="field" role="search"><label for="foodtext">Search an ingredient</label><input id="foodtext" data-in="foodText" value="${h(ui.foodText ?? '')}" maxlength="60" autocomplete="off"></div>
        ${groups.map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary><div class="words">${g.list.map((f) => `<a class="back" href="#food-${f.id}" translate="no">${h(cap(say(f.name)))}</a>`).join('')}</div></details>`).join('') || `<p>We don't have that one yet.</p><button class="plain" data-act="line-new" data-v="new|food:new">Add it</button>`}`, 'cook'];
    },
    food(id) {
      const f = food(id) ?? wiki.items('food').find((x) => x.id === id); if (!f) return views.foods(); const shop = SHELVES.get(f.id)?.shop, tip = wiki.tip(`food:${f.id}`, f.line ? say(f.tip) : ''), pairs = wiki.pairs(id), l = RECIPES.filter((r) => r.foods.includes(id) && fits(r));
      return [cap(say(f.name)), `<a class="back" href="#foods">Ingredients from A to Z</a><h1 tabindex="-1" translate="no">${h(cap(say(f.name)))}</h1>${tip ? `<section class="good"><p translate="no">${h(tip)}</p></section>` : ''}${f.line ? '' : helper.card(f) + keeps(f)}
        ${l.length ? `<h2>Recipes with it</h2><div class="list">${l.slice(0, 12).map((r) => recipeCard(r)).join('')}</div>` : ''}${pairs.length ? `<section class="card"><h2>Tastes good with</h2>${pairs.map((c) => `<p>${c.map(wiki.link).join(', ')}</p>`).join('')}</section>` : ''}${wiki.extra(`food:${f.id}`)}
        ${shop ? `<details class="card"><summary>What it is called elsewhere</summary><dl>${ALL_SHOP.map((x) => `<dt class="small" translate="no">${h(named(x))}</dt><dd translate="no" lang="${x}">${h(shop[x])}</dd>`).join('')}</dl><p class="small">No native speaker has checked these words yet. With an allergy, don't rely on them.</p></details>` : ''}`, 'cook'];
    },
  };
  return { views, acts: {} };
}
