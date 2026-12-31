// People's own recipes, and recipes friends sent them. Shared as a link, like pods.
import { isId, newId, text } from './store.js';
import { toB64, fromB64 } from './pod.js';

export const LIMITS = { items: 60, item: 200, steps: 40, step: 1200, dishes: 1000 };
// The name of a page in the Wikibooks Cookbook, without anything that means something in a web address or wiki code.
export const cleanWiki = (v) => { const t = text(v, 120); return /^[^#<>[\]{}|\\/?%]+$/.test(t) ? t : ''; };
const lines = (v, count, max) => (Array.isArray(v) ? v : String(v ?? '').split('\n')).map((x) => text(x, max)).filter(Boolean).slice(0, count);
const num = (v, min, max, or) => { const n = Math.round(Number(v)); return n >= min && n <= max ? n : or; };

// Only video sites we know, rebuilt from the video number so no tracking comes along.
export function cleanVideo(v) {
  let u;
  try { u = new URL(String(v ?? '').trim()); } catch { return ''; }
  const host = u.hostname.replace(/^(www|m)\./, '');
  const yt = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' ? u.searchParams.get('v') ?? /^\/shorts\/([\w-]+)/.exec(u.pathname)?.[1] : '';
  if (/^[\w-]{11}$/.test(yt ?? '')) return `https://www.youtube.com/watch?v=${yt}`;
  const vimeo = host === 'vimeo.com' ? /^\/(\d+)$/.exec(u.pathname)?.[1] : '';
  return vimeo ? `https://vimeo.com/${vimeo}` : '';
}

// People make their own tags. Spelling is evened out, so "#Mexican" and "mexican " are one tag.
export const TAG_IDEAS = ['indian', 'mexican', 'asian', 'middle eastern', 'african', 'italian', 'raw', 'grill', 'soup', 'breakfast', 'baking', 'quick', 'for a crowd', 'first dish', 'gluten-free'];
export const cleanTags = (v) => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(',')).map((x) => text(x, 40).replace(/^#+\s*/, '').toLowerCase().slice(0, 24).trim()).filter(Boolean))].slice(0, 8);

export function cleanDish(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const wiki = cleanWiki(raw.wiki);
  const d = {
    id: isId(raw.id) ? raw.id : newId(), name: text(raw.name, wiki ? 120 : 60), by: text(raw.by, 24), from: text(raw.from, 120),
    min: num(raw.min, 1, 1440, wiki ? 0 : 30), serves: num(raw.serves, 1, 50, wiki ? 0 : 2), // 0: the page doesn't say
    items: lines(raw.items, LIMITS.items, LIMITS.item), steps: lines(raw.steps, LIMITS.steps, LIMITS.step), video: cleanVideo(raw.video), own: raw.own === true && !wiki, tags: cleanTags(raw.tags),
  };
  if (wiki) Object.assign(d, { wiki, info: text(raw.info, 140), warn: text(raw.warn, 1200) });
  return d.name && d.items.length && d.steps.length ? d : null;
}
export const cleanDishes = (v) => {
  const seen = new Set();
  return (Array.isArray(v) ? v : []).slice(0, LIMITS.dishes).map(cleanDish).filter((d) => d && !seen.has(d.id) && seen.add(d.id));
};

export function encodeDish(dish) {
  const { own, ...rest } = dish; // whoever opens it doesn't own it
  return toB64(JSON.stringify(rest));
}
export function decodeDish(input) {
  const found = /#dish-([\w-]+)/.exec(input);
  if (!found || found[1].length > 170000) return null;
  try { const d = cleanDish(JSON.parse(fromB64(found[1]))); return d && { ...d, own: false }; } catch { return null; }
}

// The one rule for recipes: no animal ingredients. English, German and Dutch.
// It is a word list, so it misses things. Reports by people come on top later.
const ANIMAL = `meat steak veal oyster oysters anchovy sardine sardines prawn shrimps clams squid buttermilk milk butter cheese cream yoghurt yogurt egg eggs honey ghee whey lard chicken turkey duck beef pork bacon ham lamb mince sausage sausages fish tuna salmon anchovies prawns shrimp crab lobster mussels gelatine gelatin parmesan feta mozzarella
  milch vollmilch käse sahne schlagsahne joghurt quark schmand ei eier honig hähnchen hähnchenbrust huhn pute ente rindfleisch hackfleisch rinderhack schwein schweinefleisch speck schinken wurst lammfleisch fisch thunfisch lachs garnelen gelatine
  melk boter roomboter kaas room slagroom kwark eieren honing kip kipfilet kalkoen eend rundvlees varkensvlees lamsvlees spek gehakt rundergehakt worst vis tonijn zalm garnalen ansjovis mosselen
  carne ternera cerdo pollo pavo pato jamón tocino beicon chorizo salchicha salchichas pescado atún salmón gambas camarones mejillones pulpo calamar calamares anchoa anchoas leche mantequilla queso nata yogur huevo huevos miel gelatina manteca
  viande bœuf boeuf porc poulet dinde canard agneau jambon lardons saucisse saucisses poisson thon saumon crevettes anchois lait beurre fromage crème yaourt œuf œufs oeuf oeufs gélatine`.split(/\s+/);
const ANY = [...new Set(ANIMAL)].sort((a, b) => b.length - a.length).join('|');
const FROM = 'soy|soya|soja|oat|hafer|haver|almond|mandel|amandel|coconut|kokos|rice|reis|rijst|cashew|peanut|erdnuss|pinda|cocoa|kakao|cacao|shea|nut|pea|erbsen|erwten|veggie|nondairy|non-dairy|dairy-free|seitan|tofu|vegan|vegane[rsnm]?|veganistische?|plant|plant-based|plantaardige?|pflanzliche[rsnm]?';
// "oat milk", "havermelk", "vegan smoked bacon", "egg-free", "without egg", and food that only sounds animal.
// The same in Spanish and French, where the plant comes after: "leche de coco", "beurre de cacahuète", "yaourt au soja".
const AFTER = 'soja|coco|avena|almendras?|arroz|anacardos?|cacahuetes?|cacao|avellanas?|karité|frutos secos|tofu|seitán|avoine|amandes?|riz|cajou|noix(?: de (?:coco|cajou))?|cacahu[eè]tes?|noisettes?|marrons?|cacao|pois|coco|soja|tofu|seitan|membrillo|calabaza';
const FINE = new RegExp(`(?<!\\p{L})(?:(?:${ANY})\\s(?:(?:de(?: la| l['’])?|d['’]|au|aux|à l['’]|à la|a la)\\s?(?:${AFTER})|vegan[oa]s?|végane?s?|vegetal(?:es)?|végétale?s?|végétaux)|(?:sin|sans) (?:${ANY})|(?:${FROM})[\\s-]?(?:\\p{L}+ )?(?:${ANY})|(?:without|no|ohne|zonder|geen|kein|keine) (?:${ANY})|(?:${ANY})[\\s-](?:free|frei|vrij|vrije|substitutes?|replacers?|alternatives?)|oyster mushrooms?|(?:pumpkin|squash|coconut) meat|butter ?beans?|butter lettuce|cream of tartar|room temperature)(?!\\p{L})`, 'giu');

export function animalWords(items) {
  const words = items.join('\n').toLowerCase().replace(FINE, ' ').match(/\p{L}+/gu) ?? [];
  return [...new Set(words.filter((w) => ANIMAL.includes(w)))];
}
// For someone who meant the plant version: say so in the recipe, so every reader knows.
export const sayPlant = (lines) => lines.map((line) => {
  let out = line;
  for (const w of animalWords([line])) out = out.replace(new RegExp(`(?<!\\p{L})(${w})(?!\\p{L})`, 'iu'), 'vegan $1');
  return out;
});
