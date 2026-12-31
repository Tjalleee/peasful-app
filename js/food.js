// The food guide: ingredients, what goes together, meal ideas, dishes of the world, swaps and phrases for eating out.
import { FOODS, PAIRS, MEALS, DISHES, INSTEAD, PHRASES, TOOLS_TEXT } from './food-data.js';
import { FACTS } from './facts-data.js';
import { MADE_OF, NAMES2, PAIRS3, SOUTH, WITH, WORDS } from './links-data.js';
import { MEALS3 } from './meals-data.js';
import { DISHES2, MEALS2, PAIRS2, RESCUE, SAUCES } from './more-data.js';
import { KEEP, SHELF } from './shelf-data.js';
import { sayAloud } from './fit.js';
import { inLang } from './words.js';
import { RECIPES } from './content.js';

const at = { en: 0, nl: 1, de: 2 }, lines = (s) => s.trim().split('\n');
export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// "=id|English|Dutch|German" opens a group. Everything under it belongs to that group.
function grouped(s, make) { const out = []; for (const l of lines(s)) { const p = l.split('|'); if (l[0] === '=') out.push({ id: p[0].slice(1), name: p.slice(1), list: [] }); else out.at(-1).list.push(make(p, out.at(-1).id)); } return out; }
export const GROUPS = grouped(FOODS, (p, group) => ({ id: slug(p[0]), group, name: p.slice(0, 3), tip: p.slice(3, 6) }));
export const ALL = GROUPS.flatMap((g) => g.list);
const byName = new Map(ALL.map((f) => [f.name[0], f])), byId = new Map(ALL.map((f) => [f.id, f]));
export const food = (id) => byId.get(id);
const parts = (l) => l.split(', ').map((x) => byName.get(x) ?? { missing: x });
export const TOOL_GROUPS = grouped(TOOLS_TEXT, (p, group) => ({ id: slug(p[0]), group, name: p.slice(0, 3), tip: p.slice(3, 6) }));
export const TOOLS = TOOL_GROUPS.flatMap((g) => g.list);
const ids = (l) => l.split(',').map((x) => byId.get(x) ?? { missing: x });
export const COMBOS = [...lines(PAIRS).map(parts), ...lines(PAIRS2).map(ids), ...lines(PAIRS3).map(ids)];
const MEALS_MORE = grouped(MEALS3, (p) => ids(p[0]));
export const MEAL_KINDS = [...grouped(MEALS, (p) => parts(p[0])), ...grouped(MEALS2, (p) => ids(p[0]))].map((k) => ({ ...k, list: [...k.list, ...(MEALS_MORE.find((x) => x.id === k.id)?.list ?? [])] }));
export const IDEAS = MEAL_KINDS.flatMap((k) => k.list.map((list, i) => ({ id: `${k.id}-${i}`, kind: k.id, list })));
const MADE = new Map(lines(MADE_OF).filter((l) => l !== '==').map((l) => { const p = l.split('|'); return [p[0], ids(p[1])]; }));
const dish = (p) => ({ id: slug(`${p[0]} ${p[1]}`), list: MADE.get(p[1]) ?? [], land: p[0], name: p[1], what: p.slice(2, 5) }), DISHES_MORE = grouped(DISHES2, dish);
export const WORLD = grouped(DISHES, dish).map((g) => ({ ...g, list: [...g.list, ...(DISHES_MORE.find((x) => x.id === g.id)?.list ?? [])].sort((a, b) => a.land.localeCompare(b.land)) }));
const GOES = new Map(lines(WITH).map((l) => { const p = l.split('|'); return [p[0], ids(p[1])]; }));
export const SAUCE_KINDS = grouped(SAUCES, (p) => ({ id: slug(p[0]), name: p.slice(0, 3), list: ids(p[3]), with: GOES.get(slug(p[0])) ?? [] }));
export const FIXES = grouped(RESCUE, (p) => ({ from: p.slice(0, 3), to: p.slice(3, 6) }));
// Where to keep it, what it is called in four more languages, and when it is in season in north-west Europe.
export const PLACES = lines(KEEP).map((l) => { const [id, ...name] = l.split('|'); return { id, name, list: [] }; });
export const ALL_SHOP = ['fr', 'es', 'da', 'it', 'sv', 'nb', 'pt', 'pl'];
const NORTH = new Map(lines(NAMES2).map((l) => { const [id, sv, nb, pt, pl] = l.split('|'); return [id, { sv, nb, pt, pl }]; }));
const span = (m) => { const [from, to] = (m ?? '').split('-').map(Number); return from ? { from, to } : null; }, WARM = new Map(lines(SOUTH).map((l) => { const [id, m] = l.split('|'); return [id, span(m)]; }));
export const SHELVES = new Map(lines(SHELF).map((l) => { const [id, place, fr, es, da, it, m] = l.split('|'); PLACES.find((p) => p.id === place)?.list.push(byId.get(id)); return [id, { place, shop: { fr, es, da, it, ...NORTH.get(id) }, nw: span(m), south: WARM.get(id) ?? null }]; }));
for (const f of ALL) { const s = SHELVES.get(f.id).shop; f.name.es = s.es; f.name.fr = s.fr; }
// In season for real: not everything that the shop has all year.
export const seasonal = (f, month, region) => { const s = season(f, region); return !!s && !(s.from === 1 && s.to === 12) && ripe(f, month, region); };
// South of the equator the north-west European months shift by half a year. Elsewhere we don't know.
const HALF = (m) => ((m + 5) % 12) + 1;
export const season = (f, region) => { const s = SHELVES.get(f.id); if (!s) return null; if (region === 'south') return s.south; if (region === 'sh') return s.nw && (s.nw.from === 1 && s.nw.to === 12 ? s.nw : { from: HALF(s.nw.from), to: HALF(s.nw.to) }); return region === 'other' ? null : s.nw; };
export const ripe = (f, month, region = 'nw') => { const s = season(f, region); return !!s && (s.from <= s.to ? month >= s.from && month <= s.to : month >= s.from || month <= s.to); };
const ALSO = new Map(lines(WORDS).map((l) => { const [id, w] = l.split('|'); return [id, w.split(',')]; }));
// Every name we know for something: three languages, eight shop languages and everyday words.
const namesOf = (f) => [...f.name, ...(ALSO.get(f.id) ?? []), ...Object.values(SHELVES.get(f.id)?.shop ?? {})];
export { namesOf as words };
// What the app calculates with. See facts-data.js for the codes.
export const FACT = new Map(lines(FACTS).map((l) => { const [id, c, taste, ways, has, swaps, mins, num, pick] = l.split('|'); return [id, { shelf: c[0], role: c[1], colour: c[2], freeze: c[3], taste, ways, has, swaps: swaps.split(',').filter(Boolean), mins: mins.split(' ').filter(Boolean).map((x) => [x[0], Number(x.slice(1))]), num: Object.fromEntries(num.split(' ').filter(Boolean).map((x) => [x[0], Number(x.slice(1))])), pick }]; }));
export const SWAPS = grouped(INSTEAD, (p) => ({ from: p.slice(0, 3), to: p.slice(3, 6) }));
export const SAY = lines(PHRASES).map((l) => { const [lang, ...list] = l.split('|'); return { lang, list }; });

