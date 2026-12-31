// The food guide: ingredients, what goes together, meal ideas, dishes of the world, swaps and phrases for eating out.
import { FOODS, PAIRS, MEALS, DISHES, INSTEAD, PHRASES, TOOLS_TEXT } from './food-data.js';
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
export const COMBOS = lines(PAIRS).map(parts);
export const MEAL_KINDS = grouped(MEALS, (p) => parts(p[0]));
export const IDEAS = MEAL_KINDS.flatMap((k) => k.list.map((list, i) => ({ id: `${k.id}-${i}`, kind: k.id, list })));
export const WORLD = grouped(DISHES, (p) => ({ land: p[0], name: p[1], what: p.slice(2, 5) }));
export const SWAPS = grouped(INSTEAD, (p) => ({ from: p.slice(0, 3), to: p.slice(3, 6) }));
export const SAY = lines(PHRASES).map((l) => { const [lang, ...list] = l.split('|'); return { lang, list }; });

// On the safe side: things that often hold it count too.
const HOLDS = {
  nuts: /hazelnut|chestnut|peanut|walnut|almond|cashew|pistachio|pecan|pine nuts|peanut|pesto|marzipan/,
  soy: /soy|tofu|tempeh|edamame|miso|tamari\b|hoisin|chocolate|mayonnaise|kimchi/,
  gluten: /bread|tortilla|spaghetti|penne|gnocchi|udon|soba|couscous|bulgur|seitan|spelt|barley|oat|soy sauce|hoisin|miso|pastry|flour|falafel|stock|buckwheat/,
  sesame: /sesame|tahini|hummus|falafel|za'atar|hoisin/,
};
export const holds = (list) => Object.keys(HOLDS).filter((k) => list.some((f) => f.name[0] !== 'chickpea flour' && HOLDS[k].test(f.name[0])));
export function mealsFor({ words = '', kind = '', avoid = [], with: need = '' }) {
  const q = words.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return IDEAS.filter((m) => (!kind || m.kind === kind) && (!need || m.list.some((f) => f.id === need)) && !holds(m.list).some((x) => avoid.includes(x)) && q.every((w) => m.list.some((f) => f.name.some((n) => n.toLowerCase().includes(w)))));
}
const recipesWith = (f) => { const re = new RegExp(`\\b${f.name[0].toLowerCase().replace(/[^a-z ]/g, '.')}(e?s)?\\b`); return RECIPES.filter((r) => r.items.some((i) => re.test(i[2].toLowerCase()))); };

