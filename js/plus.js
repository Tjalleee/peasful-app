// Cooking the dishes of the world, choosing together, what you kept, your own first screen, a riddle, practice, checklists and a quiet minute.
import { blocked, food, holds, SHELVES, TOOLS } from './food.js';
import { ALL, COLOURS, FACT, TASTES, addTo, findFood } from './facts.js';
import { COOKED, KINDS, dishes, howMuch, likeThese, missing, recipeOf, shopping } from './world-cook.js';
import { CHECKS } from './checks-data.js';
import { RECIPES } from './content.js';
import { dayKey } from './store.js';
import { between } from './kitchen.js';
import { inLang } from './words.js';
import { PARTS, REF } from './plus-data.js';
import { sayAloud } from './fit.js';

const five = (l) => { const [en, nl, de, es, fr] = l.split('|'), row = [en, nl, de]; row.es = es; row.fr = fr; return row; };
export const LISTS = CHECKS.trim().split(/^=/m).filter((x) => x.trim()).map((b) => { const [top, ...rest] = b.trim().split('\n'), at = top.indexOf('|'); return { id: top.slice(0, at), name: five(top.slice(at + 1)), list: rest.map(five) }; });
// Choosing together: ten dishes in a link, with a yes or no from everyone so far. Nothing passes a server.
export const encodePick = (p) => `pick-${p.refs.map((r) => r.replace(':', '.')).join('_')}${p.votes.map((v) => `~${v.toString(16)}`).join('')}`;
export function decodePick(hash) {
  const m = /^#?pick-([a-z0-9._-]{3,900})((?:~[0-9a-f]{1,3}){0,12})$/.exec(hash); if (!m) return null;
  const refs = m[1].split('_').map((x) => x.replace('.', ':')); if (refs.length < 2 || refs.length > 10 || new Set(refs).size !== refs.length || !refs.every(isDish)) return null;
  const votes = m[2].split('~').filter(Boolean).map((x) => parseInt(x, 16)); return votes.every((v) => v < 2 ** refs.length) ? { refs, votes } : null;
}
const isDish = (r) => { const [k, id] = r.split(':'); return k === 'world' ? COOKED.has(id) : k === 'recipe' && RECIPES.some((x) => x.id === id); };
// Most yeses first. What everyone wants is a match.
export const matches = (p) => p.refs.map((ref, i) => ({ ref, yes: p.votes.filter((v) => v & (1 << i)).length })).sort((a, b) => b.yes - a.yes);

// The same riddle for everyone on the same day. A big step through the list, so neighbours don't follow each other.
const RIDDLES = ALL.filter((f) => { const x = FACT.get(f.id); return x && x.taste && [...COOKED.values()].filter((c) => c.foods.includes(f)).length > 1; });
export const riddleOf = (day) => { const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000); return RIDDLES[(n * 37) % RIDDLES.length]; };
const WAIT = [0, 1, 3, 7, 21];
export const due = (box, today) => !box || between(box[1], today) >= WAIT[box[0]];

