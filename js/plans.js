// The Change screen: plans to do together, what research says about them, and what changed because of you.
import { PLANS } from './plans-data.js';
import { inLang } from './words.js';

const five = (l) => { const [en, nl, de, es, fr] = l.split('|'), row = [en, nl, de]; row.es = es; row.fr = fr; return row; };
export const LIST = PLANS.trim().split(/\n\n+/).map((b) => { const [top, name, why, proof, ...rest] = b.split('\n'), [id, where, how, sure, to, src] = top.split('|'); return { id, where, how, sure: Number(sure), to, src, name: five(name), why: five(why), proof: five(proof), steps: rest.filter((x) => !x.startsWith('=')).map(five), sign: five(rest.find((x) => x.startsWith('=')).split('|').map((x) => x.replace(/^=/, '')).join('|')) }; });
export const WHERE = [['plate', 'On the plate', 'People taste that it can be good.'], ['place', 'In places', 'The kind choice becomes the easy one, for everyone who comes there.'], ['rule', 'In rules', 'What is fair becomes normal, also for people who never think about it.'], ['farm', 'On farms', 'The people who grow our food can live from plants.'], ['story', 'In stories', 'Animals are seen as someone, not something.']];
export const HOW = [['h', 'From home'], ['w', 'In writing'], ['q', 'Without talking to strangers'], ['m', 'Ten minutes'], ['a', 'On my own'], ['t', 'With others']];
const SURE = ['', 'We don\'t know if it works', 'Some research', 'Tested in real life'];
export const cleanPlans = (v) => { const r = v && typeof v === 'object' && !Array.isArray(v) ? v : {}, out = { on: {}, log: [] }; for (const p of LIST) { const x = r.on?.[p.id]; if (Array.isArray(x)) out.on[p.id] = [...new Set(x.filter((i) => Number.isInteger(i) && i >= 0 && i < p.steps.length))].sort((a, b) => a - b); }
  const seen = new Set(); for (const x of Array.isArray(r.log) ? r.log : []) { if (!x || typeof x.text !== 'string' || !/^[a-f0-9]{16}$/.test(x.id) || !/^\d{4}-\d{2}-\d{2}$/.test(x.on) || seen.has(x.id)) continue; const text = x.text.replace(/\s+/g, ' ').trim().slice(0, 300); if (text) { seen.add(x.id); out.log.push({ id: x.id, on: x.on, plan: LIST.some((p) => p.id === x.plan) ? x.plan : '', text }); } } out.log = out.log.slice(-500); return out; };