export function createFood({ h, press, ui, lang, locale, tr, recipeCard, send, toast, wiki }) {
  const say = (row) => row[at[lang()] ?? 0], cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const own = (s) => `<span translate="no">${h(s)}</span>`, link = (f) => `<a href="#food-${f.id}" translate="no">${h(say(f.name))}</a>`;
  const named = (type, code) => { try { return cap(new Intl.DisplayNames([locale()], { type }).of(code)); } catch { return code; } };
  const has = (q, ...texts) => !q || texts.flat().some((x) => x.toLowerCase().includes(q)), typed = (k) => (ui[k] ?? '').trim().toLowerCase();
  const find = (id, key, label) => `<div class="field" role="search"><label for="${id}">${label}</label><input id="${id}" data-in="${key}" value="${h(ui[key] ?? '')}" maxlength="60" autocomplete="off"></div>`;
  const mealLine = (m) => cap(m.list.map((f) => say(f.name)).join(', '));
  const mealCard = (m) => `<section class="card"><p class="title" translate="no">${m.list.map(link).join(', ')}</p><button class="link" data-act="send-meal" data-v="${m.id}">Send it</button></section>`;
  const NOTE = '<p class="small">Made with AI help. Cooks and native speakers still need to check it, so tell us what is wrong.</p>';
  const doors = [['foods', 'Ingredients from A to Z', 'What to do with them, and what they taste good with'], ['tools', 'Things for the kitchen', 'What each one is good for, and what works just as well'], ['cook', 'Recipes', 'Ours, and tips from everyone to make them better'], ['meals', 'What shall we eat?', 'Hundreds of ideas you can filter by what you have'], ['world', 'Dishes from around the world', 'Plant-based by tradition, or almost'], ['instead', 'Instead of', 'What to use for milk, eggs, cheese, meat and fish'], ['say', 'Say it when you eat out', 'What you eat, in many languages']];
  const more = (n, key) => (n > (ui[key] ?? 30) ? `<button class="plain" data-act="more-food" data-v="${key}">Show more</button>` : '');

  const shelf = (groups, kind, q) => groups.map((g) => ({ ...g, list: [...g.list, ...wiki.items(kind).filter((x) => x.group === g.id)].filter((f) => has(q, f.name)).sort((a, b) => say(a.name).localeCompare(say(b.name), lang())) })).filter((g) => g.list.length).map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary><div class="words">${g.list.map((f) => `<a class="back" href="#${kind}-${f.id}" translate="no">${h(cap(say(f.name)))}</a>`).join('')}</div></details>`).join('') || `<p>We don't have that one yet.</p><button class="plain" data-act="line-new" data-v="new|${kind}:new">Add it</button>`;
  // One page for an ingredient or a kitchen thing: names, the text, what goes with it, and what everyone adds.
  const page = (f, kind, up, label, middle) => { const others = Object.keys(at).filter((l) => l !== lang() && !f.line); return [cap(say(f.name)), `<a class="back" href="#${up}">${label}</a><h1 tabindex="-1" translate="no">${h(cap(say(f.name)))}</h1>${others.length ? `<p class="small" translate="no">${others.map((l) => h(f.name[at[l]])).join(', ')}</p>` : ''}<section class="good"><p translate="no" ${f.line ? `lang="${f.line.lang}"` : ''}>${h(wiki.tip(`${kind}:${f.id}`, say(f.tip)))}</p></section>${middle}${wiki.extra(`${kind}:${f.id}`)}${NOTE}`, 'cook']; };
  const views = {
    'food-guide'() { return ['The food guide', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">The food guide</h1><p>Made to be corrected by everyone. Works offline.</p><a class="main" href="#lines">Check what others wrote</a><div class="list">${doors.map(([to, a, b]) => `<a class="door" href="#${to}"><b>${a}</b><span>${b}</span></a>`).join('')}</div>${NOTE}`, 'cook']; },
    tools() { const q = typed('toolText'); return ['Things for the kitchen', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Things for the kitchen</h1><p>You need less than you think: a knife, a board, a pan and a pot.</p>${find('tooltext', 'toolText', 'Search')}${shelf(TOOL_GROUPS, 'tool', q)}${NOTE}`, 'cook']; },
    tool(id) { const t = [...TOOLS, ...wiki.items('tool')].find((x) => x.id === id); if (!t) return views.tools(); return page(t, 'tool', 'tools', 'Things for the kitchen', ''); },
    foods() {
      const q = typed('foodText');
      return ['Ingredients from A to Z', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Ingredients from A to Z</h1>${find('foodtext', 'foodText', 'Search an ingredient')}
        ${shelf(GROUPS, 'food', q)}${NOTE}`, 'cook'];
    },
    food(id) {
      const f = food(id) ?? wiki.items('food').find((x) => x.id === id); if (!f) return views.foods();
      const pairs = COMBOS.filter((c) => c.includes(f)), meals = mealsFor({ with: id }), recipes = recipesWith(f), extra = wiki.pairs(id);
      return page(f, 'food', 'foods', 'Ingredients from A to Z', `
        ${pairs.length + extra.length ? `<section class="card"><h2>Tastes good with</h2>${pairs.map((c) => `<p>${c.filter((x) => x !== f).map(link).join(', ')}</p>`).join('')}${extra.map((c) => `<p>${c.map(wiki.link).join(', ')}</p>`).join('')}</section>` : ''}
        ${recipes.length ? `<h2>Recipes with it</h2><div class="list">${recipes.slice(0, 4).map((r) => recipeCard(r)).join('')}</div>` : ''}
        ${meals.length ? `<h2>Meal ideas with it</h2><div class="list">${meals.slice(0, 8).map(mealCard).join('')}</div>` : ''}`);
    },
    meals() {
      const list = mealsFor({ words: ui.mealText ?? '', kind: ui.mealKind ?? '', avoid: ui.mealAvoid ?? [] }), n = ui.mealMore ?? 30, one = IDEAS.find((m) => m.id === ui.mealPick);
      return ['What shall we eat?', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">What shall we eat?</h1><p>Ideas, not recipes. Take the words as a start and make it yours.</p>
        <button class="main" data-act="any-meal">Surprise me</button>${one ? `<div aria-live="polite">${mealCard(one)}</div>` : ''}${find('mealtext', 'mealText', 'What do you have at home?')}
        <div class="chips" role="group" aria-label="Kind of dish">${MEAL_KINDS.map((k) => `<button class="chip" data-act="meal-kind" data-v="${k.id}" aria-pressed="${ui.mealKind === k.id}" translate="no">${h(say(k.name))}</button>`).join('')}</div>
        <div class="chips" role="group" aria-label="Leave out">${[['nuts', 'No nuts'], ['soy', 'No soy'], ['gluten', 'No gluten'], ['sesame', 'No sesame']].map(([k, l]) => press('meal-avoid', k, l, (ui.mealAvoid ?? []).includes(k))).join('')}</div>
        <p class="small" role="status">${list.length === 1 ? '1 idea' : `${list.length} ideas`}. Always check the packets.</p><div class="list">${list.slice(0, n).map(mealCard).join('')}</div>${more(list.length, 'mealMore')}`, 'cook'];
    },
    world() {
      const q = typed('worldText'), groups = WORLD.map((g) => ({ ...g, list: g.list.filter((d) => has(q, d.name, say(d.what), named('region', d.land))) })).filter((g) => g.list.length);
      return ['Dishes from around the world', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Dishes from around the world</h1><p>Every home makes them differently. When you eat out, always ask about butter, stock, egg and fish sauce.</p>${find('worldtext', 'worldText', 'A country, a dish or an ingredient')}
        ${groups.map((g) => `<details class="card" ${q ? 'open' : ''}><summary><span translate="no">${h(say(g.name))}</span></summary>${g.list.map((d) => `<div><h3 translate="no">${h(d.name)}</h3><p class="small" translate="no">${h(named('region', d.land))}</p><p translate="no">${h(say(d.what))}</p></div>`).join('')}</details>`).join('') || '<p>Nothing found. Try another word.</p>'}${NOTE}`, 'cook'];
    },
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
  const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const acts = {
    'send-meal': (v) => send(mealLine(IDEAS.find((m) => m.id === v)), '', 'Copied. Paste it to someone.'),
    'any-meal': () => { const l = mealsFor({ words: ui.mealText ?? '', kind: ui.mealKind ?? '', avoid: ui.mealAvoid ?? [] }); if (!l.length) { toast('Nothing fits all of that. Try fewer filters.'); return; } ui.mealPick = l[Math.floor(Math.random() * l.length)].id; },
    'meal-kind': (v) => { ui.mealKind = ui.mealKind === v ? '' : v; ui.mealMore = 30; ui.mealPick = ''; },
    'meal-avoid': (v) => { ui.mealAvoid = flip(ui.mealAvoid ?? [], v); ui.mealPick = ''; },
    'more-food': (v) => { ui[v] = (ui[v] ?? 30) + 30; },
    speak: (v) => { const [code, i] = v.split(':'), u = new SpeechSynthesisUtterance(SAY.find((x) => x.lang === code).list[i]); u.lang = code; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); },
  };
  return { views, acts };
}