// On the safe side: things that often hold it count too.
const HOLDS = {
  nuts: /hazelnut|chestnut|peanut|walnut|almond|cashew|pistachio|pecan|pine nuts|peanut|pesto|marzipan/,
  soy: /soy|tofu|tempeh|edamame|miso|tamari\b|hoisin|chocolate|mayonnaise|kimchi/,
  gluten: /bread|tortilla|spaghetti|penne|gnocchi|udon|soba|couscous|bulgur|seitan|spelt|barley|oat|soy sauce|hoisin|miso|pastry|flour|falafel|stock|buckwheat/,
  sesame: /sesame|tahini|hummus|falafel|za'atar|hoisin/,
};
const LETTER = { G: 'gluten', N: 'nuts', P: 'nuts', S: 'soy', E: 'sesame', M: 'mustard', C: 'celery', L: 'lupin', U: 'sulphites' }, HOLD_OF = new Map(ALL.map((f) => [f.id, new Set([...Object.keys(HOLDS).filter((k) => f.name[0] !== 'chickpea flour' && HOLDS[k].test(f.name[0])), ...[...FACT.get(f.id).has].map((x) => LETTER[x])])]));
export const holds = (list) => ['nuts', 'soy', 'gluten', 'sesame', 'mustard', 'celery', 'lupin', 'sulphites'].filter((k) => list.some((f) => HOLD_OF.get(f.id)?.has(k)));
// True when a list holds something to leave out: an allergen, or one ingredient someone doesn't like.
export const blocked = (list, avoid) => avoid.length > 0 && (list.some((f) => avoid.includes(f.id)) || holds(list).some((x) => avoid.includes(x)));
export function mealsFor({ words = '', kind = '', avoid = [], with: need = '' }) {
  const q = words.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return IDEAS.filter((m) => (!kind || m.kind === kind) && (!need || m.list.some((f) => f.id === need)) && !blocked(m.list, avoid) && q.every((w) => m.list.some((f) => namesOf(f).some((n) => n.toLowerCase().includes(w)))));
}
const recipesWith = (f) => { const re = new RegExp(`\\b${f.name[0].toLowerCase().replace(/[^a-z ]/g, '.')}(e?s)?\\b`); return RECIPES.filter((r) => r.items.some((i) => re.test(i[2].toLowerCase()))); };

