// People's own recipes, and recipes friends sent them. Shared as a link, like pods.
import { isId, newId, text } from './store.js';
import { toB64, fromB64 } from './pod.js';

export const LIMITS = { items: 30, item: 80, steps: 12, step: 300, dishes: 1000 };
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

export function cleanDish(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const d = {
    id: isId(raw.id) ? raw.id : newId(), name: text(raw.name, 60), by: text(raw.by, 24), from: text(raw.from, 120),
    min: num(raw.min, 1, 1440, 30), serves: num(raw.serves, 1, 50, 2),
    items: lines(raw.items, LIMITS.items, LIMITS.item), steps: lines(raw.steps, LIMITS.steps, LIMITS.step), video: cleanVideo(raw.video), own: raw.own === true,
  };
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
  if (!found || found[1].length > 24000) return null;
  try { const d = cleanDish(JSON.parse(fromB64(found[1]))); return d && { ...d, own: false }; } catch { return null; }
}

// A friendly hint, not a judge. English, German and Dutch.
const PLANT = /\b(soy|soja|oat|hafer|haver|almond|mandel|amandel|coconut|kokos|rice|reis|rijst|cashew|peanut|erdnuss|pinda|cocoa|kakao|cacao|shea|vegan|veganer|vegane|vegan[ei]?s?|plant-based|plant|plantaardige?|pflanzlicher?|pflanzliche)[\s-]?(based )?(milk|milch|melk|butter|boter|kaas|cheese|käse|cream|sahne|room|yoghurt|yogurt|joghurt|egg|eggs|ei|eieren|chicken|kip|hähnchen|mince|gehakt|hack|fish|vis|honey|honing|honig|mayonnaise|mayo)\b/giu;
const ANIMAL = ['milk', 'butter', 'cheese', 'cream', 'yoghurt', 'yogurt', 'egg', 'eggs', 'honey', 'chicken', 'beef', 'pork', 'bacon', 'ham', 'lamb', 'fish', 'tuna', 'salmon', 'prawns', 'shrimp', 'gelatine', 'gelatin', 'parmesan', 'feta', 'mozzarella',
  'milch', 'käse', 'sahne', 'joghurt', 'quark', 'ei', 'eier', 'honig', 'hähnchen', 'huhn', 'rind', 'rindfleisch', 'schwein', 'speck', 'schinken', 'fisch', 'thunfisch', 'lachs', 'garnelen',
  'melk', 'boter', 'kaas', 'room', 'slagroom', 'kwark', 'eieren', 'eiren', 'honing', 'kip', 'kipfilet', 'rundvlees', 'varkensvlees', 'spek', 'gehakt', 'vis', 'tonijn', 'zalm', 'garnalen'];
export function animalWords(items) {
  const words = items.join('\n').toLowerCase().replace(PLANT, ' ').match(/\p{L}+/gu) ?? [];
  return [...new Set(words.filter((w) => ANIMAL.includes(w)))];
}
