// The planner, pantry, label reader, recipe reader, garden and small sums. No screens in here. Everything stays on the phone.
import { dayKey, isId, text } from './store.js';
import { ENUMBERS, GARDEN, HIDDEN, LABEL_WORDS, WATER } from './kitchen-data.js';
import { animalWords } from './cookbook.js';
import { fromB64, toB64 } from './pod.js';

const lines = (s) => s.trim().split('\n').map((l) => l.split('|')), DATE = /^\d{4}-\d{2}-\d{2}$/, REF = /^(recipe|my|meal|sauce|world):[a-z0-9-]{1,60}$/, SLUG = /^[a-z0-9-]{1,60}$/;
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = (v) => (Array.isArray(v) ? v : []).map(plain), day = (v) => (typeof v === 'string' && DATE.test(v) && !Number.isNaN(Date.parse(v)) ? v : ''), whole = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
const slugs = (v, max) => [...new Set((Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && SLUG.test(x)))].slice(0, max), once = (l) => { const seen = new Set(); return l.filter((x) => !seen.has(x.id) && seen.add(x.id)); };
export const SLOTS = [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snack']], PLACES = [['f', 'Fridge'], ['z', 'Freezer'], ['c', 'Cupboard']];
const slot = (v) => (SLOTS.some(([k]) => k === v) ? v : 'd');

export const cleanKitchen = (raw) => {
  const r = plain(raw), what = (x) => ({ ref: REF.test(x.ref ?? '') ? x.ref : '', name: text(x.name, 80) });
  return {
    week: once(arr(r.week).map((x) => ({ id: typeof x.id === 'string' && /^\d{4}-\d{2}-\d{2}-[blds]$/.test(x.id) && day(x.id.slice(0, 10)) ? x.id : '', ...what(x) })).filter((x) => x.id && x.name)).slice(-800),
    menus: once(arr(r.menus).filter((x) => isId(x.id) && text(x.name, 40)).map((x) => ({ id: x.id, name: text(x.name, 40), list: arr(x.list).map((y) => ({ d: whole(y.d, 6), slot: slot(y.slot), ...what(y) })).filter((y) => y.name).slice(0, 28) }))).slice(0, 40),
    stock: once(arr(r.stock).filter((x) => isId(x.id) && text(x.name, 60)).map((x) => ({ id: x.id, food: SLUG.test(x.food ?? '') ? x.food : '', name: text(x.name, 60), place: PLACES.some(([k]) => k === x.place) ? x.place : 'c', by: day(x.by), note: text(x.note, 60) }))).slice(0, 500),
    gone: once(arr(r.gone).filter((x) => isId(x.id) && text(x.name, 60)).map((x) => ({ id: x.id, food: SLUG.test(x.food ?? '') ? x.food : '', name: text(x.name, 60), lost: x.lost === true, on: day(x.on) }))).slice(-500),
    often: once(arr(r.often).filter((x) => SLUG.test(x.id ?? '')).map((x) => ({ id: x.id, own: text(x.own, 60), times: whole(x.times, 9999), weekly: x.weekly === true }))).slice(0, 400),
    order: [...new Set((Array.isArray(r.order) ? r.order : []).filter((x) => typeof x === 'string' && /^[vbcdtosnkrx]$/.test(x)))],
    notes: once(arr(r.notes).filter((x) => REF.test(x.id ?? '') && text(x.body, 600)).map((x) => ({ id: x.id, body: String(x.body).trim().slice(0, 600) }))).slice(0, 500),
    log: once(arr(r.log).map((x) => ({ id: typeof x.id === 'string' && x.id.length < 90 ? x.id : '', ref: REF.test(x.ref ?? '') ? x.ref : '', name: text(x.name, 80), on: day(x.on) })).filter((x) => x.ref && x.on && x.id === `${x.on} ${x.ref}`)).slice(-1000),
    books: once(arr(r.books).filter((x) => isId(x.id) && text(x.name, 40)).map((x) => ({ id: x.id, name: text(x.name, 40), refs: [...new Set((Array.isArray(x.refs) ? x.refs : []).filter((y) => REF.test(y ?? '')))].slice(0, 300) }))).slice(0, 50),
    people: once(arr(r.people).filter((x) => isId(x.id) && text(x.name, 24)).map((x) => ({ id: x.id, name: text(x.name, 24), leave: slugs(x.leave, 12), here: x.here !== false }))).slice(0, 20),
    nope: slugs(r.nope, 100),
    garden: once(arr(r.garden).filter((x) => isId(x.id) && SLUG.test(x.crop ?? '') && day(x.on)).map((x) => ({ id: x.id, crop: x.crop, on: x.on, note: text(x.note, 80), got: whole(x.got, 999999), done: x.done === true }))).slice(-200),
    us: r.us === true,
  };
};

// Days, always counted in whole days so summer time can't shift them.
export const addDays = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const between = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
export const monday = (d) => addDays(d, -((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7));

// Putting something on a day replaces what was there. Moving onto a full place swaps the two.
export const setMeal = (week, date, s, meal) => [...week.filter((x) => x.id !== `${date}-${s}`), ...(meal ? [{ id: `${date}-${s}`, ref: meal.ref ?? '', name: meal.name }] : [])];
export function moveMeal(week, id, to) { const a = week.find((x) => x.id === id), b = week.find((x) => x.id === to); if (!a || id === to) return week; return [...week.filter((x) => x !== a && x !== b), { ...a, id: to }, ...(b ? [{ ...b, id }] : [])]; }
export const asMenu = (week, from) => week.map((x) => ({ d: between(from, x.id.slice(0, 10)), slot: x.id.slice(11), ref: x.ref, name: x.name })).filter((x) => x.d >= 0 && x.d < 7);
// A saved menu never writes over what is already planned.
export const useMenu = (week, list, from) => [...week, ...list.map((x) => ({ id: `${addDays(from, x.d)}-${x.slot}`, ref: x.ref, name: x.name })).filter((x) => !week.some((y) => y.id === x.id))];

// What needs eating first. Only the date someone typed counts.
export const soon = (stock, today = dayKey()) => stock.filter((x) => x.by && x.place !== 'z').map((x) => ({ ...x, left: between(today, x.by) })).sort((a, b) => a.left - b.left);
export const lostMost = (gone) => { const n = new Map(); for (const x of gone) if (x.lost) n.set(x.name, { ...x, n: (n.get(x.name)?.n ?? 0) + 1 }); return [...n.values()].sort((a, b) => b.n - a.n).slice(0, 5); };

// "2 x 400 g tins of tomatoes", "- oats 500 g", "3 onions": what it is, and how much, from a line someone typed or pasted.
const UNIT = 'kilograms?|kilo|kg|grams?|gram|gr|g|litres?|liters?|liter|l|ml|cl|dl|ounces?|oz|pounds?|lbs?|pond|pfund|cups?|kopjes?|tassen?|tbsp|tablespoons?|el|eetlepels?|esslöffel|tsp|teaspoons?|tl|theelepels?|teelöffel|tins?|cans?|blik(?:ken|jes?)?|dosen?|jars?|pot(?:ten|jes?)?|gläser|glas|packs?|packets?|pak(?:ken|jes?)?|packungen|packung|bunch(?:es)?|bos(?:jes?)?|bund|cloves?|tenen|teen|zehen?|slices?|sneetjes?|scheiben?|pieces?|stuks?|stück|bags?|zak(?:ken|jes?)?|beutel|bottles?|fles(?:sen)?|flaschen?|handful|handvol|handvoll|pinch|snuf(?:je)?|prise|cucharaditas?|cucharadas?|cdtas?|cdas?|tazas?|latas?|botes?|dientes?|rebanadas?|puñados?|pizcas?|cuillères? à soupe|cuillères? à café|c\\. à s\\.|c\\. à c\\.|tasses?|boîtes?|gousses?|tranches?|poignées?|pincées?|paquetes?|paquets?|bouteilles?|botellas?';
const NUM = String.raw`(?:\d+\s*[x×]\s*)?(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔])(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?`;
const FRONT = new RegExp(`^(${NUM}\\s*(?:(?:${UNIT})(?![\\p{L}])\\.?)?(?:\\s*(?:${UNIT})(?![\\p{L}])\\.?)?)\\s*(?:of |van |von |de |d['’])?(.+)$`, 'iu'), BACK = new RegExp(`^(.+?)[\\s,:]+(${NUM}\\s*(?:(?:${UNIT})(?![\\p{L}])\\.?)?)$`, 'iu');
export function readLine(l) {
  const s = text(String(l).replace(/^[\s\-–•*·▪◦☐☑✓\[\]]+(?:x\]\s*)?/u, ''), 200), a = FRONT.exec(s), b = a ? null : BACK.exec(s), kg = /^(\d+(?:[.,]\d+)?)\s*(kg|g|gr|gram|grams|kilo)\b/i.exec((a?.[1] ?? b?.[2] ?? '').trim());
  const name = text((a?.[2] ?? b?.[1] ?? s).replace(/\s*\(.*?\)/g, ''), 60), n = kg ? Math.round(Number(kg[1].replace(',', '.')) * (/^k/i.test(kg[2]) ? 1000 : 1)) : 0;
  return name ? { name, n, note: n ? '' : text(a?.[1] ?? b?.[2] ?? '', 30) } : null;
}
export const readList = (s) => String(s).split(/\r?\n|;|,(?!\d)/).map(readLine).filter(Boolean).slice(0, 100);

// A recipe copied from anywhere, as text. We only sort lines. Nothing is made up, and the person checks it before saving.
const HEAD = { items: /^(ingredients?|ingrediënten|ingredienten|benodigdheden|zutaten|ingredientes|ingrédients|you(?:'ll| will)? need|what you need|wat heb je nodig|du brauchst)\b/i, steps: /^(method|directions?|instructions?|preparation|steps?|how to make( it)?|bereiding(?:swijze)?|bereidingswijze|werkwijze|zo maak je het|zubereitung|anleitung|so geht'?s|preparación|elaboración|pasos|modo de preparación|préparation|étapes|instructions?|réalisation)\b/i, stop: /^(notes?|nutrition|tips?|voedingswaarden?|nährwerte|opmerkingen|notizen|notas?|consejos|astuces?|comentarios|commentaires|comments?|reacties|kommentare)\b/i };
export function readRecipe(s) {
  const all = String(s).slice(0, 30000).split(/\r?\n/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean); if (all.length < 2) return null;
  let part = '', name = '', items = [], steps = []; const strip = (x) => x.replace(/^[\s\-–•*·▪◦☐]+/u, '').trim();
  const joined = all.join(' '), serves = Number(/(?:serves|servings?:?|for|voor|für|para|pour|porties:?|portionen:?|personen:?)\s*(\d{1,2})\b/i.exec(joined)?.[1] ?? /(\d{1,2})\s*(?:servings|people|persons|personen|porties|portionen|personas|raciones|personnes|parts)\b/i.exec(joined)?.[1] ?? 0);
  const time = /(?:total(?: time)?|totale tijd|gesamtzeit|time|tijd|zeit|tiempo|temps|listo en|prêt en|ready in|klaar in|fertig in)\D{0,12}(?:(\d+)\s*(?:hours?|hrs?|h|uur|horas?|heures?|stunden?|std)\D{0,6})?(\d+)?\s*(?:min)?/i.exec(joined), min = time ? Number(time[1] ?? 0) * 60 + Number(time[2] ?? 0) : 0;
  for (const x of all) {
    const h = strip(x).replace(/[:*#_]+$/g, '').replace(/^[#*_]+/, '');
    if (HEAD.stop.test(h) && h.length < 40 && part) { part = 'stop'; continue; } if (HEAD.items.test(h) && h.length < 40) { part = 'items'; continue; } if (HEAD.steps.test(h) && h.length < 40) { part = 'steps'; continue; }
    if (part === 'items') items.push(strip(x)); else if (part === 'steps') steps.push(strip(x).replace(/^(?:step\s*|stap\s*|schritt\s*|paso\s*|étape\s*)?\d{1,2}\s*[.):]\s*/i, '')); else if (!part && !name && h.length <= 80) name = h;
  }
  // Without headings: short lines that start with an amount are ingredients, long lines are steps.
  if (!items.length && !steps.length) for (const x of all.slice(name ? 1 : 0)) { const y = strip(x); if (/^[\d½¼¾⅓⅔]/.test(y) && y.length < 80 && !/^\d{1,2}[.)]\s/.test(y)) items.push(y); else if (y.length > 25) steps.push(y.replace(/^\d{1,2}[.)]\s*/, '')); }
  return items.length || steps.length ? { name: text(name, 60), serves: serves >= 1 && serves <= 50 ? serves : '', min: min >= 1 && min <= 1440 ? min : '', items: items.filter(Boolean).slice(0, 60), steps: steps.filter(Boolean).slice(0, 40) } : null;
}

// Which ingredients a step talks about, so nobody has to scroll back with sticky hands.
const DULL = new Set('fresh dried ground large small medium cooked without with about plus chopped sliced green black white brown whole firm frozen tinned water verse gedroogde grote kleine gekookte frische getrocknete gehackte'.split(' '));
export const inStep = (step, items) => { const s = step.toLowerCase(); return items.filter((i) => i.toLowerCase().replace(/\(.*?\)|,.*$/g, '').split(/[^\p{L}]+/u).some((w) => w.length > 3 && !DULL.has(w) && s.includes(w.replace(/(es|s|en|n)$/, '')))).slice(0, 8); };

// Reads the ingredients on a packet. "May contain" is about traces, not about the recipe, so we keep it apart.
const ES = new Map(lines(ENUMBERS).map(([n, en, nl, de, k]) => [n, { name: [en, nl, de], k }])), HIDE = lines(HIDDEN).map(([w, en, nl, de, k]) => ({ words: w.split(','), name: [en, nl, de], k }));
const TRACE = /\b(may (?:also )?contain|traces? of|made in a (?:factory|facility)|kan (?:sporen|ook)|kan [^.]{0,60} bevatten|sporen van|kann (?:spuren|auch)|spuren von|enthalten sein|puede contener|trazas de|peut contenir|traces? (?:éventuelles?|de|d['’]))/i, esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), word = (w) => new RegExp(`(?<![\\p{L}-])(?:${w})(?![\\p{L}])`, 'iu');
const EXTRA = word("milk|skimmed milk|butter|cream|cheese|egg|eggs|melk|magere melk|room|slagroom|kaas|ei|eieren|milch|magermilch|sahne|käse|eier|crème fraîche|leche|nata|mantequilla|queso|huevos?|lait|crème|beurre|fromage|œufs?|oeufs?"), PLANT = /(?:coconut|kokos(?:nuss)?|oat|haver|hafer|soy[a]?|soja|almond|amandel|mandel|rice|rijst|reis|cocoa|cacao|kakao|shea|peanut|pinda|erdnuss|nut)[\s-]?(?:milk|melk|milch|butter|boter|cream|room|sahne|drink)|butter[\s-]?beans?|cream of tartar|(?:leche|nata|manteca|mantequilla|crema|yogur|lait|beurre|crème|yaourt)\s(?:de\s|d['’]|au\s|à\sl['’]|vegetal|végétale?|vegana?|végane)(?:coco|soja|avena|almendras?|arroz|cacao|cacahuete|karité|avoine|amandes?|riz|cacahuète|cajou|noix)?/giu;
export function readLabel(input) {
  const all = String(input).slice(0, 6000), cut = all.search(TRACE), main = cut < 0 ? all : all.slice(0, cut), traces = cut < 0 ? '' : all.slice(cut), found = [], add = (hit, name, k) => { if (!found.some((x) => x.hit.toLowerCase() === hit.toLowerCase())) found.push({ hit, name, k }); };
  for (const m of main.matchAll(/\bE[\s-]?(\d{3,4})(?:\s?\(?[a-f]\)?)?(?![\d])/gi)) { const e = ES.get(m[1]); if (e) add(`E${m[1]}`, e.name, e.k); }
  const calm = main.replace(PLANT, ' '); for (const h of HIDE) for (const w of h.words) if (word(esc(w)).test(calm)) { add(w, h.name, h.k); break; }
  const e = EXTRA.exec(calm); if (e && !found.some((x) => x.k === 'a')) add(e[0], ['from animals', 'van dieren', 'von Tieren'], 'a');
  for (const w of animalWords([main])) if (!found.some((x) => x.hit.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(x.hit.toLowerCase()))) add(w, ['from animals', 'van dieren', 'von Tieren'], 'a');
  const starts = (w) => new RegExp(`(?<![\\p{L}])(?:${w})`, 'iu'); // compounds count too, such as Sojaöl
  const has = Object.entries(LABEL_WORDS).filter(([, w]) => starts(w).test(main)).map(([k]) => k), maybe = Object.entries(LABEL_WORDS).filter(([k, w]) => !has.includes(k) && starts(w).test(traces)).map(([k]) => k);
  return { animal: found.filter((x) => x.k === 'a'), unsure: found.filter((x) => x.k === 'm'), has, maybe, traces: !!traces };
}

const span = (m) => { const [a, b] = m.split('-').map(Number); return a ? { from: a, to: b } : null; }, inside = (s, m) => !!s && (s.from <= s.to ? m >= s.from && m <= s.to : m >= s.from || m <= s.to);
export const CROPS = lines(GARDEN).map(([id, ins, out, harvest, days, apart, deep, where]) => ({ id, ins: span(ins), out: span(out), harvest: span(harvest), days: Number(days), apart: Number(apart), deep: Number(deep), where }));
export const sowNow = (m, where = '') => CROPS.filter((c) => (inside(c.ins, m) || inside(c.out, m)) && (!where || c.where.includes(where))).map((c) => ({ ...c, inside: inside(c.ins, m), outside: inside(c.out, m) }));
export const ready = (g) => addDays(g.on, CROPS.find((c) => c.id === g.crop)?.days ?? 90);

export const GRAINS = new Map(lines(WATER).map(([id, w, x]) => [id, { water: Number(w), grows: Number(x) }]));
// How much more batter a tin needs. Shapes: round (across) or square (two sides), in cm.
export const tinFactor = (a, b) => { const area = (t) => (t.w ? t.d * t.w : Math.PI * (t.d / 2) ** 2), f = area(b) / area(a); return Number.isFinite(f) && f > 0 ? Math.round(f * 100) / 100 : null; };
export const dough = (n, g, wet) => { const flour = (n * g) / (1 + wet / 100 + 0.02 + 0.005); return n > 0 && g > 0 && wet >= 40 && wet <= 100 ? { flour: Math.round(flour), water: Math.round((flour * wet) / 100), salt: Math.round(flour * 0.02), yeast: Math.max(1, Math.round(flour * 0.005)) } : null; };
export const split = (total, n, tip) => { const cents = Math.round(total * (1 + tip / 100) * 100); return n >= 1 && cents >= 0 && Number.isFinite(cents) ? { all: cents / 100, each: Math.ceil(cents / n) / 100 } : null; };
// When to start each dish, so everything is ready together. The longest one first.
export function startTimes(at, dishes) { const m = /^(\d{1,2}):(\d{2})$/.exec(at); if (!m) return []; const end = Number(m[1]) * 60 + Number(m[2]), t = (x) => { const y = ((x % 1440) + 1440) % 1440; return `${String(Math.floor(y / 60)).padStart(2, '0')}:${String(y % 60).padStart(2, '0')}`; }; return dishes.map((d) => ({ ...d, start: t(end - d.min) })).sort((a, b) => b.min - a.min); }

// A shopping list as a link. Whoever opens it sees it first, and then chooses.
export const encodeList = (items) => `list-${toB64(JSON.stringify(items.map((x) => [x.id, x.own, x.n, x.note]).slice(0, 200)))}`;
export function decodeList(hash) { const m = /^#?list-([\w-]+)$/.exec(hash); if (!m || m[1].length > 60000) return null; try { const l = JSON.parse(fromB64(m[1])); return Array.isArray(l) ? once(l.filter(Array.isArray).map(([id, own, n, note]) => ({ id: SLUG.test(id ?? '') ? id : '', own: text(own, 60), n: whole(n, 99999), note: text(note, 40) })).filter((x) => x.id && (x.own || !x.id.startsWith('own-')))).slice(0, 200) : null; } catch { return null; } }
// Metric to American kitchen measures, for a line of text.
export const toUS = (l) => l.replace(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|cm|°C)\b/g, (_, a, u) => { const n = Number(a.replace(',', '.')), r = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d); if (u === 'g' || u === 'kg') { const oz = (u === 'kg' ? n * 1000 : n) / 28.35; return oz >= 16 ? `${r(oz / 16)} lb` : `${r(oz)} oz`; } if (u === 'ml' || u === 'l') { const c = (u === 'l' ? n * 1000 : n) / 240; return c >= 0.24 ? `${r(c, 2)} cup${c > 1 ? 's' : ''}` : `${r(c * 16)} tbsp`; } return u === 'cm' ? `${r(n / 2.54)} in` : `${Math.round((n * 9) / 5 + 32)} °F`; });
