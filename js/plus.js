// Choosing together, what you kept, your own first screen and a quiet minute.
import { food } from './food.js';
import { RECIPES, byId } from './recipes.js';
import { dayKey } from './store.js';
import { between } from './kitchen.js';
import { inLang } from './words.js';
import { DINNER } from './planner.js';
import { PARTS, REF } from './plus-data.js';

// Choosing together: ten dishes in a link, with a yes or no from everyone so far. Nothing passes a server.
export const encodePick = (p) => `pick-${p.refs.map((r) => r.replace(':', '.')).join('_')}${p.votes.map((v) => `~${v.toString(16)}`).join('')}`;
export function decodePick(hash) {
  const m = /^#?pick-([a-z0-9._-]{3,900})((?:~[0-9a-f]{1,3}){0,12})$/.exec(hash); if (!m) return null;
  const refs = m[1].split('_').map((x) => x.replace('.', ':')); if (refs.length < 2 || refs.length > 10 || new Set(refs).size !== refs.length || !refs.every(isDish)) return null;
  const votes = m[2].split('~').filter(Boolean).map((x) => parseInt(x, 16)); return votes.every((v) => v < 2 ** refs.length) ? { refs, votes } : null;
}
const isDish = (r) => /^recipe:[a-z0-9-]{3,60}$/.test(r);
// Most yeses first. What everyone wants is a match.
export const matches = (p) => p.refs.map((ref, i) => ({ ref, yes: p.votes.filter((v) => v & (1 << i)).length })).sort((a, b) => b.yes - a.yes);


