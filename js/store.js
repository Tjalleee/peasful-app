// Everything the app remembers lives here, in this browser only.
import { cleanDishes } from './cookbook.js';
import { cleanChallenge, cleanDone } from './challenge.js';
import { cleanKitchen } from './kitchen.js';
import { cleanPlus } from './plus-data.js';
import { cleanFit } from './fit.js';
import { cleanPlans } from './plans.js';
import { cleanTables } from './table.js';

const KEY = 'peasful.v1';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Without the type check, a missing id would pass as the word "undefined".
export const isId = (v) => typeof v === 'string' && /^[a-z0-9]{8,32}$/.test(v);
const EATEN = ['all', 'some', 'no'];
const LEVELS = ['Low', 'Okay', 'Good'];
export const FEELINGS = ['Energy', 'Mood', 'Digestion'];
export const MAX_MEMBERS = 30;

export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const whole = (v, min, max, or) => (Number.isInteger(v) && v >= min && v <= max ? v : or);
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

export const empty = () => ({
  v: 1, me: { id: newId(), name: '' }, checkins: {}, feel: {}, b12: false,
  saved: [], places: [], pod: null, voice: false, plan: null, dishes: [], made: {}, picks: [], region: '', tongues: [], tables: [], start: '', tried: [], basket: [], have: [], leave: [], kitchen: cleanKitchen(null), plus: cleanPlus(null), fit: cleanFit(null), plans: cleanPlans(null), read: {}, mute: [], draft: null, since: dayKey(), askedOn: '', gave: false, peas: 0, early: [], helped: {}, lang: '', blocked: [], follows: [], keeps: [], look: '', big: false, signer: null, further: false, tags: [], town: '', airy: false, pair: null, circle: null, rings: {}, friends: [], diary: [],
});

export function cleanPod(raw, now = Date.now()) {
  const p = plain(raw);
  if (!isId(p.id) || !text(p.name, 40)) return null;
  const members = {};
  for (const [id, m] of Object.entries(plain(p.members)).slice(0, MAX_MEMBERS)) {
    const name = text(plain(m).name, 24);
    if (!isId(id) || !name) continue;
    // A clock set in the future must not block later updates.
    members[id] = { name, meals: whole(m.meals, 0, 9999, 0), done: cleanDone(m.done), at: Math.min(whole(m.at, 0, 8.64e15, 0), now) };
  }
  return { id: p.id, name: text(p.name, 40), goal: whole(p.goal, 1, 9999, 50), challenge: cleanChallenge(p.challenge), members };
}

const slugs = (v, max) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,80}$/.test(x)))].slice(0, max) : []);

export function cleanPlan(raw) {
  const p = plain(raw);
  const meals = (Array.isArray(p.meals) ? p.meals : []).slice(0, 7)
    .map((m) => ({ id: slugs([plain(m).id], 1)[0], days: whole(plain(m).days, 1, 2, 1) })).filter((m) => m.id);
  if (!meals.length) return null;
  return { people: whole(p.people, 1, 12, 2), wants: slugs(p.wants, 10), avoid: slugs(p.avoid, 10), twice: p.twice === true, meals, ticked: slugs(p.ticked, 200) };
}

