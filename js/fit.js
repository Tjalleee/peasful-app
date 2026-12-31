// Peasful the way you need it: bigger letters, more contrast, reading aloud, calmer screens. And saying changes out loud to a screen reader.
export const SIZES = ['Normal', 'Bigger', 'Big', 'Very big'];
export const FLAGS = [['c', 'contrast', 'Stronger contrast', 'Black on white, or white on black, with clear edges'], ['a', 'airy', 'More space between letters and lines', 'Easier to follow, also with dyslexia'], ['b', 'hands', 'Bigger buttons', 'And a second tap by accident does nothing'], ['p', 'simple', 'Fewer things at once', 'Only what you need most on each screen'], ['r', 'read', 'A button that reads the screen to me', 'With a voice that is on this device'], ['s', 'stay', 'Messages stay until I close them', 'Instead of going away after a few seconds'], ['m', 'calm', 'Nothing moves', 'Also when your device allows it']];
export const cleanFit = (v, old = {}) => { const r = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; return { size: Number.isInteger(r.size) && r.size >= 0 && r.size < SIZES.length ? r.size : old.big === true ? 1 : 0, ...Object.fromEntries(FLAGS.map(([, k]) => [k, r[k] === true || (k === 'airy' && r.airy === undefined && old.airy === true)])) }; };
// Settings in a link, so someone can set it up for a parent or a friend. Nothing about the person is in it.
export const encodeFit = (f) => `fit-${f.size}${FLAGS.filter(([, k]) => f[k]).map(([c]) => c).join('')}`;
export const decodeFit = (hash) => { const m = /^#?fit-([0-3])([cabprsm]{0,7})$/.exec(hash); return m ? cleanFit({ size: Number(m[1]), ...Object.fromEntries(FLAGS.map(([c, k]) => [k, m[2].includes(c)])) }) : null; };
export const QUICK = [['see', 'I don\'t see well', { size: 2, contrast: true, read: true, stay: true }], ['reader', 'I use a screen reader', { stay: true, calm: true }], ['hear', 'I don\'t hear well', { stay: true }], ['move', 'My hands are unsteady', { hands: true, stay: true }], ['calm', 'I like it calm and simple', { simple: true, calm: true, airy: true }]];

// Reading aloud, only with a voice that lives on this device. Some browsers have voices that send your text to a company: we never pick those.
export const pickVoice = (voices, lang) => { const own = voices.filter((v) => v.localService !== false), short = lang.slice(0, 2).toLowerCase(); return own.find((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) ?? own.find((v) => v.lang.slice(0, 2).toLowerCase() === short) ?? null; };
export const pieces = (text, max = 200) => String(text).split(/(?<=[.!?:])\s+|\n+/).flatMap((s) => { const out = []; let rest = s.trim(); while (rest.length > max) { const at = rest.lastIndexOf(' ', max); out.push(rest.slice(0, at > 0 ? at : max)); rest = rest.slice(at > 0 ? at : max).trim(); } if (rest) out.push(rest); return out; });
let turn = 0;
export function hush() { turn += 1; globalThis.speechSynthesis?.cancel(); }
export function sayAloud(text, lang, done = () => {}) {
  const s = globalThis.speechSynthesis; if (!s) return false; const voice = pickVoice(s.getVoices(), lang); if (!voice) return false;
  hush(); const mine = turn, list = pieces(text); let i = 0;
  const next = () => { if (mine !== turn) return; if (i >= list.length) { done(); return; } const u = new SpeechSynthesisUtterance(list[i++]); u.voice = voice; u.lang = voice.lang; u.rate = 0.95; u.onend = next; u.onerror = () => { if (mine === turn) done(); }; s.speak(u); };
  next(); return true;
}
// Every change redraws the screen, and then a screen reader misses what changed. So we compare, and say it in one place that stays.
export const live = (root) => [...root.querySelectorAll('[aria-live], [role=status], [role=log], [role=alert]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim());
export function whatChanged(before, after) { const was = [...before]; return after.filter((x) => { const i = was.indexOf(x); if (i >= 0) { was.splice(i, 1); return false; } return x; }).map((x) => { const near = before.find((y) => y && x.startsWith(y)); return near ? x.slice(near.length).trim() : x; }).filter(Boolean).join('. ').slice(0, 400); }

export function createFit({ h, press, ui, store, send, toast, go }) {
  const F = () => store.get().fit, set = (fn) => store.update((s) => { fn(s.fit); }), form = () => `<section class="card"><h2>Size of the letters</h2><div class="chips" role="group" aria-label="Size of the letters">${SIZES.map((l, i) => press('fit-size', i, l, F().size === i)).join('')}</div></section><section class="card"><h2>What helps you?</h2>${FLAGS.map(([, k, l, e]) => `<label class="check"><input type="checkbox" id="fit-${k}" data-act="fit" data-v="${k}" ${F()[k] ? 'checked' : ''}><span><b>${l}</b><br><span class="small">${e}</span></span></label>`).join('')}</section>`;
  const views = {
    fit() {
      const got = ui.gotFit;
      if (got) return ['Make it fit you', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Someone made this set-up for you</h1><section class="card"><p>Letters: <b>${SIZES[got.size]}</b></p>${FLAGS.filter(([, k]) => got[k]).map(([, , l]) => `<p>${l}</p>`).join('')}</section><button class="main" data-act="fit-take">Use this</button><button class="plain" data-act="fit-leave">No, keep mine</button>`, 'today'];
      return ['Make it fit you', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Make it fit you</h1><p>Start with what sounds like you, then change what you like. We don't ask why, and nobody sees it.</p><div class="chips" role="group" aria-label="Quick start">${QUICK.map(([k, l]) => `<button class="chip" data-act="fit-quick" data-v="${k}">${l}</button>`).join('')}</div>${form()}
        <section class="card"><h2>Set it up for someone else</h2><p>Send your set-up as a link. They open it, look at it and press one button.</p><button class="plain" data-act="fit-send">Send this set-up</button></section><button class="link" data-act="fit-reset">Back to how it was</button><a class="back" href="#saving">Light or dark, language and more</a><a class="back" href="#for-everyone">What works, and what doesn't yet</a>`, 'today'];
    },
    'for-everyone'() {
      const list = (l) => `<ul class="steps">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
      return ['For everyone', `<a class="back" href="#fit">Make it fit you</a><h1 tabindex="-1">What works, and what doesn't yet</h1><p>If you can't take part because of how we built something, that is our mistake, not yours.</p>
        <section class="card"><h2>If you don't see, or not well</h2>${list(['Every screen has a title, and a screen reader hears what changes', 'Photos in the community need a description', 'Letters up to 175%, and your own zoom works too', 'Recipes, step by step, can be read to you', 'Every timer says its name when it is done'])}</section>
        <section class="card"><h2>If you don\'t hear, or not well</h2>${list(['Nothing in Peasful needs sound', 'A timer fills the screen until you press OK, and vibrates on phones that can', 'Plans can be done in writing, without a phone call', 'Hosts can say if there is sign language, captions or a hearing loop', 'Films open on another website, and we can\'t promise captions there'])}</section>
        <section class="card"><h2>If moving is hard</h2>${list(['Everything works with a keyboard, a switch or one finger', 'Nothing asks you to swipe, drag, shake or be fast', 'Hosts can say if there are steps, a toilet you can use and places to sit'])}</section>
        <section class="card"><h2>If remembering or reading is hard</h2>${list(['One thing at a time while cooking, and your place is kept', 'Short sentences, and no time limits', 'Nothing gets lost when you miss a day', 'Checklists, so you don\'t have to remember'])}</section>
        <section class="card"><h2>What is not good enough yet</h2>${list(['No blind, deaf or older person has tested it yet. We checked with a computer program, and that finds only part of the problems', 'Nobody has tried it with VoiceOver, TalkBack or NVDA', 'There is no sign language version', 'There is no version in easy language yet', 'Some names of dishes and people are read in the wrong language'])}<p>Our goal is WCAG 2.2, level AA.</p></section>
        <a class="main" href="#help-ask-access">Tell us what is in your way</a><a class="plain" href="#help-ask-hands">I want to test it</a>`, 'today'];
    },
  };
  const acts = {
    'fit-size': (v) => set((f) => { f.size = Math.max(0, Math.min(3, Number(v))); }), fit: (v) => { if (FLAGS.some(([, k]) => k === v)) set((f) => { f[v] = !f[v]; }); },
    'fit-quick': (v) => { const q = QUICK.find(([k]) => k === v); if (q) { set((f) => { for (const [k, x] of Object.entries(q[2])) f[k] = k === 'size' ? Math.max(f.size, x) : x; }); toast('Changed. Look below to see what is on.'); } },
    'fit-send': () => send('This is Peasful, set up so it is easy to read and use. Open it and press "Use this":', `#${encodeFit(F())}`), 'fit-reset': () => { store.update((s) => { s.fit = cleanFit(null); }); toast('Back to normal.'); },
    'fit-take': () => { const f = ui.gotFit; ui.gotFit = null; store.update((s) => { s.fit = cleanFit(f); }); toast('Done. You can change it at any time.'); go('today'); }, 'fit-leave': () => { ui.gotFit = null; go('today'); },
  };
  // On the page itself, so the style sheet can do the rest.
  const wear = (root) => { const f = F(); for (let i = 1; i < SIZES.length; i++) root.classList.toggle(`size-${i}`, f.size === i); for (const [, k] of FLAGS) root.classList.toggle(k, f[k]); };
  return { views, acts, wear };
}