export function createPlus({ h, press, ui, lang, locale, tr, store, send, toast, go, leave, kitchen, cook, recipeCard, month, inSeason }) {
  const say = (row) => inLang(row, lang()), P = () => store.get().plus, set = (fn) => store.update((s) => { fn(s.plus, s); }), t = (x) => h(tr(x, false)), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const nameOf = (ref) => { const [k, id] = ref.split(':'); if (k === 'recipe') return byId(id)?.name ?? ''; if (k === 'food') { const f = food(id); return f ? cap(say(f.name)) : ''; } return k === 'my' ? store.get().dishes.find((d) => d.id === id)?.name ?? '' : ''; };
  const linkTo = (ref) => { const [k, id] = ref.split(':'), n = nameOf(ref); return n ? `<a class="back" href="#${k}-${id}" translate="no">${h(n)}</a>` : ''; };
  const row = (ref) => { const r = byId(ref.slice(7)); return r ? recipeCard(r) : ''; };
  // A heart under everything you may want to find back.
  const foot = (name, arg) => { const ref = { food: `food:${arg}` }[name]; return ref && nameOf(ref) ? `<div class="chips">${press('heart', ref, 'Keep this', P().hearts.includes(ref))}<a class="back" href="#kept">What I kept</a></div>` : ''; };
  const visit = (name, arg) => { const ref = { recipe: `recipe:${arg}`, food: `food:${arg}`, dish: `my:${arg}` }[name]; if (ref && REF.test(ref) && nameOf(ref) && P().seen[0] !== ref) store.update((s) => { s.plus.seen = [ref, ...s.plus.seen.filter((x) => x !== ref)].slice(0, 20); }, true); };

  const deck = () => { const want = ui.pickKind ?? '', l = [...RECIPES.filter((r) => DINNER.includes(r.kind) && r.items.length > 4 && ui.fitsRecipe(r, leave())).map((r) => ({ ref: `recipe:${r.id}`, min: r.min }))].filter((x) => want !== 'fast' || (x.min && x.min <= 30)); for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, 10).map((x) => x.ref); };

  const views = {
    choose() {
      const p = ui.pick, back = '<a class="back" href="#cook">Cook</a><h1 tabindex="-1">What shall we eat? Choose together</h1>';
      if (!p) return ['Choose together', `${back}<p>Up to ten dishes. Everyone says yes or no, and you see what you all want. No more endless "I don't mind".</p><div class="chips">${press('pick-kind', 'fast', 'Under 30 min', ui.pickKind === 'fast')}</div><button class="main" data-act="pick-start">Start choosing</button><p class="small">What you and the people at your table leave out is already gone from the list. Your answers travel in the link you send. Nothing goes through a server.</p>`, 'cook'];
      const done = ui.pickAt >= p.refs.length;
      if (!done) return ['Choose together', `${back}<p class="small" aria-live="polite">Dish ${ui.pickAt + 1} of ${p.refs.length}</p>${row(p.refs[ui.pickAt])}<div class="two"><button class="plain" data-act="pick-say" data-v="0">Not today</button><button class="main" data-act="pick-say" data-v="1">Yes, please</button></div>${p.votes.length ? `<p class="small">${p.votes.length === 1 ? 'One person has chosen already. You see their answers after yours.' : `${p.votes.length} people have chosen already. You see their answers after yours.`}</p>` : ''}${ui.pickAt ? '<button class="link" data-act="pick-back">Back one dish</button>' : ''}`, 'cook'];
      const m = matches(p), n = p.votes.length, hit = m.filter((x) => x.yes === n && n > 1), best = hit.length ? hit : m.filter((x) => x.yes && x.yes === m[0].yes);
      return ['Choose together', `${back}<section class="good" aria-live="polite"><h2>${n < 2 ? 'You have chosen' : hit.length ? 'You agree!' : 'Closest to what everyone wants'}</h2><p>${n < 2 ? 'Now let someone else choose. Send the link, or pass your phone.' : `${n} people have chosen`}</p></section>${n < 2 ? '' : best.length ? `<div class="list">${best.slice(0, 4).map((x) => row(x.ref)).join('')}</div>` : '<p>Nobody said yes to anything. Try other dishes.</p>'}
        <button class="main" data-act="pick-send">${n < 2 ? 'Send it to someone' : 'Send what we chose'}</button><button class="plain" data-act="pick-pass">Pass the phone to the next person</button><button class="link" data-act="pick-new">Other dishes</button>`, 'cook'];
    },
    kept() {
      const s = P(), g = [['Dishes', [...store.get().saved.map((x) => `recipe:${x}`)]], ['Ingredients', s.hearts.filter((x) => x.startsWith('food:'))]].map(([k, l]) => [k, l.map(linkTo).filter(Boolean)]).filter(([, l]) => l.length), seen = s.seen.map(linkTo).filter(Boolean);
      return ['What I kept', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">What I kept</h1>${g.map(([k, l]) => `<section class="card"><h2>${k}</h2>${l.join('')}</section>`).join('') || '<p>Nothing yet. Press "Save this recipe" under a recipe, or "Keep this" under an ingredient.</p>'}<a class="back" href="#books">My collections</a><a class="back" href="#cooked">What I cooked</a>${seen.length ? `<section class="card"><h2>Looked at lately</h2>${seen.join('')}<button class="link" data-act="forget-seen">Forget this list</button></section>` : ''}<p class="small">Only on this phone, unless you sync.</p>`, 'cook'];
    },
    front() {
      const o = order(), off = P().off;
      return ['My first screen', `<a class="back" href="#today">Today</a><h1 tabindex="-1">My first screen</h1><p>Keep what helps you. Hide the rest. You can always bring it back.</p><section class="card">${o.map((k, i) => { const l = PARTS.find((x) => x[0] === k)[1]; return `<div class="person"><label class="check"><input type="checkbox" id="part-${k}" data-act="part" data-v="${k}" ${off.includes(k) ? '' : 'checked'}>${l}</label>${i ? `<button class="chip" data-act="part-up" data-v="${k}" aria-label="${t('Move up')}: ${t(l)}" translate="no">↑</button>` : ''}</div>`; }).join('')}</section><button class="plain" data-act="parts-reset">Back to how it was</button>`, 'today'];
    },
    quiet() {
      return ['A quiet minute', `<a class="back" href="#today">Today</a><h1 tabindex="-1">A quiet minute before you eat</h1><section class="deep"><div class="breath" aria-hidden="true"></div><p>Sit down. Look at your plate. Let your shoulders drop. Breathe the way it feels easy. Someone grew this, someone carried it, and now it is here.</p></section>${ui.quiet ? '<p class="small" role="status">One minute. We tell you when it is over.</p>' : '<button class="main" data-act="quiet">Start one minute</button>'}<p class="small">Nothing to achieve here. Stop whenever you like.</p>`, 'today'];
    },
  };
  const order = () => { const o = P().order; return [...o, ...PARTS.map(([k]) => k).filter((k) => !o.includes(k))]; };
  // On Today: only what you chose, in your order.
  const arrange = (parts) => order().filter((k) => !P().off.includes(k) && (!store.get().fit.simple || ['eat', 'dinner', 'plan'].includes(k))).map((k) => parts[k] ?? '').join('');
  // A dish you stopped halfway, earlier today or yesterday.
  const goOn = () => { const g = P().going; if (!g || between(g.on, dayKey()) > 1 || !nameOf(g.ref)) return ''; return `<section class="good"><h2>Still cooking?</h2><p translate="no">${h(nameOf(g.ref))}</p><button class="plain" data-act="go-on">Go on with step ${g.i + 1}</button><button class="link" data-act="go-off">No, I'm done</button></section>`; };

  const pickRefs = (p, i) => { ui.pick = p; ui.pickAt = i; ui.pickMine = 0; };
  const acts = {
    heart: (v) => { if (!REF.test(v)) return; const on = P().hearts.includes(v); set((p) => { p.hearts = on ? p.hearts.filter((x) => x !== v) : [v, ...p.hearts].slice(0, 500); }); toast(on ? 'Taken off.' : 'Kept. You find it under Cook.'); },
    'forget-seen': () => { set((p) => { p.seen = []; }); },
    'pick-kind': (v) => { ui.pickKind = ui.pickKind === v ? '' : v; }, 'pick-start': () => { const refs = deck(); if (refs.length < 2) { toast('Too few dishes fit what you leave out.'); return; } pickRefs({ refs, votes: [] }, 0); }, 'pick-new': () => { ui.pick = null; acts['pick-start'](); },
    'pick-say': (v) => { if (v === '1') ui.pickMine |= 1 << ui.pickAt; else ui.pickMine &= ~(1 << ui.pickAt); ui.pickAt += 1; if (ui.pickAt >= ui.pick.refs.length) ui.pick.votes = [...ui.pick.votes, ui.pickMine].slice(-12); }, 'pick-back': () => { ui.pickAt = Math.max(0, ui.pickAt - 1); },
    'pick-pass': () => { if (ui.pick.votes.length >= 12) { toast('Twelve people is the most for one link.'); return; } pickRefs(ui.pick, 0); }, 'pick-send': () => { const p = ui.pick, m = matches(p), n = p.votes.length, top = m.filter((x) => x.yes === m[0].yes && x.yes).slice(0, 3).map((x) => nameOf(x.ref)).join(', '); send(n < 2 ? tr('What shall we eat? I chose from ten dishes. Your turn:', false) : `${tr('This is what we would like to eat:', false)} ${top || '–'}`, `#${encodePick(p)}`); },
    part: (v) => { set((p) => { p.off = p.off.includes(v) ? p.off.filter((x) => x !== v) : [...p.off, v]; }); }, 'part-up': (v) => { const o = order(), i = o.indexOf(v); if (i > 0) { [o[i - 1], o[i]] = [o[i], o[i - 1]]; set((p) => { p.order = o; }); } }, 'parts-reset': () => { set((p) => { p.off = []; p.order = []; }); },
    
    
    
    
    quiet: () => { ui.quiet = true; setTimeout(() => { ui.quiet = false; toast('That was a minute. Enjoy your food.'); }, 60000); },
    'go-on': () => { const g = P().going; if (g) cook(g.ref, g.i); }, 'go-off': () => { set((p) => { p.going = null; }); },
  };
  return { views, acts, foot, visit, arrange, goOn, nameOf, openPick: (hash) => { const p = decodePick(hash); if (p) pickRefs(p, 0); else toast('This link is not complete. Ask for a new one.'); } };
}