// Used for saved data and for backups, so a damaged file can't break the app.
export function clean(raw) {
  const r = plain(raw), s = empty();
  const me = plain(r.me);
  if (isId(me.id)) s.me.id = me.id;
  s.me.name = text(me.name, 24);
  for (const [d, v] of Object.entries(plain(r.checkins))) if (DATE.test(d) && EATEN.includes(v)) s.checkins[d] = v;
  for (const [d, v] of Object.entries(plain(r.feel))) {
    if (!DATE.test(d)) continue;
    const day = {};
    for (const f of FEELINGS) if (LEVELS.includes(plain(v)[f])) day[f] = v[f];
    if (Object.keys(day).length) s.feel[d] = day;
  }
  s.b12 = r.b12 === true;
  s.voice = r.voice === true;
  if (Array.isArray(r.saved)) s.saved = [...new Set(r.saved.filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x)))];
  if (Array.isArray(r.places)) {
    s.places = r.places.slice(0, 200).map(plain)
      .map((p) => ({ id: isId(p.id) ? p.id : newId(), name: text(p.name, 60), note: text(p.note, 160), been: p.been === true }))
      .filter((p) => p.name);
  }
  s.pod = r.pod ? cleanPod(r.pod) : null;
  s.plan = r.plan ? cleanPlan(r.plan) : null;
  s.dishes = cleanDishes(r.dishes);
  s.tables = cleanTables(r.tables);
  s.tried = slugs(r.tried, 2000); s.have = slugs(r.have, 300); s.leave = slugs(r.leave, 20).filter((x) => ['nuts', 'soy', 'gluten', 'sesame', 'mustard', 'celery', 'lupin', 'sulphites'].includes(x));
  s.kitchen = cleanKitchen(r.kitchen); s.plus = cleanPlus(r.plus); s.fit = cleanFit(r.fit, r); s.plans = cleanPlans(r.plans);
  s.basket = (Array.isArray(r.basket) ? r.basket : []).map(plain).filter((x, i, l) => typeof x.id === 'string' && /^[a-z0-9-]{1,60}$/.test(x.id) && l.findIndex((y) => y.id === x.id) === i).slice(0, 200).map((x) => ({ id: x.id, own: text(x.own, 60), n: whole(x.n, 0, 99999, 0), done: x.done === true, note: text(x.note, 60), price: whole(x.price, 0, 999999, 0), star: x.star === true, shop: text(x.shop, 24) })).filter((x) => x.own || !x.id.startsWith('own-'));
  // A date in the future would silence or repeat the question forever.
  if (typeof r.since === 'string' && DATE.test(r.since) && r.since <= s.since) s.since = r.since;
  if (typeof r.askedOn === 'string' && DATE.test(r.askedOn) && r.askedOn <= dayKey()) s.askedOn = r.askedOn;
  s.gave = r.gave === true;
  // Days done over all challenges. Older data only knows the running one.
  s.peas = whole(r.peas, 0, 99999, s.pod?.members[s.me.id]?.done.length ?? 0);
  s.early = slugs(r.early, 20);
  for (const [id, v] of Object.entries(plain(r.helped)).slice(0, 200)) if (/^[a-z0-9]{1,20}$/.test(id) && ['yes', 'no'].includes(v)) s.helped[id] = v;
  // People who used the app before the welcome screen existed don't need it.
  const used = Object.keys(s.checkins).length || s.saved.length || s.dishes.length || s.pod || s.plan || s.tables.length || s.me.name;
  s.start = ['recipes', 'try', 'people', 'learn'].includes(r.start) ? r.start : used ? 'try' : '';
  if (['en', 'nl', 'de', 'es', 'fr'].includes(r.lang)) s.lang = r.lang;
  s.blocked = [...new Set((Array.isArray(r.blocked) ? r.blocked : []).filter(isId))].slice(0, 500);
  // Earlier versions kept points per idea, or three picks. Each of those is now simply one vote.
  const refs = (v) => { const seen = new Set(); return (Array.isArray(v) ? v : []).map((x) => ({ id: plain(x).id, name: text(plain(x).name, 100) })).filter((x) => isId(x.id) && x.name && !seen.has(x.id) && seen.add(x.id)).slice(0, 200); };
  for (const [k, v] of Object.entries(plain(r.read)).slice(0, 500)) if (isId(k) && Number.isInteger(v) && v > 0) s.read[k] = v;
  s.mute = [...new Set((Array.isArray(r.mute) ? r.mute : []).filter((x) => typeof x === 'string').map((x) => text(x, 40).toLowerCase()).filter((x) => x.length > 1))].slice(0, 50);
  const dr = plain(r.draft); if (typeof dr.body === 'string' && (dr.body || dr.title)) s.draft = { kind: /^[a-z]{2,10}$/.test(dr.kind) ? dr.kind : 'talk', aud: ['friends', 'me', 'all'].includes(dr.aud) ? dr.aud : 'friends', title: text(dr.title, 100), body: dr.body.slice(0, 4000), tags: text(dr.tags, 120) };
  s.follows = refs(r.follows); s.keeps = refs(r.keeps);
  const B64 = /^[A-Za-z0-9+/]+=*$/, keys = (v) => Object.fromEntries(Object.entries(plain(v)).filter(([k, x]) => isId(k) && typeof x === 'string' && x.length === 44 && B64.test(x)).slice(-200));
  const pair = plain(r.pair), circle = plain(r.circle);
  if (typeof pair.pub === 'string' && pair.pub.length === 88 && B64.test(pair.pub) && typeof pair.priv === 'string' && pair.priv.length < 400 && B64.test(pair.priv)) s.pair = { pub: pair.pub, priv: pair.priv };
  const signer = plain(r.signer); if (typeof signer.pub === 'string' && signer.pub.length === 88 && B64.test(signer.pub) && typeof signer.priv === 'string' && signer.priv.length < 400 && B64.test(signer.priv)) s.signer = { pub: signer.pub, priv: signer.priv };
  s.further = r.further === true;
  s.rings = keys(r.rings);
  if (isId(circle.kid) && s.rings[circle.kid]) s.circle = { kid: circle.kid };
  s.friends = (Array.isArray(r.friends) ? r.friends : []).map(plain).filter((f) => isId(f.id) && typeof f.pub === 'string' && f.pub.length === 88 && B64.test(f.pub)).slice(0, 1000).map((f) => ({ id: f.id, name: text(f.name, 24), pub: f.pub, keys: keys(f.keys), sure: f.sure === true }));
  s.diary = (Array.isArray(r.diary) ? r.diary : []).map(plain).filter((d) => isId(d.id) && typeof d.body === 'string' && d.body.trim()).slice(-300).map((d) => ({ id: d.id, at: whole(d.at, 0, 8.64e15, 0), body: d.body.slice(0, 4000) }));
  if (['light', 'dark'].includes(r.look)) s.look = r.look;
  s.big = r.big === true; s.town = text(r.town, 60); s.tags = [...new Set((Array.isArray(r.tags) ? r.tags : []).filter((x) => typeof x === 'string' && /^[\p{L}\p{N}-]{2,30}$/u.test(x)))].slice(0, 100); s.airy = r.airy === true;
  s.picks = slugs(Array.isArray(r.picks) ? r.picks : r.strategy ? Object.keys(plain(r.strategy)) : r.votes, 50);
  if (['nw', 'south', 'sh', 'other'].includes(r.region)) s.region = r.region;
  if (Array.isArray(r.tongues)) s.tongues = ['fr', 'en', 'de'].filter((x) => r.tongues.includes(x));
  for (const [id, v] of Object.entries(plain(r.made))) if (/^[a-z0-9-]{1,60}$/.test(id) && ['yes', 'tweak', 'no'].includes(v)) s.made[id] = v;
  return s;
}

export function createStore(storage) {
  let state, works = true, watcher = () => {};
  try {
    const raw = storage.getItem(KEY);
    state = raw ? clean(JSON.parse(raw)) : empty();
  } catch { state = empty(); }
  const save = () => {
    try { storage.setItem(KEY, JSON.stringify(state)); works = true; } catch { works = false; }
  };
  save();
  return {
    get: () => state,
    works: () => works,
    // quiet: the change came from syncing, so there is no need to send it again.
    update(fn, quiet = false) { fn(state); save(); if (!quiet) watcher(); },
    replace(raw, quiet = false) { state = clean(raw); save(); if (!quiet) watcher(); },
    watch(fn) { watcher = fn; },
    wipe() { state = empty(); try { storage.removeItem(KEY); } catch { /* nothing stored */ } },
  };
}

// True after 14 days in a row with at least one "Low".
export function lowForTwoWeeks(feel, today = new Date()) {
  for (let i = 0; i < 14; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    if (!Object.values(feel[dayKey(d)] ?? {}).includes('Low')) return false;
  }
  return true;
}