export function createPlus({ h, press, ui, lang, locale, tr, store, send, toast, go, leave, kitchen, cook, recipeCard, month, inSeason }) {
  const say = (row) => inLang(row, lang()), P = () => store.get().plus, set = (fn) => store.update((s) => { fn(s.plus, s); }), t = (x) => h(tr(x, false)), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const land = (c) => { try { return new Intl.DisplayNames([locale()], { type: 'region' }).of(c); } catch { return c; } };
  const all = [...COOKED.values()], fits = (c, a = leave()) => !blocked(c.foods, a), kindName = (c) => KINDS.find(([k]) => k === c.kind)[1], people = () => ui.people ?? 2;
  const have = () => new Set([...store.get().have, ...store.get().kitchen.stock.map((x) => x.food)]);
  const card = (c, why = '') => `<a class="recipe" href="#world-${c.id}"><div><b class="title" translate="no">${h(c.name)}</b><p class="small" translate="no">${h(`${land(c.land)}, ${c.min} min. ${say(c.what)}`)}</p>${why}</div></a>`;
  const nameOf = (ref) => { const [k, id] = ref.split(':'); if (k === 'recipe') { const r = RECIPES.find((x) => x.id === id); return r ? tr(r.name, false) : ''; } if (k === 'world') return dishes.get(id)?.name ?? ''; if (k === 'food') { const f = food(id); return f && !f.missing ? cap(say(f.name)) : ''; } if (k === 'my') return store.get().dishes.find((d) => d.id === id)?.name ?? ''; return ui.sauceName?.(id) ?? ''; };
  const linkTo = (ref) => { const [k, id] = ref.split(':'), n = nameOf(ref); return n ? `<a class="back" href="#${k}-${id}" translate="no">${h(n)}</a>` : ''; };
  const row = (ref, extra) => (ref.startsWith('world:') ? card(COOKED.get(ref.slice(6)), extra) : recipeCard(RECIPES.find((r) => r.id === ref.slice(7))));
  const made = () => [...new Set([...store.get().kitchen.log.map((x) => x.ref), ...P().hearts])].filter((x) => x.startsWith('world:')).map((x) => x.slice(6));
  const forYou = () => likeThese(made(), all.filter((c) => fits(c))).slice(0, 4);
  // One dish a day to discover, in season when we can.
  const dishOf = (day) => { const l = all.filter((c) => fits(c) && 'scnrmo'.includes(c.kind)), good = l.filter((c) => c.foods.some((f) => inSeason(f))), pool = good.length > 9 ? good : l, n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000); return pool.length ? pool[(n * 17) % pool.length] : null; };

  // Under the story of a dish: how to make it at home.
  const howTo = (id) => {
    const c = COOKED.get(id), r = recipeOf(id, people(), lang()); if (!c) return '<p class="small">Not a recipe, but a start. When you eat out, always ask about butter, stock, egg and fish sauce.</p>';
    const need = missing(c, have()), h2 = holds(c.foods);
    return `<section class="card"><div class="person"><h2>For ${people()} ${people() === 1 ? 'person' : 'people'}</h2><div class="chips"><button class="chip" data-act="fewer" aria-label="Fewer people">−</button><button class="chip" data-act="more" aria-label="More people">+</button></div></div><p class="small">About ${c.min} minutes</p><ul class="items" translate="no">${c.list.map((x) => `<li><b>${h(howMuch(x, people(), lang()))}</b> <a href="#food-${x.f.id}">${h(say(x.f.name))}</a></li>`).join('')}</ul>${have().size && need.length && need.length < c.list.length ? `<p class="small">You still need: <span translate="no">${h(need.map((f) => say(f.name)).join(', '))}</span></p>` : ''}</section>
      <button class="main" data-act="cook-along" data-v="world:${id}">Cook it step by step</button>
      <section class="card"><h2>How to make it at home</h2><ol class="steps" translate="no">${r.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section>
      ${h2.length ? `<p><b>Often holds:</b> <span translate="no">${h(h2.map((k) => tr({ nuts: 'nuts or peanuts' }[k] ?? k, false)).join(', '))}</span>. Always check the packets.</p>` : ''}${kitchen().extra(`world:${id}`, c.name, r.items)}
      <p class="small">A home version, written for Peasful and not yet test-cooked. People who grew up with this dish know it better. Taste as you go, and tell us what to improve.</p>`;
  };
  // A heart under everything you may want to find back.
  const foot = (name, arg) => { const ref = { 'world-dish': `world:${arg}`, food: `food:${arg}`, sauce: `sauce:${arg}` }[name]; return ref && nameOf(ref) ? `<div class="chips">${press('heart', ref, 'Keep this', P().hearts.includes(ref))}<a class="back" href="#kept">What I kept</a></div>` : ''; };
  const visit = (name, arg) => { const ref = { recipe: `recipe:${arg}`, 'world-dish': `world:${arg}`, food: `food:${arg}`, sauce: `sauce:${arg}`, dish: `my:${arg}` }[name]; if (ref && REF.test(ref) && nameOf(ref) && P().seen[0] !== ref) store.update((s) => { s.plus.seen = [ref, ...s.plus.seen.filter((x) => x !== ref)].slice(0, 20); }, true); };

  const deck = () => { const want = ui.pickKind ?? '', l = [...RECIPES.filter((r) => ui.fitsRecipe(r, leave()) && !r.tags.some((x) => ['side', 'breakfast', 'sweet', 'snack'].includes(x))).map((r) => ({ ref: `recipe:${r.id}`, min: r.min })), ...all.filter((c) => fits(c) && 'scnrmo'.includes(c.kind)).map((c) => ({ ref: `world:${c.id}`, min: c.min }))].filter((x) => want !== 'fast' || x.min <= 30); for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, 10).map((x) => x.ref); };
  const clues = (f) => {
    const x = FACT.get(f.id), n = say(f.name), when = SHELVES.get(f.id)?.nw, dishes3 = all.filter((c) => c.foods.includes(f)).slice(0, 3).map((c) => c.name), m = (k) => cap(new Intl.DateTimeFormat(locale(), { month: 'long' }).format(new Date(2027, k - 1, 5)));
    return [`<p>It tastes: <span translate="no">${h(TASTES.filter(([k]) => x.taste.includes(k)).map(([, l]) => tr(l, false).toLowerCase()).join(', '))}</span></p>`, `<p>Its colour: <span translate="no">${h((COLOURS.find(([k]) => k === x.colour) ? tr(COLOURS.find(([k]) => k === x.colour)[1], false) : '').toLowerCase())}</span></p>`, ...(when && !(when.from === 1 && when.to === 12) ? [`<p>In season in north-western Europe: <span translate="no">${m(when.from)} – ${m(when.to)}</span></p>`] : []), `<p>You find it in: <span translate="no">${h(dishes3.join(', '))}</span></p>`, `<p>It has ${[...n].length} letters</p>`, `<p>It starts with: <b translate="no">${h(n[0].toUpperCase())}</b></p>`];
  };
  const today = () => { const s = P().riddle, day = dayKey(); return s?.on === day ? s : { on: day, clues: 1, done: false, tries: [] }; };
  const words = (l) => ALL.filter((f) => SHELVES.get(f.id)?.shop?.[l]), LEARN = ['fr', 'es', 'it', 'pt', 'da', 'sv', 'nb', 'pl', 'de', 'nl', 'en'], word = (f, l) => ({ en: f.name[0], nl: f.name[1], de: f.name[2] })[l] ?? SHELVES.get(f.id)?.shop?.[l] ?? '';
  const nextCard = (l) => { const list = LEARN.includes(l) && ['en', 'nl', 'de'].includes(l) ? ALL : words(l), b = P().boxes, d = dayKey(), old = list.filter((f) => b[`${l}:${f.id}`] && due(b[`${l}:${f.id}`], d)); return old.find((f) => f.id !== ui.lastCard) ?? list.find((f) => !b[`${l}:${f.id}`] && f.id !== ui.lastCard) ?? null; };

  const views = {
    'cook-world'() {
      const q = (ui.dishText ?? '').trim().toLowerCase(), H = have(), a = leave(), on = ui.dishOn ?? [], easy = on.includes('home'), left = new Map(all.map((c) => [c.id, missing(c, H).length]));
      const list = all.filter((c) => fits(c, a) && (!ui.dishSort || c.kind === ui.dishSort) && (!on.includes('fast') || c.min <= 30) && (!on.includes('cold') || !c.oven) && (!on.includes('plain') || !c.blend) && (!easy || left.get(c.id) <= 2) && (!on.includes('season') || c.foods.some((f) => inSeason(f))) && (!q || [c.name, land(c.land), say(c.what), ...c.foods.flatMap((f) => [say(f.name), f.name[0]])].some((x) => x.toLowerCase().includes(q)))).sort((x, y) => (easy ? left.get(x.id) - left.get(y.id) || x.min - y.min : 0)), n = ui.dishMore ?? 20, mine = q || ui.dishSort || on.length ? [] : forYou();
      return ['Cook the world', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">Cook the world</h1><p>${COOKED.size} dishes with amounts and steps, all without animals.</p>
        <div class="field" role="search"><label for="dishtext">A country, a dish or an ingredient</label><input id="dishtext" data-in="dishText" value="${h(ui.dishText ?? '')}" maxlength="60" autocomplete="off"></div>
        <div class="chips" role="group" aria-label="Kind of dish">${KINDS.map(([k, l]) => press('dish-sort', k, l, ui.dishSort === k)).join('')}</div><div class="chips" role="group" aria-label="Filter dishes">${[['fast', 'Under 30 min'], ['season', 'In season'], ['home', 'I have almost everything'], ['cold', 'Without an oven'], ['plain', 'Without a blender']].map(([k, l]) => press('dish-on', k, l, on.includes(k))).join('')}</div>
        ${easy && !H.size ? '<p>Tell us first what you have at home. <a href="#home">Cook with what I have</a></p>' : ''}${mine.length ? `<h2>For you</h2><div class="list">${mine.map((x) => card(x.c, `<p class="small">Because you liked <span translate="no">${h(x.why.name)}</span></p>`)).join('')}</div><h2>All dishes</h2>` : ''}
        <p class="small" role="status">${list.length === 1 ? '1 dish' : `${list.length} dishes`}</p><div class="list">${list.slice(0, n).map((c) => card(c, easy && left.get(c.id) ? `<p class="small">You still need: <span translate="no">${h(missing(c, H).map((f) => say(f.name)).join(', '))}</span></p>` : '')).join('') || '<p>Nothing fits all of that. Try fewer filters.</p>'}</div>${list.length > n ? '<button class="plain" data-act="more-food" data-v="dishMore">Show more</button>' : ''}<button class="plain" data-act="any-dish">Surprise me</button>`, 'cook'];
    },
    choose() {
      const p = ui.pick, back = '<a class="back" href="#cook">Cook</a><h1 tabindex="-1">What shall we eat? Choose together</h1>';
      if (!p) return ['Choose together', `${back}<p>Ten dishes. Everyone says yes or no, and you see what you all want. No more endless "I don't mind".</p><div class="chips">${press('pick-kind', 'fast', 'Under 30 min', ui.pickKind === 'fast')}</div><button class="main" data-act="pick-start">Start choosing</button><p class="small">What you and the people at your table leave out is already gone from the list. Your answers travel in the link you send. Nothing goes through a server.</p>`, 'cook'];
      const done = ui.pickAt >= p.refs.length;
      if (!done) return ['Choose together', `${back}<p class="small" aria-live="polite">Dish ${ui.pickAt + 1} of ${p.refs.length}</p>${row(p.refs[ui.pickAt])}<div class="two"><button class="plain" data-act="pick-say" data-v="0">Not today</button><button class="main" data-act="pick-say" data-v="1">Yes, please</button></div>${p.votes.length ? `<p class="small">${p.votes.length === 1 ? 'One person has chosen already. You see their answers after yours.' : `${p.votes.length} people have chosen already. You see their answers after yours.`}</p>` : ''}${ui.pickAt ? '<button class="link" data-act="pick-back">Back one dish</button>' : ''}`, 'cook'];
      const m = matches(p), n = p.votes.length, hit = m.filter((x) => x.yes === n && n > 1), best = hit.length ? hit : m.filter((x) => x.yes && x.yes === m[0].yes);
      return ['Choose together', `${back}<section class="good" aria-live="polite"><h2>${n < 2 ? 'You have chosen' : hit.length ? 'You agree!' : 'Closest to what everyone wants'}</h2><p>${n < 2 ? 'Now let someone else choose. Send the link, or pass your phone.' : `${n} people have chosen`}</p></section>${n < 2 ? '' : best.length ? `<div class="list">${best.slice(0, 4).map((x) => row(x.ref)).join('')}</div>` : '<p>Nobody said yes to anything. Try ten new dishes.</p>'}
        <button class="main" data-act="pick-send">${n < 2 ? 'Send it to someone' : 'Send what we chose'}</button><button class="plain" data-act="pick-pass">Pass the phone to the next person</button><button class="link" data-act="pick-new">Ten new dishes</button>`, 'cook'];
    },
    kept() {
      const s = P(), g = [['Dishes', [...store.get().saved.map((x) => `recipe:${x}`), ...s.hearts.filter((x) => x.startsWith('world:'))]], ['Ingredients', s.hearts.filter((x) => x.startsWith('food:'))], ['Sauces and spice mixes', s.hearts.filter((x) => x.startsWith('sauce:'))]].map(([k, l]) => [k, l.map(linkTo).filter(Boolean)]).filter(([, l]) => l.length), seen = s.seen.map(linkTo).filter(Boolean);
      return ['What I kept', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">What I kept</h1>${g.map(([k, l]) => `<section class="card"><h2>${k}</h2>${l.join('')}</section>`).join('') || '<p>Nothing yet. Press "Keep this" under a dish, an ingredient or a sauce.</p>'}<a class="back" href="#books">My collections</a><a class="back" href="#cooked">What I cooked</a>${seen.length ? `<section class="card"><h2>Looked at lately</h2>${seen.join('')}<button class="link" data-act="forget-seen">Forget this list</button></section>` : ''}<p class="small">Only on this phone, unless you sync.</p>`, 'cook'];
    },
    front() {
      const o = order(), off = P().off;
      return ['My first screen', `<a class="back" href="#today">Today</a><h1 tabindex="-1">My first screen</h1><p>Keep what helps you. Hide the rest. You can always bring it back.</p><section class="card">${o.map((k, i) => { const l = PARTS.find((x) => x[0] === k)[1]; return `<div class="person"><label class="check"><input type="checkbox" id="part-${k}" data-act="part" data-v="${k}" ${off.includes(k) ? '' : 'checked'}>${l}</label>${i ? `<button class="chip" data-act="part-up" data-v="${k}" aria-label="${t('Move up')}: ${t(l)}" translate="no">↑</button>` : ''}</div>`; }).join('')}</section><button class="plain" data-act="parts-reset">Back to how it was</button>`, 'today'];
    },
    riddle() {
      const f = riddleOf(dayKey()), r = today(), l = clues(f), n = Math.min(r.clues, l.length);
      return ['The riddle of the day', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Which ingredient is this?</h1><p>The same riddle for everyone today. Take all the time you like.</p><section class="card" aria-live="polite">${l.slice(0, r.done ? l.length : n).join('')}</section>
        ${r.done ? `<section class="good"><h2 translate="no">${h(cap(say(f.name)))}</h2><p>${r.clues === 1 ? 'You needed one clue' : `You needed ${r.clues} clues`}</p></section><a class="main" href="#food-${f.id}">See what you can do with it</a><button class="plain" data-act="riddle-send">Let someone else guess</button><p class="small">Tomorrow there is a new one. Missing a day costs nothing.</p>` : `<form class="card" data-form="riddle"><div class="field"><label for="guess">Your guess</label><input id="guess" name="guess" list="riddlefoods" required maxlength="40" autocomplete="off" translate="no"></div><datalist id="riddlefoods" translate="no">${ALL.map((x) => `<option value="${h(cap(say(x.name)))}"></option>`).join('')}</datalist><button class="main">Is it this?</button></form>${r.tries.length ? `<p>Not: <span translate="no">${h(r.tries.join(', '))}</span></p>` : ''}${n < l.length ? '<button class="plain" data-act="riddle-clue">Another clue</button>' : '<button class="plain" data-act="riddle-tell">Tell me</button>'}`}`, 'today'];
    },
    practice() {
      const l = ui.learnLang ?? LEARN.find((x) => x !== lang()), f = nextCard(l), b = P().boxes, mine = Object.keys(b).filter((k) => k.startsWith(`${l}:`)), known = mine.filter((k) => b[k][0] >= 3).length, nm = (c) => { try { return cap(new Intl.DisplayNames([locale()], { type: 'language' }).of(c)); } catch { return c; } };
      return ['Words for the market', `<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Words for the market</h1><p>Learn what your food is called somewhere else. What you know comes back later, what you don't comes back soon.</p><div class="chips" role="group" aria-label="Language">${LEARN.filter((x) => x !== lang()).map((x) => `<button class="chip" data-act="learn-lang" data-v="${x}" aria-pressed="${x === l}" translate="no">${h(nm(x))}</button>`).join('')}</div>
        ${f ? `<section class="deep"><p class="now" translate="no">${h(cap(say(f.name)))}</p>${ui.shown === f.id ? `<p class="now" aria-live="polite" lang="${l}" translate="no"><b>${h(word(f, l))}</b></p>` : ''}</section>${ui.shown === f.id ? `<div class="two"><button class="plain" data-act="learn-say" data-v="${f.id} 0">Not yet</button><button class="main" data-act="learn-say" data-v="${f.id} 1">I knew it</button></div>${ui.canSay ? `<button class="link" data-act="say-word" data-v="${h(word(f, l))}">Hear it</button>` : ''}` : `<button class="main" data-act="learn-show" data-v="${f.id}">Show the word</button>`}` : '<section class="good"><p><b>That is all for today.</b> Come back whenever you like.</p></section>'}
        ${mine.length ? `<p class="small">${mine.length} words seen, ${known} of them you know well</p>` : ''}<section class="alert"><p><b>An allergy? Don't rely on this.</b> No native speaker has checked these words yet.</p></section>`, 'cook'];
    },
    checks(id) {
      const c = LISTS.find((x) => x.id === id), done = P().checks;
      if (!c) return ['Checklists', `<a class="back" href="#lists">Ideas for every day</a><h1 tabindex="-1">Checklists</h1><p>So you can stop trying to remember it all.</p><div class="list">${LISTS.map((x) => { const n = x.list.filter((_, i) => done.includes(`${x.id}-${i}`)).length; return `<a class="door" href="#checks-${x.id}"><b translate="no">${h(say(x.name))}</b><span>${n} of ${x.list.length} done</span></a>`; }).join('')}</div>`, 'today'];
      return [say(c.name), `<a class="back" href="#checks">Checklists</a><h1 tabindex="-1" translate="no">${h(say(c.name))}</h1><section class="card">${c.list.map((x, i) => `<label class="check"><input type="checkbox" id="c-${c.id}-${i}" data-act="check" data-v="${c.id}-${i}" ${done.includes(`${c.id}-${i}`) ? 'checked' : ''}><span translate="no">${h(say(x))}</span></label>`).join('')}</section><button class="plain" data-act="check-send" data-v="${c.id}">Send it to someone</button><button class="link" data-act="check-clear" data-v="${c.id}">Start this list again</button>`, 'today'];
    },
    quiet() {
      return ['A quiet minute', `<a class="back" href="#today">Today</a><h1 tabindex="-1">A quiet minute before you eat</h1><section class="deep"><div class="breath" aria-hidden="true"></div><p>Sit down. Look at your plate. Let your shoulders drop. Breathe the way it feels easy. Someone grew this, someone carried it, and now it is here.</p></section>${ui.quiet ? '<p class="small" role="status">One minute. We tell you when it is over.</p>' : '<button class="main" data-act="quiet">Start one minute</button>'}<a class="back" href="#checks-calm">A quiet meal</a><p class="small">Nothing to achieve here. Stop whenever you like.</p>`, 'today'];
    },
  };
  const order = () => { const o = P().order; return [...o, ...PARTS.map(([k]) => k).filter((k) => !o.includes(k))]; };
  // On Today: only what you chose, in your order.
  const arrange = (parts) => order().filter((k) => !P().off.includes(k) && (!store.get().fit.simple || ['eat', 'dinner', 'plan'].includes(k))).map((k) => parts[k] ?? extra[k]?.() ?? '').join('');
  const extra = { riddle: () => `<a class="door" href="#riddle"><b>The riddle of the day</b><span>${today().done ? 'Solved. See you tomorrow, or not.' : 'Which ingredient is this?'}</span></a>`, dish: () => { const c = dishOf(dayKey()); return c ? `<section class="stack"><p class="small"><b>A dish to discover</b></p>${card(c)}</section>` : ''; } };
  // A dish you stopped halfway, earlier today or yesterday.
  const goOn = () => { const g = P().going; if (!g || between(g.on, dayKey()) > 1 || !nameOf(g.ref)) return ''; return `<section class="good"><h2>Still cooking?</h2><p translate="no">${h(nameOf(g.ref))}</p><button class="plain" data-act="go-on">Go on with step ${g.i + 1}</button><button class="link" data-act="go-off">No, I'm done</button></section>`; };

  const pickRefs = (p, i) => { ui.pick = p; ui.pickAt = i; ui.pickMine = 0; };
  const acts = {
    heart: (v) => { if (!REF.test(v)) return; const on = P().hearts.includes(v); set((p) => { p.hearts = on ? p.hearts.filter((x) => x !== v) : [v, ...p.hearts].slice(0, 500); }); toast(on ? 'Taken off.' : 'Kept. You find it under Cook.'); },
    'forget-seen': () => { set((p) => { p.seen = []; }); },
    'dish-sort': (v) => { ui.dishSort = ui.dishSort === v ? '' : v; ui.dishMore = 20; }, 'dish-on': (v) => { const o = ui.dishOn ?? []; ui.dishOn = o.includes(v) ? o.filter((x) => x !== v) : [...o, v]; ui.dishMore = 20; },
    'any-dish': () => { const l = all.filter((c) => fits(c)); if (l.length) go(`world-${l[Math.floor(Math.random() * l.length)].id}`); },
    'pick-kind': (v) => { ui.pickKind = ui.pickKind === v ? '' : v; }, 'pick-start': () => { const refs = deck(); if (refs.length < 2) { toast('Too few dishes fit what you leave out.'); return; } pickRefs({ refs, votes: [] }, 0); }, 'pick-new': () => { ui.pick = null; acts['pick-start'](); },
    'pick-say': (v) => { if (v === '1') ui.pickMine |= 1 << ui.pickAt; else ui.pickMine &= ~(1 << ui.pickAt); ui.pickAt += 1; if (ui.pickAt >= ui.pick.refs.length) ui.pick.votes = [...ui.pick.votes, ui.pickMine].slice(-12); }, 'pick-back': () => { ui.pickAt = Math.max(0, ui.pickAt - 1); },
    'pick-pass': () => { if (ui.pick.votes.length >= 12) { toast('Twelve people is the most for one link.'); return; } pickRefs(ui.pick, 0); }, 'pick-send': () => { const p = ui.pick, m = matches(p), n = p.votes.length, top = m.filter((x) => x.yes === m[0].yes && x.yes).slice(0, 3).map((x) => nameOf(x.ref)).join(', '); send(n < 2 ? tr('What shall we eat? I chose from ten dishes. Your turn:', false) : `${tr('This is what we would like to eat:', false)} ${top || '–'}`, `#${encodePick(p)}`); },
    part: (v) => { set((p) => { p.off = p.off.includes(v) ? p.off.filter((x) => x !== v) : [...p.off, v]; }); }, 'part-up': (v) => { const o = order(), i = o.indexOf(v); if (i > 0) { [o[i - 1], o[i]] = [o[i], o[i - 1]]; set((p) => { p.order = o; }); } }, 'parts-reset': () => { set((p) => { p.off = []; p.order = []; }); },
    'riddle-clue': () => { const r = today(); set((p) => { p.riddle = { ...r, clues: r.clues + 1 }; }); }, 'riddle-tell': () => { const r = today(); set((p) => { p.riddle = { ...r, done: true }; }); }, 'riddle-send': () => { const r = today(); send(`${tr('Guess the ingredient of the day with me on Peasful.', false)} ${tr(r.clues === 1 ? 'I needed one clue.' : `I needed ${r.clues} clues.`, false)}`, '#riddle'); },
    'learn-lang': (v) => { if (LEARN.includes(v)) { ui.learnLang = v; ui.shown = ''; } }, 'learn-show': (v) => { ui.shown = v; }, 'learn-say': (v) => { const [id, ok] = v.split(' '), l = ui.learnLang ?? LEARN.find((x) => x !== lang()), k = `${l}:${id}`; set((p) => { const was = p.boxes[k]?.[0] ?? 0; p.boxes[k] = [ok === '1' ? Math.min(4, was + 1) : 0, dayKey()]; }); ui.shown = ''; ui.lastCard = id; },
    'say-word': (v) => { if (!sayAloud(v, ui.learnLang ?? LEARN.find((x) => x !== lang()))) toast('There is no voice for this language on your device. You can add one in its settings, under accessibility or speech.'); },
    check: (v) => { set((p) => { p.checks = p.checks.includes(v) ? p.checks.filter((x) => x !== v) : [...p.checks, v]; }); }, 'check-clear': (v) => { set((p) => { p.checks = p.checks.filter((x) => !x.startsWith(`${v}-`)); }); }, 'check-send': (v) => { const c = LISTS.find((x) => x.id === v); if (c) send(`${say(c.name)}\n${c.list.map((x) => `- ${say(x)}`).join('\n')}`, `#checks-${v}`); },
    quiet: () => { ui.quiet = true; setTimeout(() => { ui.quiet = false; toast('That was a minute. Enjoy your food.'); }, 60000); },
    'go-on': () => { const g = P().going; if (g) cook(g.ref, g.i); }, 'go-off': () => { set((p) => { p.going = null; }); },
  };
  const forms = { riddle: (d) => { const guess = String(d.get('guess') ?? '').trim(), f = findFood(guess), r = today(), it = riddleOf(dayKey()); if (!f) { toast('We don\'t know that one. Try another word.'); return; } if (f.id === it.id) set((p) => { p.riddle = { ...r, done: true }; }); else { set((p) => { p.riddle = { ...r, tries: [...new Set([...r.tries, cap(say(f.name))])].slice(0, 30), clues: r.clues + 1 > clues(it).length ? r.clues : r.clues + 1 }; }); toast('Not this one. Here is another clue.'); } } };
  return { views, acts, forms, howTo, foot, visit, arrange, goOn, card, fits, all, nameOf, openPick: (hash) => { const p = decodePick(hash); if (p) pickRefs(p, 0); else toast('This link is not complete. Ask for a new one.'); }, basket: (id) => shopping(COOKED.get(id), people(), lang()) };
}
export { COOKED, TOOLS, addTo };
