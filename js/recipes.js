// The recipes. All of them written by people, and given to everyone under a free licence or in the public domain.
// The app shows them as their makers wrote them, in their own language, with the maker, the licence and the page.
// We left out drinks, home canning, wild plants, and recipes with animal ingredients or a step that adds them.
// They are big, so they load by themselves after the app has started, and then work offline too.
export const TONGUES = ['fr', 'en', 'de'];
export const LICENCES = { s3: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], s4: ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], b3: ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'], b4: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], 0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], p: ['Public domain', 'https://creativecommons.org/publicdomain/mark/1.0/'] };
export const MAKERS = {
  c: ['Cuisine Libre', 'https://www.data.gouv.fr/datasets/recettes-de-cuisine-libres-cuisine-libre-et-wikilivres'], // their own site is being rebuilt, so we took the copy that CipherBliss keeps (ODbL 1.0)
  w: ['Wikilivres, Livre de cuisine', 'https://fr.wikibooks.org/wiki/Livre_de_cuisine'],
  b: ['Wikibooks Cookbook', 'https://en.wikibooks.org/wiki/Cookbook:Vegan_cuisine'],
  v: ['Albert Schweitzer Stiftung für unsere Mitwelt', 'https://www.vegan-taste-week.de/content/wechsel-copyright-zu-creative-commons'],
};
export const RECIPES = [], byId = (id) => INDEX.get(id) ?? null, state = { ready: false, failed: false };
const INDEX = new Map(), OVEN = /\b(ovens?|four|enfourn\w*|ofen|backofen|bake|baking|roast)\b/i;
const make = (lang) => ([id, name, kind, serves, min, foods, has, by, lic, src, url, votes, beans, items, steps, note]) => ({ id, lang, name, kind, tags: [kind], serves, min, foods: foods ? foods.split(' ') : [], has: has ? has.split(' ') : [], by, lic, src, url, votes, beans: !!beans, oven: OVEN.test(steps.join(' ')), items, steps, note });
let busy = null;
export function loadRecipes(get = (l) => import(`./recipes-${l}.js`)) {
  return (busy ??= Promise.all(TONGUES.map(async (l) => (await get(l)).default.map(make(l)))).then((all) => {
    // Best known first. Votes only exist on Cuisine Libre, so the other makers stand in between, not at the end.
    const rest = all.slice(1).flat(), known = all[0]; RECIPES.length = 0;
    for (let i = 0, j = 0; i < known.length || j < rest.length;) { for (let n = 0; n < 2 && i < known.length; n++) RECIPES.push(known[i++]); if (j < rest.length) RECIPES.push(rest[j++]); }
    for (const r of RECIPES) INDEX.set(r.id, r); state.ready = true; state.failed = false; return RECIPES;
  }).catch((e) => { busy = null; state.failed = true; throw e; }));
}
// Where the maker put it. The site of Cuisine Libre is down, so for those we open the copy in the Internet Archive.
export const pageOf = (r) => (r.src === 'c' ? `https://web.archive.org/web/2025/${r.url}` : r.url);
const flat = (s) => s.toLowerCase().replaceAll('œ', 'oe').normalize('NFD').replace(/\p{M}/gu, ''), TEXT = new Map();
// Words to search in: what the maker wrote, and our own names for the ingredients in the language of the reader.
export function hasWords(r, q, names) {
  if (!TEXT.has(r.id)) TEXT.set(r.id, flat([r.name, ...r.items, ...names(r.foods)].join(' ')));
  return flat(q).split(/\s+/).filter(Boolean).every((w) => TEXT.get(r.id).includes(w));
}
