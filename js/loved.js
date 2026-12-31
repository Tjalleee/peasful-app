// "Loved by many": the recipes with the best ratings we could find. Free ones open here, the others on their makers' own sites.
import { KINDS, LOVED, RATED } from './loved-data.js';

export function createLoved({ h, press, ui, locale, recipeCard }) {
  const stars = (n) => n.toLocaleString(locale(), { maximumFractionDigits: 2 }), many = (n) => n.toLocaleString(locale());
  const TONGUE = { en: 'In English', es: 'In Spanish', de: 'In German' };
  const views = {
    loved() {
      const k = ui.lovedKind ?? '', l = LOVED.filter((x) => !k || x[6] === k).sort((a, b) => b[3] - a[3]);
      return ['Loved by many', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">Loved by many cooks</h1><p>Recipes that people really made, and rated very highly.</p>
        <div class="chips" role="group" aria-label="Kind of dish">${press('loved-kind', '', 'All', !k)}${Object.entries(KINDS).map(([id, name]) => press('loved-kind', id, name, k === id)).join('')}</div>
        <div class="list">${l.map(([name, by, n, votes, url, lang]) => `<a class="door" href="${h(url)}" target="_blank" rel="noreferrer"><b translate="no" lang="${lang}">${h(name)}</b><span>By <b translate="no">${h(by)}</b></span><span>${stars(n)} out of 5, ${many(votes)} ratings</span><span>${TONGUE[lang]}</span></a>`).join('')}</div>
        <section class="card"><h2>Why do these open on another site?</h2><p>These recipes belong to the people who made them, so we don't copy them. On their sites you may see adverts and cookies.</p><p class="small">Ratings read on 31 December 2026. They change, and people who like a recipe rate it more often. We have not cooked these ourselves. Check the ingredients for your allergies.</p></section>
        <h2>Free to use, right here</h2><p>Made by the American government and rated by visitors of their site. Their ratings are lower: 3.6 to 4.2 out of 5.</p><div class="list">${RATED.map((r) => recipeCard(r)).join('')}</div>`, 'cook'];
    },
  };
  return { views, acts: { 'loved-kind': (v) => { ui.lovedKind = v; } } };
}
