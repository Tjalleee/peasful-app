// Wild food: a few plants that are hard to mistake, how to be sure, and what to cook with them. And the page about allergies and safety.
import { NOT_HERE, PLANTS as TEXT, RULES } from './wild-data.js';
import { WILD, howMuch, recipeOf } from './world-cook.js';
import { blocked, holds } from './food.js';
import { inLang } from './words.js';

const five = (l) => { const [en, nl, de, es, fr] = l.split('|'), row = [en, nl, de]; row.es = es; row.fr = fr; return row; };
export const PLANTS = TEXT.trim().split(/\n\n+/).map((b) => { const [top, name, know, double, pick, watch] = b.split('\n'), [id, food, months] = top.split('|'), [from, to] = months.split('-').map(Number); return { id, food, from, to, name: five(name), know: five(know), double: five(double), pick: five(pick), watch: five(watch) }; });
export const LEFT_OUT = NOT_HERE.trim().split(/\n\n+/).map((b) => { const [name, why] = b.split('\n'); return { name: five(name), why: five(why) }; });
export const SAFE = RULES.trim().split('\n').map(five);
export const SOURCES = [['Food Standards Agency', 'https://www.gov.uk/government/publications/guidance-for-safe-foraging/guidance-for-safe-foraging'], ['BfR', 'https://www.bfr.bund.de/en/press-release/wild-garlic-confusion-often-leads-to-poisoning/'], ['University of Minnesota', 'https://extension.umn.edu/cottage-food-connection/elderberries-safe-way'], ['Woodland Trust', 'https://woodlandtrust.org.uk/visiting-woods/things-to-do/foraging/foraging-guidelines']];
// Where each plant's page comes from.
const SEPT = ['Woodland Trust, September', 'https://woodlandtrust.org.uk/blog/2017/09/foraging-in-september'], TOXIC = ['Woodland Trust, poisonous plants', 'https://woodlandtrust.org.uk/blog/2019/02/uk-poisonous-plants'], NUTS = ['Countryfile', 'https://www.countryfile.com/wildlife/trees-plants/how-to-identify-nuts-and-seeds-from-12-familiar-british-trees/'];
export const PLANT_SOURCES = {
  nettle: [['Royal Horticultural Society', 'https://www.rhs.org.uk/weeds/nettles-as-weeds'], ['The Wildlife Trusts', 'https://www.wildlifetrusts.org/node/459'], ['Country Life', 'https://www.countrylife.co.uk/nature/how-to-eat-nettles-without-being-stung-probably-269461']],
  dandelion: [['BSBI', 'https://bsbi.org/download/26589'], ['BfR', 'https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/questions-and-answers-on-pyrrolizidine-alkaloids-in-food/'], ['EMA', 'https://www.ema.europa.eu/en/medicines/herbal/taraxaci-folium']],
  blackberry: [SEPT, TOXIC], rosehip: [SEPT, TOXIC], hazelnut: [SEPT, NUTS], walnut: [NUTS],
  apple: [['BMJ, 2000', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1127797']],
  chestnut: [['Woodland Trust, conkers', 'https://woodlandtrust.org.uk/blog/2019/09/can-you-eat-conkers/'], ['ANSES', 'https://www.anses.fr/en/node/146370']],
};
export const LEFT_SOURCES = [[['BfR', 'https://www.bfr.bund.de/en/press-release/pilze-verwechslungen-koennen-toedlich-enden-2026/'], ['Tox Info Suisse', 'https://www.toxinfo.ch/toxic_tales_mushroom']], [SOURCES[1]], [SOURCES[0]], [SOURCES[2], ['Botanische Tuinen Utrecht', 'https://botanischetuinen.nl/en/plant_en/1226/dwarf-elder']], [['Southgate, 2000', 'https://pubmed.ncbi.nlm.nih.gov/10944889/']]];
export const plantsIn = (c) => PLANTS.filter((p) => c.foods.some((f) => f.id === p.food));
export const links = (l) => l.map(([n, u]) => `<a href="${u}" target="_blank" rel="noreferrer" translate="no">${n}</a>`).join(', ');

export function createWild({ h, ui, lang, locale, leave, month, tr }) {
  const say = (row) => inLang(row, lang()), own = (row) => `<span translate="no">${h(say(row))}</span>`, people = () => ui.people ?? 2;
  const name = (m) => new Intl.DateTimeFormat(locale(), { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, m - 1, 1)), when = (p) => `<span translate="no">${h(name(p.from))} – ${h(name(p.to))}</span>`;
  const now = (p) => month() >= p.from && month() <= p.to, door = (p) => `<a class="door" href="#wild-${p.id}"><b translate="no">${h(say(p.name))}</b><span>${when(p)}</span></a>`;
  const dish = (c) => `<a class="door" href="#wilddish-${c.id}"><b translate="no">${h(say(c.names))}</b><span>About ${c.min} minutes</span></a>`;
  const rules = (open) => `<details class="card" ${open ? 'open' : ''}><summary>Eight rules before you pick</summary><ol class="steps" translate="no">${SAFE.map((x) => `<li>${h(say(x))}</li>`).join('')}</ol></details>`;
  const NOTE = `<p class="small">Written with AI help and official advice. No botanist has checked it yet. Good for north-western Europe; elsewhere other plants grow, with other doubles.</p><p class="small">Based on: ${links(SOURCES)}.</p>`;
  const views = {
    wild() {
      const fits = [...WILD.values()].filter((c) => !blocked(c.foods, leave())), here = PLANTS.filter(now), later = PLANTS.filter((p) => !now(p));
      return ['Wild food', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Wild food</h1><p>Blackberries still warm from the sun, soup of young nettles, chestnuts from the forest floor. We chose eight plants that are hard to mistake.</p>
        <section class="good"><h2>Not sure? Then don't eat it.</h2><p>Peasful can't tell you which plant is in front of you. Only you, a good book and someone who knows can.</p></section>${rules(true)}
        ${here.length ? `<h2>You may find this now</h2><div class="list">${here.map(door).join('')}</div>` : '<p>Little to pick this month. A good time to learn how to know them.</p>'}<h2>${here.length ? 'Later in the year' : 'Through the year'}</h2><div class="list">${later.map(door).join('')}</div>
        <h2>What to cook with it</h2><p class="small">You can also buy most of these, and then you don't have to be sure of anything.</p><div class="list">${fits.map(dish).join('')}</div>${fits.length < WILD.size ? '<p class="small">We left out dishes with something you don\'t eat.</p>' : ''}
        <h2>What we leave out on purpose</h2>${LEFT_OUT.map((x, i) => `<section class="card"><h3 translate="no">${h(say(x.name))}</h3><p translate="no">${h(say(x.why))}</p><p class="small">Based on: ${links(LEFT_SOURCES[i])}.</p></section>`).join('')}<a class="back" href="#safety">Allergies and safety</a>${NOTE}`, 'cook'];
    },
    'wild-plant'(id) {
      const p = PLANTS.find((x) => x.id === id); if (!p) return views.wild(); const l = [...WILD.values()].filter((c) => c.foods.some((f) => f.id === p.food) && !blocked(c.foods, leave()));
      return [say(p.name), `<a class="back" href="#wild">Wild food</a><h1 tabindex="-1" translate="no">${h(say(p.name))}</h1><p>When: ${when(p)}</p><section class="card"><h2>How you know it</h2><p>${own(p.know)}</p></section><section class="good"><h2>What looks like it</h2><p>${own(p.double)}</p></section><section class="card"><h2>How to pick it</h2><p>${own(p.pick)}</p><h2>Watch out</h2><p>${own(p.watch)}</p><p class="small">Based on: ${links(PLANT_SOURCES[p.id])}.</p></section>${rules(false)}${l.length ? `<h2>What to cook with it</h2><div class="list">${l.map(dish).join('')}</div>` : ''}${NOTE}`, 'cook'];
    },
    'wild-dish'(id) {
      const c = WILD.get(id); if (!c) return views.wild(); const r = recipeOf(id, people(), lang()), has = holds(c.foods), n = people();
      return [r.name, `<a class="back" href="#wild">Wild food</a><h1 tabindex="-1" translate="no">${h(r.name)}</h1><p>About ${c.min} minutes</p>
        <section class="good"><h2>Before you cook</h2>${plantsIn(c).map((p) => `<p><a href="#wild-${p.id}" translate="no">${h(say(p.name))}</a>: ${own(p.watch)}</p>`).join('')}<p>Did you pick it yourself? Then only use what you are completely sure of. If not, buy it.</p></section>
        <section class="card"><div class="person"><h2>For ${n} ${n === 1 ? 'person' : 'people'}</h2><div class="chips"><button class="chip" data-act="fewer" aria-label="Fewer people">−</button><button class="chip" data-act="more" aria-label="More people">+</button></div></div><ul class="items" translate="no">${c.list.map((x) => `<li><b>${h(howMuch(x, n, lang()))}</b> ${h(say(x.f.name))}</li>`).join('')}</ul></section>
        <button class="main" data-act="cook-along" data-v="world:${id}">Cook it step by step</button><section class="card"><h2>How to make it</h2><ol class="steps" translate="no">${r.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section>
        ${has.length ? `<p><b>Often holds:</b> <span translate="no">${h(has.map((k) => tr({ nuts: 'nuts or peanuts' }[k] ?? k, false)).join(', '))}</span>. Always check the packets.</p>` : ''}<p class="small">Written for Peasful. Not yet test-cooked, so taste as you go and tell us what to improve.</p>`, 'cook'];
    },
    safety() {
      return ['Allergies and safety', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Allergies and safety</h1><p>We want everyone to eat well here, also if some food can make you ill. So this is what we do, and what we can't do.</p>
        <section class="good"><h2>If you have an allergy</h2><ul class="steps"><li>Read every packet, every time. Makers change what is in it.</li><li>Vegan doesn't mean safe with a milk, egg or fish allergy. Traces can still be in there.</li><li>Tell whoever cooks, before you come, and ask again at the table.</li><li>Keep your medicine with you.</li></ul><p><b>Trouble breathing, a swollen mouth or throat, or dizzy after eating? Call the emergency number at once.</b> In the EU that is <a href="tel:112" translate="no">112</a>.</p></section>
        <section class="card"><h2>What we do</h2><p>For each ingredient we note whether it often holds nuts, soy, gluten, sesame, mustard, celery, lupin or sulphites. You can leave those out everywhere.</p><p class="small">Based on: ${links([['EU 1169/2011', 'https://www.legislation.gov.uk/eur/2011/1169/annex/II']])}.</p><a class="plain" href="#at-my-table">Choose what to leave out</a></section>
        <section class="card"><h2>What we can't do</h2><ul class="steps"><li>We don't see your packets, your pan or your kitchen, so we can't promise that a dish is safe for you.</li><li>We don't mark other things people react to, such as peas, kiwi, corn or garlic.</li><li>Our notes can hold mistakes. Nobody who knows allergies has checked them yet, and nobody has test-cooked the recipes.</li><li>We don't check what people write in the community, or what they cook for a table or an event. Ask the person who made it.</li></ul></section>
        <section class="card"><h2>Also good to know</h2><p>What we say about health is general information, not advice from a doctor. Pregnant, ill, taking medicine, or cooking for a small child? Ask someone who knows you.</p><a class="back" href="#health">Questions about health and protein</a><p>With wild plants, not sure means no.</p><a class="back" href="#wild">Wild food</a></section>
        <section class="card"><h2>Who is responsible?</h2><p>You decide what you eat, and what you serve to others. We do our best to be right, and we say it when we don't know. This page explains that; it takes away none of the rights the law gives you. A lawyer still has to read it.</p><p>Did you find a mistake that can hurt someone? Tell us right away. That goes before everything else.</p><a class="plain" href="#help">Tell us</a></section>
        <p class="small">Based on: ${links([['GOV.UK', 'https://www.gov.uk/understanding-food-labelling/vegan-food-labelling']])}.</p>`, 'cook'];
    },
  };
  return { views };
}
// The screens where people decide what to eat get one line to the page above.
export const NEEDS_LINE = new Set(['recipe', 'dish', 'world-dish', 'wild-dish', 'free-recipe', 'first', 'table', 'post', 'steps', 'sauce', 'tonight', 'welcome', 'new-table']);
export const line = (name) => (NEEDS_LINE.has(name) ? '<a class="back" href="#safety">Allergies and safety</a>' : '');