export function createFood({ h, press, ui, lang, locale, tr, recipeCard, send, toast, wiki, helper, leave, region }) {
  const say = (row) => inLang(row, lang()), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const own = (s) => `<span translate="no">${h(s)}</span>`, link = (f) => `<a href="#food-${f.id}" translate="no">${h(say(f.name))}</a>`;
  const named = (type, code) => { try { return cap(new Intl.DisplayNames([locale()], { type }).of(code)); } catch { return code; } };
  const has = (q, ...texts) => !q || texts.flat().some((x) => x.toLowerCase().includes(q)), typed = (k) => (ui[k] ?? '').trim().toLowerCase();
  const find = (id, key, label) => `<div class="field" role="search"><label for="${id}">${label}</label><input id="${id}" data-in="${key}" value="${h(ui[key] ?? '')}" maxlength="60" autocomplete="off"></div>`;
  const mealLine = (m) => cap(m.list.map((f) => say(f.name)).join(', '));
  const mealCard = (m) => `<section class="card"><p class="title" translate="no">${m.list.map(link).join(', ')}</p><div class="chips"><button class="chip" data-act="buy" data-v="${m.list.map((f) => f.id).join(' ')}">Put it on my list</button><button class="chip" data-act="send-meal" data-v="${m.id}">Send it</button></div></section>`;
  const NOTE = '<p class="small">Made with AI help. Cooks and native speakers still need to check it, so tell us what is wrong.</p><a class="back" href="#sources">Where this comes from</a>';
  const month = () => new Date().getMonth() + 1, monthName = (m) => cap(new Intl.DateTimeFormat(locale(), { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, m - 1, 1)));
  const sauceCard = (s) => { return `<section class="card"><h3 translate="no">${h(say(s.name))}</h3><p translate="no">${s.list.map(link).join(', ')}</p>${helper.warn(s.list)}${s.with.length ? `<p class="small"><span>Good with</span>: ${s.with.map(link).join(', ')}</p>` : ''}<div class="chips"><button class="chip" data-act="buy" data-v="${s.list.map((f) => f.id).join(' ')}">Put it on my list</button><button class="chip" data-act="send-sauce" data-v="${s.id}">Send it</button></div></section>`; };
  const dishCard = (d) => `<div><h3 translate="no"><a href="#world-${d.id}">${h(d.name)}</a></h3><p class="small" translate="no">${h(named('region', d.land))}</p><p translate="no">${h(say(d.what))}</p></div>`, dishes = WORLD.flatMap((g) => g.list);
  const every = SAUCE_KINDS.flatMap((k) => k.list), folds = (groups, q, one) => groups.map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary>${one(g)}</details>`).join('') || '<p>Nothing found. Try another word.</p>';
  const chips = (list) => `<div class="words">${list.map((f) => `<a class="back" href="#food-${f.id}" translate="no">${h(cap(say(f.name)))}</a>`).join('')}</div>`;
  // What to know at home and in the shop, on the page of one ingredient.
  const shelfCard = (f) => { const s = SHELVES.get(f.id); if (!s) return ''; const when = season(f, region()); return `<section class="card"><h2>At home and in the shop</h2><p translate="no">${h(say(PLACES.find((p) => p.id === s.place).name))}</p>${when?.from === 1 && when.to === 12 ? '<p>In season all year.</p>' : when ? `<p>In season where you live: <span translate="no">${h(monthName(when.from))} – ${h(monthName(when.to))}</span></p>` : ''}<details><summary>What it is called elsewhere</summary><dl>${ALL_SHOP.map((l) => `<dt class="small" translate="no">${h(named('language', l))}</dt><dd translate="no" lang="${l}">${h(s.shop[l])}</dd>`).join('')}</dl></details></section>`; };
  const SECTIONS = [
    ['Cook now', [['home', 'Meals from what I have', 'And the one thing to buy that gives you the most'], ['build', 'Build a meal', 'Five parts that taste good together'], ['meals', 'What shall we eat?', 'More than a thousand ideas you can filter'], ['ripe', 'In season now', 'What comes from the field each month'], ['colours', 'Cook with one colour', 'Everything green, or orange, or purple'], ['cook', 'Recipes', 'Ours, and tips from everyone to make them better']]],
    ['Shop and keep', [['week', 'My week', 'Plan meals, and get the shopping list'], ['basket', 'My shopping list', 'In the order of the shop, for as many people as you like'], ['stock', 'What is in my kitchen', 'With dates, so you see what to eat first'], ['abroad', 'Shopping abroad', 'What every ingredient is called in eight more languages'], ['practice', 'Words for the market', 'Learn what your food is called somewhere else'], ['label', 'Read a label', 'Paste the ingredients and see what comes from animals'], ['keep', 'Where does it go?', 'Counter, fridge, jar or a glass of water'], ['freezer', 'What can go in the freezer?', 'And what better not']]],
    ['Help while you cook', [['times', 'How long does it take?', 'Times for boiling, steaming, frying and roasting, with a timer'], ['ready', 'All ready at the same time', 'When to start each dish'], ['sums', 'Small sums', 'Water for rice, a group, a cake tin, bread and the bill'], ['measure', 'Cups, spoons and grams', 'Turn a foreign recipe into grams'], ['taste', 'What is it missing?', 'Find what your dish needs'], ['rescue', 'What went wrong?', 'Quick help when something fails in the kitchen'], ['sauces', 'Sauces and spice mixes', 'A good sauce turns anything into dinner'], ['instead', 'Instead of', 'What to use for milk, eggs, cheese, meat and fish']]],
    ['For me', [['at-my-table', 'Who eats with me', 'And what they leave out'], ['cooked', 'What I cooked', 'Your own diary of dishes'], ['books', 'My collections', 'Recipes that belong together'], ['paste', 'Paste a recipe', 'From a message, a note or a website']]],
    ['Look things up', [['garden', 'Grow your own', 'What to sow now, from windowsill to garden'], ['wild', 'Wild food', 'Eight plants that are hard to mistake, and ten dishes'], ['health', 'Health and protein', 'What is true, and what to watch'], ['safety', 'Allergies and safety', 'What we check, and what we can\'t'], ['sources', 'Where this comes from', 'Every source, and what we wrote ourselves'], ['foods', 'Ingredients from A to Z', 'What to do with them, and what they taste good with'], ['tools', 'Things for the kitchen', 'What each one is good for, and what works just as well'], ['world', 'Dishes from around the world', 'Plant-based by tradition, or almost'], ['say', 'Say it when you eat out', 'What you eat, in many languages']]],
  ];
  const more = (n, key) => (n > (ui[key] ?? 30) ? `<button class="plain" data-act="more-food" data-v="${key}">Show more</button>` : '');

  const shelf = (groups, kind, q) => groups.map((g) => ({ ...g, list: [...g.list, ...wiki.items(kind).filter((x) => x.group === g.id)].filter((f) => has(q, namesOf(f))).sort((a, b) => say(a.name).localeCompare(say(b.name), lang())) })).filter((g) => g.list.length).map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary><div class="words">${g.list.map((f) => `<a class="back" href="#${kind}-${f.id}" translate="no">${h(cap(say(f.name)))}</a>`).join('')}</div></details>`).join('') || `<p>We don't have that one yet.</p><button class="plain" data-act="line-new" data-v="new|${kind}:new">Add it</button>`;
  // One page for an ingredient or a kitchen thing: names, the text, what goes with it, and what everyone adds.
  const page = (f, kind, up, label, middle) => { const others = Object.keys(at).filter((l) => l !== lang() && !f.line && f.name[at[l]] !== say(f.name)); return [cap(say(f.name)), `<a class="back" href="#${up}">${label}</a><h1 tabindex="-1" translate="no">${h(cap(say(f.name)))}</h1>${others.length ? `<p class="small" translate="no">${others.map((l) => h(f.name[at[l]])).join(', ')}</p>` : ''}<section class="good"><p translate="no" ${f.line ? `lang="${f.line.lang}"` : ''}>${h(wiki.tip(`${kind}:${f.id}`, say(f.tip)))}</p></section>${middle}${wiki.extra(`${kind}:${f.id}`)}${NOTE}`, 'cook']; };
  const views = {
    'food-guide'() { return ['The food guide', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">The food guide</h1><p>Made to be corrected by everyone. Works offline.</p><a class="main" href="#find">Search everything</a>${SECTIONS.map(([title, list]) => `<h2>${title}</h2><div class="list">${list.map(([to, a, b]) => `<a class="door" href="#${to}"><b>${a}</b><span>${b}</span></a>`).join('')}</div>`).join('')}<a class="back" href="#lines">Check what others wrote</a>${NOTE}`, 'cook']; },
    tools() { const q = typed('toolText'); return ['Things for the kitchen', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Things for the kitchen</h1><p>You need less than you think: a knife, a board, a pan and a pot.</p>${find('tooltext', 'toolText', 'Search')}${shelf(TOOL_GROUPS, 'tool', q)}${NOTE}`, 'cook']; },
    tool(id) { const t = [...TOOLS, ...wiki.items('tool')].find((x) => x.id === id); if (!t) return views.tools(); return page(t, 'tool', 'tools', 'Things for the kitchen', ''); },
    foods() {
      const q = typed('foodText');
      return ['Ingredients from A to Z', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Ingredients from A to Z</h1>${find('foodtext', 'foodText', 'Search an ingredient')}
        ${shelf(GROUPS, 'food', q)}${NOTE}`, 'cook'];
    },
    food(id) {
      const f = food(id) ?? wiki.items('food').find((x) => x.id === id); if (!f) return views.foods();
      const pairs = COMBOS.filter((c) => c.includes(f)), meals = mealsFor({ with: id, avoid: leave() }), made = dishes.filter((d) => d.list.includes(f)), recipes = recipesWith(f), extra = wiki.pairs(id);
      const sauces = every.filter((s) => s.list.includes(f));
      return page(f, 'food', 'foods', 'Ingredients from A to Z', `${helper.card(f)}${shelfCard(f)}
        ${pairs.length + extra.length ? `<section class="card"><h2>Tastes good with</h2>${pairs.map((c) => `<p>${c.filter((x) => x !== f).map(link).join(', ')}</p>`).join('')}${extra.map((c) => `<p>${c.map(wiki.link).join(', ')}</p>`).join('')}</section>` : ''}
        ${sauces.length ? `<details class="card"><summary>Sauces and spice mixes with it</summary>${sauces.map(sauceCard).join('')}</details>` : ''}
        ${made.length ? `<details class="card"><summary>Dishes of the world with it</summary>${made.map(dishCard).join('')}</details>` : ''}
        ${recipes.length ? `<h2>Recipes with it</h2><div class="list">${recipes.slice(0, 4).map((r) => recipeCard(r)).join('')}</div>` : ''}
        ${meals.length ? `<h2>Meal ideas with it</h2><div class="list">${meals.slice(0, 8).map(mealCard).join('')}</div>` : ''}`);
    },
    ripe() {
      const m = ui.ripeMonth ?? month(), list = ALL.filter((f) => ripe(f, m, region())), groups = GROUPS.map((g) => ({ ...g, list: list.filter((f) => f.group === g.id) })).filter((g) => g.list.length);
      return ['In season now', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">In season now</h1><p>${region() === 'other' ? "We don't know yet what grows where you live. Your local market does." : 'From the field or from winter storage, for the region you chose. A rough guide: weather and place change it.'}</p><a class="back" href="#cook">Change where you live</a><div class="field"><label for="ripemonth">Month</label><select id="ripemonth" data-in="ripeMonth" translate="no">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${m === i + 1 ? 'selected' : ''}>${h(monthName(i + 1))}</option>`).join('')}</select></div>${groups.map((g) => `<section class="card"><h2 translate="no">${h(say(g.name))}</h2>${chips(g.list)}</section>`).join('')}${NOTE}`, 'cook'];
    },
    keep() { return ['Where does it go?', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Where does it go?</h1><p>The right place keeps food good for longer, so less is thrown away. The date on the packet comes first.</p>${folds(PLACES, '', (g) => chips(g.list))}${NOTE}`, 'cook']; },
    abroad() {
      const q = typed('abroadText'), l = ui.abroad ?? 'fr', list = ALL.filter((f) => has(q, namesOf(f))), n = ui.abroadMore ?? 30;
      return ['Shopping abroad', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Shopping abroad</h1><div class="chips" role="group" aria-label="Language">${ALL_SHOP.map((x) => `<button class="chip" data-act="abroad" data-v="${x}" aria-pressed="${x === l}" translate="no">${h(named('language', x))}</button>`).join('')}</div>${find('abroadtext', 'abroadText', 'Search an ingredient')}<section class="card"><dl>${list.slice(0, n).map((f) => `<dt class="small" translate="no">${h(cap(say(f.name)))}</dt><dd translate="no" lang="${l}">${h(SHELVES.get(f.id).shop[l])}</dd>`).join('')}</dl>${list.length ? '' : '<p>Nothing found. Try another word.</p>'}</section>${more(list.length, 'abroadMore')}<a class="back" href="#say">Say it when you eat out</a><section class="alert"><p><b>An allergy? Don't rely on this.</b> No native speaker has checked these lines yet.</p></section>`, 'cook'];
    },
    sauces() {
      const q = typed('sauceText'), groups = SAUCE_KINDS.map((g) => ({ ...g, list: g.list.filter((s) => has(q, s.name, s.list.flatMap(namesOf)) && !blocked(s.list, leave())) })).filter((g) => g.list.length), one = every.find((s) => s.id === ui.saucePick);
      return ['Sauces and spice mixes', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Sauces and spice mixes</h1><p>Start with the first ingredient and add the rest bit by bit. Taste as you go. Salt is up to you.</p><button class="main" data-act="any-sauce">Surprise me</button>${one ? `<div aria-live="polite">${sauceCard(one)}</div>` : ''}${find('saucetext', 'sauceText', 'What do you have at home?')}${folds(groups, q, (g) => g.list.map(sauceCard).join(''))}<p class="small">Always check the packets.</p>${NOTE}`, 'cook'];
    },
    rescue() {
      const q = typed('rescueText'), groups = FIXES.map((g) => ({ ...g, list: g.list.filter((x) => has(q, x.from, say(x.to))) })).filter((g) => g.list.length);
      return ['What went wrong?', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">What went wrong?</h1><p>It happens in every kitchen. Most of it can still be dinner.</p>${find('rescuetext', 'rescueText', 'What is the problem?')}${folds(groups, q, (g) => `<dl>${g.list.map((x) => `<dt translate="no"><b>${h(say(x.from))}</b></dt><dd translate="no">${h(say(x.to))}</dd>`).join('')}</dl>`)}<section class="alert"><p><b>Oil on fire?</b> Never use water. Get everyone out, close the door and call the fire brigade.</p></section><a class="back" href="#learn">More help for beginners</a>${NOTE}`, 'cook'];
    },
    meals() {
      const list = mealsFor({ words: ui.mealText ?? '', kind: ui.mealKind ?? '', avoid: leave() }), n = ui.mealMore ?? 30, one = IDEAS.find((m) => m.id === ui.mealPick);
      return ['What shall we eat?', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">What shall we eat?</h1><p>Ideas, not recipes. Take the words as a start and make it yours.</p>
        <button class="main" data-act="any-meal">Surprise me</button>${one ? `<div aria-live="polite">${mealCard(one)}</div>` : ''}${find('mealtext', 'mealText', 'What do you have at home?')}
        <div class="chips" role="group" aria-label="Kind of dish">${MEAL_KINDS.map((k) => `<button class="chip" data-act="meal-kind" data-v="${k.id}" aria-pressed="${ui.mealKind === k.id}" translate="no">${h(say(k.name))}</button>`).join('')}</div>
        ${helper.leaveChips()}
        <p class="small" role="status">${list.length === 1 ? '1 idea' : `${list.length} ideas`}. Always check the packets.</p><div class="list">${list.slice(0, n).map(mealCard).join('')}</div>${more(list.length, 'mealMore')}`, 'cook'];
    },
    world() {
      const q = typed('worldText'), groups = WORLD.map((g) => ({ ...g, list: g.list.filter((d) => has(q, d.name, say(d.what), named('region', d.land), d.list.flatMap((f) => f.name))) })).filter((g) => g.list.length);
      return ['Dishes from around the world', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Dishes from around the world</h1><a class="main" href="#cook-world">Cook one of them</a><p>Every home makes them differently. When you eat out, always ask about butter, stock, egg and fish sauce.</p>${find('worldtext', 'worldText', 'A country, a dish or an ingredient')}
        ${groups.map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary>${g.list.map(dishCard).join('')}</details>`).join('') || '<p>Nothing found. Try another word.</p>'}${NOTE}`, 'cook'];
    },
    'world-dish'(id) {
      const d = dishes.find((x) => x.id === id); if (!d) return views.world(); const near = dishes.filter((x) => x !== d && x.list.filter((f) => d.list.includes(f)).length > 1).slice(0, 5);
      return [d.name, `<a class="back" href="#world">Dishes from around the world</a><h1 tabindex="-1" translate="no">${h(d.name)}</h1><p class="small" translate="no">${h(named('region', d.land))}</p><section class="good"><p translate="no">${h(say(d.what))}</p></section><section class="card"><h2>Mostly made of</h2><p>${d.list.map(link).join(', ')}</p><div class="chips"><button class="chip" data-act="buy" data-v="${d.list.map((f) => f.id).join(' ')}">Put it on my list</button><button class="chip" data-act="send-dish" data-v="${d.id}">Send it</button></div></section>${helper.howTo(d.id)}${near.length ? `<h2>Family of this dish</h2><section class="card">${near.map(dishCard).join('')}</section>` : ''}${NOTE}`, 'cook'];
    },
    sauce(id) { const s = every.find((x) => x.id === id); return s ? [say(s.name), `<a class="back" href="#sauces">Sauces and spice mixes</a><h1 tabindex="-1" translate="no">${h(say(s.name))}</h1>${sauceCard(s)}<p>Start with the first ingredient and add the rest bit by bit. Taste as you go. Salt is up to you.</p>${NOTE}`, 'cook'] : views.sauces(); },
    instead() {
      const q = typed('insteadText'), groups = SWAPS.map((g) => ({ ...g, list: g.list.filter((x) => has(q, x.from, say(x.to))) })).filter((g) => g.list.length);
      return ['Instead of', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Instead of</h1>${find('insteadtext', 'insteadText', 'What do you want to replace?')}
        ${groups.map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary><dl>${g.list.map((x) => `<dt translate="no"><b>${h(say(x.from))}</b></dt><dd translate="no">${h(say(x.to))}</dd>`).join('')}</dl></details>`).join('') || '<p>Nothing found. Try another word.</p>'}<a class="back" href="#swap">Find the plant version of a whole dish</a>${NOTE}`, 'cook'];
    },
    say(code) {
      const s = SAY.find((x) => x.lang === code);
      if (!s) return ['Say it when you eat out', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Say it when you eat out</h1><p>Pick a language and show the screen to the cook.</p><div class="chips">${SAY.map((x) => ({ x, name: named('language', x.lang) })).sort((a, b) => a.name.localeCompare(b.name, lang())).map(({ x, name }) => `<a class="chip link-chip" href="#say-${x.lang}" translate="no">${h(name)}</a>`).join('')}</div>`, 'cook'];
      const mine = SAY.find((x) => x.lang === lang());
      return [named('language', code), `<a class="back" href="#say">Say it when you eat out</a><h1 tabindex="-1" translate="no">${h(named('language', code))}</h1>${s.list.map((x, i) => `<section class="card"><p class="now" translate="no" lang="${code}" dir="auto">${h(x)}</p><p class="small" translate="no">${h(mine.list[i])}</p>${'speechSynthesis' in window ? `<button class="link" data-act="speak" data-v="${code}:${i}">Read it out</button>` : ''}</section>`).join('')}
        <section class="alert"><p><b>An allergy? Don't rely on this.</b> No native speaker has checked these lines yet.</p></section>`, 'cook'];
    },
  };
  const acts = {
    'send-meal': (v) => send(mealLine(IDEAS.find((m) => m.id === v)), '', 'Copied. Paste it to someone.'),
    'send-sauce': (v) => { const s = every.find((x) => x.id === v); return send(`${say(s.name)}: ${s.list.map((f) => say(f.name)).join(', ')}`, '', 'Copied. Paste it to someone.'); },
    'send-dish': (v) => { const d = dishes.find((x) => x.id === v); return send(`${d.name} (${named('region', d.land)}): ${say(d.what)}`, '', 'Copied. Paste it to someone.'); },
    'any-sauce': () => { const l = every.filter((s) => !blocked(s.list, leave())); ui.saucePick = l[Math.floor(Math.random() * l.length)]?.id; },
    abroad: (v) => { ui.abroad = v; },
    'any-meal': () => { const l = mealsFor({ words: ui.mealText ?? '', kind: ui.mealKind ?? '', avoid: leave() }); if (!l.length) { toast('Nothing fits all of that. Try fewer filters.'); return; } ui.mealPick = l[Math.floor(Math.random() * l.length)].id; },
    'meal-kind': (v) => { ui.mealKind = ui.mealKind === v ? '' : v; ui.mealMore = 30; ui.mealPick = ''; },
    'more-food': (v) => { ui[v] = (ui[v] ?? 30) + 30; },
    speak: (v) => { const [code, i] = v.split(':'), words = SAY.find((x) => x.lang === code).list[i]; if (!sayAloud(words, code)) toast('There is no voice for this language on your device. You can add one in its settings, under accessibility or speech.'); },
  };
  return { views, acts };
}
