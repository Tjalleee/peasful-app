// What is in season, and how long food keeps. Both from public sources, see js/season-data.js.
import { KEEP, SEASONS } from './season-data.js';
import { GROUPS, food } from './food.js';
import { RECIPES } from './recipes.js';
import { inLang } from './words.js';

const lines = (s) => s.trim().split('\n').map((l) => l.split('|'));
export const KEEPS = new Map(lines(KEEP).map(([id, shelf, cold, openShelf, openCold, frozen]) => [id, { shelf, cold, openShelf, openCold, frozen }]));
export const CALENDAR = new Map(lines(SEASONS).map(([climate, season, ids]) => [`${climate}-${season}`, ids.split(' ')]));
export const KEEP_SOURCE = 'https://catalog.data.gov/dataset/fsis-foodkeeper-data', SEASON_SOURCE = 'https://agriculture.ec.europa.eu/farming/crops/fruit-and-vegetables/calendar_en';
export const CLIMATES = { sea: 'Netherlands, Belgium, Ireland, Denmark and around', land: 'France, Germany, Austria, Poland and around', south: 'Spain, Italy, Greece, Portugal and around' }, NAMES = { spring: 'spring', summer: 'summer', autumn: 'autumn', winter: 'winter' };
export const seasonOf = (month) => ['winter', 'spring', 'summer', 'autumn'][Math.floor((month % 12) / 3)];
const SOUTH = /\/(Madrid|Lisbon|Rome|Athens|Malta|Nicosia|Vatican|San_Marino|Andorra|Gibraltar|Monaco|Zagreb)$/, LAND = /\/(Paris|Berlin|Busingen|Vienna|Budapest|Warsaw|Prague|Bratislava|Ljubljana|Sofia|Bucharest|Luxembourg|Zurich|Vaduz)$/, SEA = /^Europe\/(Amsterdam|Brussels|Dublin|Copenhagen|Helsinki|Stockholm|Riga|Tallinn|Vilnius)$/;
// A first guess from the clock of the phone. '' means that the calendar doesn't cover that place.
export const guessClimate = (zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') => (SOUTH.test(zone) ? 'south' : LAND.test(zone) ? 'land' : SEA.test(zone) ? 'sea' : '');
export const inSeason = (climate, month) => CALENDAR.get(`${climate}-${seasonOf(month)}`) ?? [];
// Recipes that use the most of what is in season come first.
export const seasonRecipes = (list, ok = () => true) => RECIPES.filter((r) => r.foods.slice(0, 4).some((f) => list.includes(f)) && ok(r)).map((r) => ({ r, n: r.foods.slice(0, 4).filter((f) => list.includes(f)).length })).sort((a, b) => b.n - a.n || b.r.votes - a.r.votes).map((x) => x.r);
const UNIT = { d: 'day', w: 'week', m: 'month', y: 'year' };
export function timeOf(v, locale) { const m = /^(?:(\d+)-)?(\d+)([dwmy])[ks]?$/.exec(v); return m ? `${m[1] ? `${m[1]}-` : ''}${new Intl.NumberFormat(locale, { style: 'unit', unit: UNIT[m[3]], unitDisplay: 'long' }).format(Number(m[2]))}` : ''; }

export function createSeason({ h, press, lang, locale, month, climate, recipeCard, ok }) {
  const say = (f) => inLang(f.name, lang()), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1), link = (f) => `<a class="back" href="#food-${f.id}" translate="no">${h(cap(say(f)))}</a>`, out = (u, t) => `<a href="${u}" target="_blank" rel="noreferrer">${t}</a>`;
  const t = (v) => `<b translate="no">${h(timeOf(v, locale()))}</b>`;
  const rows = (k) => [
    k.shelf === 'ripe' ? '<p>On the counter until it is ripe</p>' : k.shelf ? `<p>In the cupboard or on the counter: ${t(k.shelf)}</p>` : '',
    k.cold === 'no' ? '<p>Better not in the fridge</p>' : k.cold ? `<p>${k.shelf === 'ripe' ? 'Ripe, in the fridge' : 'In the fridge'}: ${t(k.cold)}</p>` : '',
    k.openShelf && k.openShelf !== 'no' ? `<p>Open, in the cupboard: ${t(k.openShelf)}</p>` : '', k.openCold ? `<p>Open, in the fridge: ${t(k.openCold)}</p>` : '',
    k.frozen === 'no' ? '<p>Better not in the freezer</p>' : k.frozen ? `<p>${k.frozen.endsWith('k') ? 'Cooked, in the freezer' : k.frozen.endsWith('s') ? 'In pieces, in the freezer' : 'In the freezer'}: ${t(k.frozen)}</p>` : ''].join('');
  // For the page of one ingredient.
  const card = (f) => { const k = KEEPS.get(f.id), c = climate(), when = Object.keys(NAMES).filter((s) => CALENDAR.get(`${c}-${s}`)?.includes(f.id)); return `${k ? `<section class="card"><h2>How long does it keep?</h2>${rows(k)}<p class="small">A guide for the best taste. Look and smell too, and the date on the packet comes first. From ${out(KEEP_SOURCE, 'FoodKeeper, USDA')}.</p></section>` : ''}${when.length ? `<section class="card"><h2>In season</h2>${when.map((s) => `<p>${cap(NAMES[s])}</p>`).join('')}<a class="back" href="#season">What is in season now</a></section>` : ''}`; };
  const views = {
    season() {
      const c = climate(), l = inSeason(c, month()), best = seasonRecipes(l, ok).slice(0, 12), now = seasonOf(month());
      return ['In season now', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">In season now</h1><div class="chips" role="group" aria-label="Where do you live?">${Object.entries(CLIMATES).map(([k, n]) => press('climate', k, n, c === k)).join('')}</div>
        ${l.length ? `<section class="card"><h2>${cap(NAMES[now])}</h2><div class="words">${l.map((x) => link(food(x))).join('')}</div></section>${best.length ? `<h2>Recipes with it</h2><div class="list">${best.map((r) => recipeCard(r)).join('')}</div>` : ''}` : '<p>Choose where you live. For other places we have no calendar yet. Your local market knows.</p>'}
        <p class="small">Per season, not per month, and not complete. From the ${out(SEASON_SOURCE, 'calendar of the European Commission')}, CC BY 4.0. We took what we have a page for, and translated the names.</p>`, 'cook'];
    },
    keep() {
      const groups = GROUPS.map((g) => ({ g, l: g.list.filter((f) => KEEPS.has(f.id)) })).filter((x) => x.l.length);
      return ['How long does it keep?', `<a class="back" href="#food-guide">Kitchen helpers</a><h1 tabindex="-1">How long does it keep?</h1><p>For the best taste. Look and smell too, and the date on the packet comes first.</p>${groups.map(({ g, l }) => `<details class="card"><summary><span translate="no">${h(inLang(g.name, lang()))}</span></summary>${l.map((f) => `<div>${link(f)}${rows(KEEPS.get(f.id))}</div>`).join('')}</details>`).join('')}<p class="small">From ${out(KEEP_SOURCE, 'FoodKeeper')}, by the food safety service of the American ministry of agriculture (USDA), free for everyone (CC0). Kitchens differ, so take it as a guide.</p>`, 'cook'];
    },
  };
  return { views, card };
}
