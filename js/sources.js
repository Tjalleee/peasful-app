// Where everything comes from. A link that is used as a source anywhere in the app must be on this page; a test checks it.
import { FACTS } from './content.js';
import { GUIDE } from './guide.js';
import { LIST } from './plans.js';
import { LEARNED } from './learned.js';
import { LOVED } from './loved-data.js';
import { KEEP_SOURCE, SEASON_SOURCE } from './season.js';
import { LICENCES, MAKERS, RECIPES } from './recipes.js';
import { LEFT_SOURCES, PLANT_SOURCES, SOURCES as WILD, links } from './wild.js';

export const TABLES = {
  protein: ['Voedingscentrum / WUR', 'https://edepot.wur.nl/430378'], additives: ['Deutscher Tierschutzbund', 'https://tierschutzbund.de/fileadmin/Seiten/tierschutzbund.de/Downloads/Steckbriefe_Infos/E-Nummern_Vegan_DTschB.pdf'], allergens: ['EU 1169/2011', 'https://www.legislation.gov.uk/eur/2011/1169/annex/II'], vegan: ['GOV.UK, vegan labels', 'https://www.gov.uk/understanding-food-labelling/vegan-food-labelling'],
  beans: ['EFSA, beans', 'https://www.efsa.europa.eu/en/news/lectins-food-undercooked-beans-pose-health-risk-says-efsa'], beans2: ['FSAI, beans', 'https://www.fsai.ie/News-and-Alerts/Latest-News/FSAI-provides-precautionary-advice-on-uncooked-or'], left: ['GOV.UK, leftovers', 'https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker'], compost: ['US EPA, compost', 'https://www.epa.gov/recycle/composting-home'],
  foundation: ['Ondernemersplein, stichting', 'https://ondernemersplein.overheid.nl/bedrijfsvoering/rechtsvormen-en-organisatie/de-stichting/'], cages: ['European Commission, 2026', 'https://commission.europa.eu/news-and-media/news/higher-animal-welfare-standards-eu-2026-12-09_en'], trials: ['A review of 41 trials', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12376840/'],
};
const once = (l) => [...new Map(l.map((x) => [x[1], x])).values()];
export const GROUPS = {
  facts: once(FACTS.map((f) => [f.s, f.u])), health: once(GUIDE.flatMap((g) => g.src)), plans: once([TABLES.trials, ...LIST.filter((p) => p.src).map((p) => [new URL(p.src).hostname.replace(/^www\./, ''), p.src])]),
  wild: once([...WILD, ...Object.values(PLANT_SOURCES).flat(), ...LEFT_SOURCES.flat()]), kitchen: ['beans', 'beans2', 'left', 'additives', 'allergens', 'vegan', 'protein', 'compost'].map((k) => TABLES[k]), season: [['European Commission, fruit and vegetables calendar', SEASON_SOURCE], ['FoodKeeper, USDA', KEEP_SOURCE]], rest: [TABLES.cages, TABLES.foundation], ideas: LEARNED.map((x) => [x.who, x.src]),
  recipes: [...Object.values(MAKERS), ['CipherBliss, who saved the recipes of Cuisine Libre', 'https://www.cipherbliss.com/cuisine-libre/'], ...Object.values(LICENCES)], loved: LOVED.map((x) => [`${x[1]}, ${x[0]}`, x[4]]),
};
export const ALL_SOURCES = new Set(Object.values(GROUPS).flat().map(([, u]) => u));

export function createSources({ h }) {
  const fold = (title, l) => `<details class="card"><summary>${title}</summary><ul class="steps">${l.map((x) => `<li>${links([[h(x[0]), h(x[1])]])}</li>`).join('')}</ul></details>`;
  const views = {
    sources() {
      return ['Where this comes from', `<a class="back" href="#food-guide">Kitchen helpers</a><h1 tabindex="-1">Where this comes from</h1><p>What we take from others gets their name.</p>
        <section class="good"><h2>The recipes</h2><p>All ${RECIPES.length || ''} recipes were written by people, and they gave them to everyone. Under each recipe you find who made it, the licence and the page it came from.</p><ul class="steps">${Object.entries(MAKERS).map(([k, [name, url]]) => `<li><a href="${h(url)}" target="_blank" rel="noreferrer" translate="no">${h(name)}</a> (${RECIPES.filter((r) => r.src === k).length})</li>`).join('')}</ul><p class="small">The site of Cuisine Libre is being repaired. CipherBliss saved its recipes as open data, under the Open Database License 1.0. We took the vegan ones from there.</p></section>
        <section class="card"><h2>Made with AI help</h2><p>The app itself: its code, its buttons and short texts, and the translations. Also the names of ingredients, and the lists that guess allergens and shelves. Nobody has checked all of those yet. Recipes and cooking advice are never written by AI.</p></section>
        <section class="card"><h2>From others, free to share</h2><ul class="steps"><li>More recipes, when you search there: <a href="https://en.wikibooks.org/wiki/Cookbook:Vegan_cuisine" target="_blank" rel="noreferrer">Wikibooks Cookbook</a>, by its volunteers, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></li><li>Places to eat: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>, ODbL</li><li>The letters: Bricolage Grotesque and Figtree, SIL Open Font License 1.1</li></ul></section>
        <h2>What we looked up</h2>${fold('Facts about food, animals and the earth', GROUPS.facts)}${fold('Health and protein', GROUPS.health)}${fold('Wild food', GROUPS.wild)}${fold('Safe in the kitchen, and on the label', GROUPS.kitchen)}${fold('In season, and how long food keeps', GROUPS.season)}${fold('Plans for change', GROUPS.plans)}${fold('Rules and laws', GROUPS.rest)}${fold('Ideas we learned from', GROUPS.ideas)}${fold('Loved recipes on other sites, only linked', GROUPS.loved)}
        <section class="card"><h2>How we do it</h2><ul class="steps"><li>We read the source before we use it, and say it in our own words.</li><li>We also show what doesn't suit us.</li><li>We copy no recipes, texts or photos that aren't free to share.</li><li>A computer checks every week if the links still work.</li></ul></section>
        <section class="card"><h2>Is something wrong, or is a name missing?</h2><p>Tell us. We put it right, and we thank you by name if you like.</p><a class="plain" href="#help">Tell us</a></section>`, 'cook'];
    },
  };
  return { views };
}
