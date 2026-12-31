// "Loved by many": the recipes with the best ratings we could find. Free ones open here, the others on their makers' own sites.
import { inLang } from './words.js';
import { RECIPES } from './content.js';
import { KINDS, LOVED, RATED } from './loved-data.js';

export function createLoved({ h, press, ui, locale, tr, recipeCard, lang, world, card, leave, fits, worldFits }) {
  const stars = (n) => n.toLocaleString(locale(), { maximumFractionDigits: 2 }), many = (n) => n.toLocaleString(locale());
  const TONGUE = { en: 'In English', es: 'In Spanish', de: 'In German' };
  const door = ([name, by, n, votes, url, lang, , what]) => `<a class="door" href="${h(url)}" target="_blank" rel="noreferrer"><b translate="no" lang="${lang}">${h(name)}</b><span>${h(what)}</span><span>By <b translate="no">${h(by)}</b></span><span>${stars(n)} out of 5, ${many(votes)} ratings</span><span>${TONGUE[lang]}. Opens their site.</span></a>`;
  // One search for everything. Every word must be in the name or the ingredients. What can be cooked from right here comes first.
  const has = (q, texts) => { const t = texts.join(' ').toLowerCase(); return q.split(/\s+/).every((w) => t.includes(w)); };
  const both = (x) => [x, tr(x, false)];
  const find = (q) => ({
    own: RECIPES.filter((r) => fits(r, leave()) && has(q, [...both(r.name), ...r.items.flatMap((i) => both(i[2]))])),
    far: world.filter((c) => worldFits(c) && has(q, [c.name, inLang(c.what, lang()), ...c.foods.flatMap((f) => [inLang(f.name, lang()), f.name[0]])])),
    liked: LOVED.filter((x) => has(q, [x[0], ...both(x[7])])).sort((a, b) => b[3] - a[3]),
  });
  const results = (q) => { const { own, far, liked } = find(q), n = own.length + far.length, part = (title, l) => (l.length ? `<h2>${title}</h2><div class="list">${l.join('')}</div>` : ''), rated = own.filter((r) => r.rated), ours = own.filter((r) => !r.rated);
    return `<p class="small" role="status">${n + liked.length ? `${n + liked.length} found` : 'Nothing found. Try one word, like beans or soup.'}</p>
      ${part('Rated by people', rated.map((r) => recipeCard(r)))}${part('Rated highest, on other sites', liked.map(door))}${liked.length ? '<p class="small">We can\'t filter other sites. Check there for your allergies.</p>' : ''}${part('Written with AI help, not rated yet', [...ours.map((r) => recipeCard(r)), ...far.slice(0, 20).map((c) => card(c))])}${far.length > 20 ? '<p class="small">There are more dishes. Add a word to find yours.</p>' : ''}
      <button class="plain" data-act="free-too">Look in the free library too</button><p class="small">Your word then goes to Wikibooks. Everything else is searched on this phone.</p>`; };
  const views = {
    loved() {
      const k = ui.lovedKind ?? '', l = LOVED.filter((x) => !k || x[6] === k).sort((a, b) => b[3] - a[3]);
      return ['Loved by many', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">Loved by many cooks</h1><p>Recipes that people really made, and rated very highly.</p>
        <div class="chips" role="group" aria-label="Kind of dish">${press('loved-kind', '', 'All', !k)}${Object.entries(KINDS).map(([id, name]) => press('loved-kind', id, name, k === id)).join('')}</div>
        <div class="list">${l.map(door).join('')}</div>
        <section class="card"><h2>Why do these open on another site?</h2><p>These recipes belong to the people who made them, so we don't copy them. On their sites you may see adverts and cookies.</p><p class="small">Ratings read on 31 December 2026. They change, and people who like a recipe rate it more often. We have not cooked these ourselves. Check the ingredients for your allergies.</p></section>
        <h2>Free to use, right here</h2><p>Made by the American government and rated by visitors of their site. Their ratings are lower: 3.6 to 4.2 out of 5.</p><div class="list">${RATED.map((r) => recipeCard(r)).join('')}</div>`, 'cook'];
    },
  };
  return { find, results, views, acts: { 'loved-kind': (v) => { ui.lovedKind = v; } } };
}
