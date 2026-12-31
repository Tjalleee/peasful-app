// The questions people ask first: is it healthy, and where is the protein? Facts with a source, also when they don't help our cause.
import { GUIDE } from './guide.js';
import { food } from './food.js';
import { inLang } from './words.js';
import { links } from './wild.js';

// Grams of protein in an everyday portion, worked out from the table of the Dutch Nutrition Centre in the source below (per 100 g: 8.8, 8.8, 7.6, 11.6, 12.2, 12.8, 3 and 21.4). Rounded.
export const PORTIONS = [['brown-lentils', 150, 13], ['kidney-beans', 150, 13], ['chickpeas', 150, 11], ['firm-tofu', 125, 15], ['tempeh', 125, 15], ['oats', 60, 8], ['soy-drink', 250, 8], ['walnut', 25, 5]];
export const PROTEIN = new Set(['brown-lentils', 'green-lentils', 'red-lentils', 'black-lentils', 'kidney-beans', 'white-beans', 'black-beans', 'pinto-beans', 'butter-beans', 'black-eyed-beans', 'chickpeas', 'split-peas', 'firm-tofu', 'smoked-tofu', 'tempeh', 'seitan', 'soy-mince', 'edamame', 'mung-beans', 'chickpea-flour', 'soy-chunks', 'silken-tofu', 'broad-beans', 'lupin-beans']);
// Per person at least 80 g dry or 100 g ready to eat, or half a tin. Amounts in the list are for two.
export const filling = (c) => c.list.some((x) => PROTEIN.has(x.f.id) && (x.unit === 'tin' ? x.n >= 1 : x.unit === 'g' && x.n >= 160));

export function createHealth({ h, lang, all, fits, card, month }) {
  const say = (id) => inLang(food(id).name, lang()), door = (id) => { const g = GUIDE.find((x) => x.id === id); return `<a class="door" href="#guide-${id}"><b>${h(g.q)}</b></a>`; };
  const views = {
    health() {
      const l = all.filter((c) => fits(c) && c.kind !== 'w' && filling(c)), at = l.length ? (new Date().getDate() * 5 + month()) % l.length : 0, some = [...l.slice(at), ...l.slice(0, at)].slice(0, 4);
      return ['Health and protein', `<a class="back" href="#guide">Help</a><h1 tabindex="-1">Is it healthy, and where is the protein?</h1><p>Fair questions. Almost everyone asks them.</p>
        <section class="good"><h2>In short</h2><ul class="steps"><li>Adults can eat only plants and be well, if they plan it a little.</li><li>For protein: beans, lentils, tofu or soy at every main meal.</li><li>Eating only plants? Then take vitamin B12. Always.</li><li>A child, pregnant, ill or over 65? Ask a dietitian or doctor first.</li></ul></section>
        <h2>Protein on your plate</h2><section class="card"><ul class="items" translate="no">${PORTIONS.map(([id, g, n]) => `<li><b>${n} g</b> ${h(say(id))}, ${g} ${id === 'soy-drink' ? 'ml' : 'g'}</li>`).join('')}</ul><p class="small">Beans and lentils weighed after cooking. Rounded, and brands differ. No need to count: it only shows how quickly it adds up.</p></section>
        ${some.length ? `<h2>Dishes with plenty of it</h2><div class="list">${some.map((c) => card(c)).join('')}</div>` : ''}
        <h2>What people ask most</h2><div class="list">${['healthy', 'protein', 'b12', 'sport', 'older', 'soy', 'calcium', 'iron', 'iodine', 'substitutes', 'special', 'worried'].map(door).join('')}</div>
        <section class="card"><h2>What we don't know</h2><p>Most studies follow people who chose to eat this way. They often smoke less and move more, and that makes it hard to say what the food did. Studies that lasted a lifetime don't exist.</p></section>
        <p class="small"><b>Draft.</b> No dietitian has checked this text yet. It is general information, not medical advice.</p><p class="small">Protein from: ${links([['Voedingscentrum / WUR', 'https://edepot.wur.nl/430378']])}.</p>`, 'today'];
    },
  };
  return { views };
}