export function createPlans({ h, press, ui, store, send, toast, go, lang, newId, locale, share, today }) {
  const say = (row) => inLang(row, lang()), P = () => store.get().plans, set = (fn) => store.update((s) => { fn(s.plans); }), date = (d) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
  const card = (p) => { const on = P().on[p.id]; return `<a class="door" href="#plan-${p.id}"><b translate="no">${h(say(p.name))}</b><span>${on ? `<b class="badge">${on.length} of ${p.steps.length}</b> ` : ''}${SURE[p.sure]}</span></a>`; };
  const logForm = (id) => `<form class="card" data-form="changed"><input type="hidden" name="plan" value="${id}"><div class="field"><label for="chtext">Did something change? Write it down</label><input id="chtext" name="text" required maxlength="300" autocomplete="off" translate="no"></div><button class="plain">Keep it</button><p class="small">Small counts: a dish on a menu, a neighbour who came back, an answer to a letter.</p></form>`;
  const views = {
    change() {
      const how = ui.planHow ?? [], list = LIST.filter((p) => how.every((k) => p.how.includes(k))), mine = LIST.filter((p) => P().on[p.id]), log = P().log;
      return ['Change', `<h1 tabindex="-1">What can we do together?</h1><p>One person can cook a good meal. Ten people can change a menu. A thousand can change a rule. We hope for a world where nobody uses animals, and nobody knows for sure how to get there. So here are plans, and what we know about each of them.</p>
        ${mine.length ? `<h2>My plans</h2><div class="list">${mine.map(card).join('')}</div>` : ''}${log.length ? `<a class="dark" href="#changed">What changed: ${log.length}</a>` : ''}
        <h2>What suits you?</h2><div class="chips" role="group" aria-label="What suits you?">${HOW.map(([k, l]) => press('plan-how', k, l, how.includes(k))).join('')}</div><p class="small" role="status">${list.length === 1 ? '1 plan' : `${list.length} plans`}</p>
        ${WHERE.map(([k, l, why]) => { const x = list.filter((p) => p.where === k); return x.length ? `<h2>${l}</h2><p class="small">${why}</p><div class="list">${x.map(card).join('')}</div>` : ''; }).join('') || '<p>No plan fits all of that. Choose fewer.</p>'}
        <a class="main" href="#our-way">How we think the world can change</a><a class="dark" href="#small-jobs">Small jobs you can do for Peasful</a><a class="back" href="#learned">What we learned from others</a><a class="dark" href="#letter-food">Write to someone who decides</a><a class="back" href="#lists-act">Small things that help</a><a class="back" href="#lists-talk">What to say when people ask</a><a class="back" href="#statement">See our statement</a>`, 'change'];
    },
    'one-plan'(id) {
      const p = LIST.find((x) => x.id === id); if (!p) return views.change(); const on = P().on[p.id], done = on?.length === p.steps.length;
      return [say(p.name), `<a class="back" href="#change">All plans</a><h1 tabindex="-1" translate="no">${h(say(p.name))}</h1><p translate="no">${h(say(p.why))}</p><p class="small">${HOW.filter(([k]) => p.how.includes(k)).map(([, l]) => `<span>${l}</span>`).join(', ')}</p>
        <section class="card"><h2>What do we know?</h2><p><b>${SURE[p.sure]}</b></p><p translate="no">${h(say(p.proof))}</p>${p.src ? `<p class="small"><a href="${h(p.src)}" target="_blank" rel="noreferrer">Read the source</a></p>` : ''}</section>
        <section class="card"><h2>The steps</h2>${p.steps.map((x, i) => (on ? `<label class="check"><input type="checkbox" id="ps-${p.id}-${i}" data-act="plan-step" data-v="${p.id} ${i}" ${on.includes(i) ? 'checked' : ''}><span translate="no">${h(say(x))}</span></label>` : `<p translate="no">${i + 1}. ${h(say(x))}</p>`)).join('')}<p><b>It worked when:</b> <span translate="no">${h(say(p.sign))}</span></p></section>
        ${done ? '<section class="good" role="status"><p><b>You did all of it.</b> Whatever came of it, thank you.</p></section>' : ''}${on ? '' : `<button class="main" data-act="plan-on" data-v="${p.id}">I'll do this</button>`}<a class="${on ? 'main' : 'plain'}" href="#${p.to}">${on ? 'Take the next step' : 'What you can use for it'}</a><button class="plain" data-act="plan-send" data-v="${p.id}">Ask someone to join</button>
        ${on ? `${logForm(p.id)}<button class="link" data-act="plan-off" data-v="${p.id}">Stop this plan</button>` : ''}<p class="small">You can stop at any time. Never do anything that puts you or someone else in danger, and keep to the law where you live.</p>`, 'change'];
    },
    changed() {
      const log = [...P().log].reverse();
      return ['What changed', `<a class="back" href="#change">Change</a><h1 tabindex="-1">What changed</h1><p>We often forget what we have done already. This is your own list.</p>${log.map((x) => `<article class="card"><p class="small" translate="no">${h(date(x.on))}${x.plan ? `, ${h(say(LIST.find((p) => p.id === x.plan).name))}` : ''}</p><p translate="no">${h(x.text)}</p><div class="chips"><button class="chip" data-act="changed-share" data-v="${x.id}">Write about it for everyone</button><button class="chip" data-act="changed-drop" data-v="${x.id}">Remove</button></div></article>`).join('') || '<p>Nothing yet. It will come.</p>'}${logForm('')}`, 'change'];
    },
    'our-way'() {
      return ['How the world can change', `<a class="back" href="#change">Change</a><h1 tabindex="-1">How we think the world can change</h1><p>Five things that push each other along. Good food makes people open, open people change places, places make rules possible, rules make it safe for farmers, and all of it changes the story.</p>${WHERE.map(([k, l, why]) => `<section class="card"><h2>${l}</h2><p>${why}</p>${LIST.filter((p) => p.where === k).map((p) => `<a class="back" href="#plan-${p.id}" translate="no">${h(say(p.name))}</a>`).join('')}</section>`).join('')}
        <section class="card"><h2>What we don't know</h2><p>A review of 41 trials says that lowering meat eating is still an unsolved problem. Many things that feel right were never tested. So we try small, write down what happens, and change our mind when we are wrong.</p><p class="small"><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12376840/" target="_blank" rel="noreferrer">Read the source</a></p></section>
        <section class="card"><h2>How we do it</h2><ul class="steps"><li>We never shame, threaten or trick anyone.</li><li>We don't break things, and we don't go where we may not be.</li><li>We talk with farmers and butchers, not only about them.</li><li>We say it when research doesn't agree with us.</li><li>We rest. Someone who is worn out can't change anything.</li></ul></section>
        <section class="card"><h2>Do you have a better plan?</h2><p>Bring it, and let others vote on it.</p><a class="plain" href="#ideas">Suggest a plan</a></section>`, 'change'];
    },
  };
  const acts = {
    'plan-how': (v) => { const l = ui.planHow ?? []; ui.planHow = l.includes(v) ? l.filter((x) => x !== v) : [...l, v]; }, 'plan-on': (v) => { set((s) => { s.on[v] ??= []; }); toast('It is in your plans. One step at a time.'); }, 'plan-off': (v) => { set((s) => { delete s.on[v]; }); toast('Stopped. That is fine.'); go('change'); },
    'plan-step': (v) => { const [id, n] = v.split(' '), i = Number(n); set((s) => { const l = s.on[id]; if (l) s.on[id] = l.includes(i) ? l.filter((x) => x !== i) : [...l, i].sort((a, b) => a - b); }); },
    'plan-send': (v) => { const p = LIST.find((x) => x.id === v); if (p) send(`${say(p.name)}\n${say(p.why)}`, `#plan-${p.id}`); }, 'changed-drop': (v) => { set((s) => { s.log = s.log.filter((x) => x.id !== v); }); }, 'changed-share': (v) => { const x = P().log.find((y) => y.id === v); if (x) share(x.text); },
  };
  const forms = { changed: (d) => { const text = String(d.get('text') ?? '').trim(); if (text) { set((s) => { s.log.push({ id: newId(), on: today(), plan: String(d.get('plan') ?? ''), text: text.slice(0, 300) }); }); toast('Written down. Well done.'); } } };
  return { views, acts, forms };
}
