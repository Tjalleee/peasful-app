// The food guide belongs to everyone. People add a tip, a better text, a combination or something new, and others say if it is right.
// What was taken in is kept on the phone, so the guide also works offline.
import { ALL, COMBOS, GROUPS, TOOLS, TOOL_GROUPS } from './food.js';
import { inLang } from './words.js';
import { RECIPES } from './content.js';

const SAVED = 'peasful.guide.v1', LANGS = ['en', 'nl', 'de', 'es', 'fr'];
const words = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''), isId = (v) => typeof v === 'string' && /^[a-f0-9]{16}$/.test(v);
export const KINDS = { tip: 'A tip', fix: 'A better text', pair: 'Tastes good together', new: 'Something new' };
export function cleanLine(r) {
  if (!r || !isId(r.id) || !Object.hasOwn(KINDS, r.kind) || !LANGS.includes(r.lang) || !/^(food|tool|recipe):[a-z0-9-]{1,60}$/.test(r.about ?? '')) return null;
  return { id: r.id, kind: r.kind, about: r.about, lang: r.lang, name: words(r.name, 40), body: words(r.body, 300), more: (Array.isArray(r.more) ? r.more : []).filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x)).slice(0, 3), by: r.by && isId(r.by.id) ? { id: r.by.id, name: words(r.by.name, 24) } : null, created: Number(r.created) || 0 };
}

export function createWiki({ net, storage, h, press, ui, render, toast, go, lang, locale, date, say, speak }) {
  let book = { at: 0, lines: {} }, asked = 0, open = null, wrong = '', busy = false;
  try { const b = JSON.parse(storage.getItem(SAVED)); if (b && Number.isInteger(b.at)) { book.at = b.at; for (const l of Object.values(b.lines ?? {})) { const c = cleanLine(l); if (c) book.lines[c.id] = c; } } } catch { /* start with an empty book */ }
  const all = () => Object.values(book.lines), pick = (row) => inLang(row, lang()), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1), tongue = (code) => { try { return cap(new Intl.DisplayNames([locale()], { type: 'language' }).of(code)); } catch { return code; } };
  // Something new gets its own page. In every language it has the name its maker gave it, until someone translates it.
  const items = (kind) => all().filter((l) => l.kind === 'new' && l.about === `${kind}:new`).map((l) => ({ id: `x-${l.id}`, group: l.more[0], name: [l.name, l.name, l.name], tip: [l.body, l.body, l.body], line: l }));
  const find = (about) => { const [kind, id] = about.split(':'); return kind === 'recipe' ? RECIPES.find((r) => r.id === id) : (kind === 'food' ? ALL : TOOLS).find((x) => x.id === id) ?? items(kind).find((x) => x.id === id); };
  const nameOf = (about) => { const x = find(about); return !x ? about.split(':')[1] : Array.isArray(x.name) ? pick(x.name) : x.name; }, foodName = (id) => nameOf(`food:${id}`);
  const where = (about) => { const [kind, id] = about.split(':'); return id === 'new' ? '#lines' : `#${kind}-${id}`; };
  const by = (l) => (l.by ? `<a href="#person-${l.by.id}" translate="no">${h(l.by.name)}</a>` : 'someone who left');

  async function sync() {
    if (!net.open() || busy || Date.now() - asked < 300000) return; busy = true; asked = Date.now();
    try { for (let i = 0; i < 20; i++) { const r = await net.call('GET', `/guide?after=${book.at}`); for (const l of r.lines) { const c = l.state === 'in' ? cleanLine(l) : null; if (c) book.lines[c.id] = c; else delete book.lines[l.id]; } book.at = r.at; if (!r.more) break; } try { storage.setItem(SAVED, JSON.stringify(book)); } catch { /* full: we ask again next time */ } render(); } catch { asked = 0; } finally { busy = false; }
  }
  async function loadOpen() { try { open = (await net.call('GET', `/guide/open?lang=${lang()}`)).lines; wrong = ''; } catch (e) { open = []; wrong = say(e); } render(); }

  const line = (l) => `<div class="stack"><p translate="no" lang="${l.lang}" dir="auto">${h(l.kind === 'pair' ? cap([l.about.split(':')[1], ...l.more].map(foodName).join(', ')) : l.body)}</p><p class="small">${by(l)}${l.lang === lang() || l.kind === 'pair' ? '' : `, <span translate="no">${h(tongue(l.lang))}</span>`} <button class="link" data-act="line-report" data-v="${l.id}">Report</button></p></div>`;
  const add = (kind, about, label) => `<button class="link" data-act="line-new" data-v="${kind}|${about}">${label}</button>`;
  const api = {
    sync, items,
    // The newest accepted text in this language, or the one we started with.
    tip: (about, first) => all().filter((l) => l.kind === 'fix' && l.about === about && l.lang === lang()).sort((a, b) => b.created - a.created)[0]?.body ?? first,
    pairs: (id) => all().filter((l) => l.kind === 'pair' && [l.about.split(':')[1], ...l.more].includes(id)).map((l) => [l.about.split(':')[1], ...l.more].filter((x) => x !== id)),
    link: (id) => `<a href="#food-${id}" translate="no">${h(foodName(id))}</a>`,
    extra(about) {
      const tips = all().filter((l) => l.kind === 'tip' && l.about === about), mine = tips.filter((l) => l.lang === lang()), rest = tips.filter((l) => l.lang !== lang()), kind = about.split(':')[0];
      return `<section class="card"><h2>Tips from everyone</h2>${mine.map(line).join('') || '<p>No tips yet. Do you know one?</p>'}${rest.length ? `<details><summary>In other languages</summary>${rest.map(line).join('')}</details>` : ''}${add('tip', about, 'Add a tip')}${kind === 'recipe' ? '' : add('fix', about, 'Something is wrong here')}${kind === 'food' ? add('pair', about, 'Add what it tastes good with') : ''}</section>`;
    },
  };
  const RULES = '<section class="card"><h2>How it works</h2><ol class="steps"><li>Someone adds or corrects a line.</li><li>Others say if it is right. Three more yes than no, and it goes in, with the name of the writer.</li><li>Lines about allergies, health or safety also need a yes from the team.</li><li>Every text can be improved again later.</li></ol><p class="small">This is about what is right. What we build next has its own votes.</p></section>';
  const row = (l) => {
    const t = l.mine || !net.on(), what = l.kind === 'pair' ? cap([l.about.split(':')[1], ...l.more].map(foodName).join(', ')) : l.body, old = l.kind === 'fix' && find(l.about);
    return `<article class="card"><p class="small">${KINDS[l.kind]}, ${by(l)}, ${date(l.created)}</p><h2 class="title">${l.about.endsWith(':new') ? `<span translate="no">${h(l.name)}</span>` : `<a href="${where(l.about)}" translate="no">${h(cap(nameOf(l.about)))}</a>`}</h2>${old ? `<p class="small">Now it says:</p><p translate="no"><s>${h(api.tip(l.about, pick(old.tip)))}</s></p>` : ''}<p translate="no" lang="${l.lang}" dir="auto">${h(what)}</p>
      ${l.careful ? '<p class="small"><b>Someone from the team looks at this one too.</b></p>' : ''}<div class="chips">${l.mine ? `<button class="chip" data-act="line-back" data-v="${l.id}">Take it back</button>` : `${press('line-yes', l.id, `This is right, ${l.yes}`, l.my === true)}${press('line-no', l.id, `This isn't right, ${l.no}`, l.my === false)}<button class="chip" data-act="line-skip" data-v="${l.id}">I don't know</button>`}</div>${t && !l.mine ? '<p class="small">You need an account to help decide.</p>' : ''}${net.me()?.team ? `<div class="chips"><button class="chip" data-act="line-team" data-v="${l.id}:in">Team: take it in</button><button class="chip" data-act="line-team" data-v="${l.id}:no">Team: leave it out</button></div>` : ''}</article>`;
  };
  const views = {
    lines() {
      const top = '<a class="back" href="#food-guide">The food guide</a><h1 tabindex="-1">Is this right?</h1>';
      if (!net.open()) return ['Is this right?', `${top}<p>Soon everyone can add to the food guide and check what others wrote. It opens together with the community.</p>${RULES}`, 'cook'];
      if (!open) { loadOpen(); return ['Is this right?', `${top}<p role="status">Getting it…</p>`, 'cook']; }
      const list = open.filter((l) => !(ui.skipLines ?? []).includes(l.id));
      return ['Is this right?', `${top}<p>Say yes only if you know it from your own kitchen or a good source.</p>${wrong ? `<p class="alert" role="alert">${h(wrong)}</p>` : ''}<div class="stack wide">${list.map(row).join('') || '<section class="good"><p><b>All checked.</b> Do you know something that is missing?</p></section>'}</div><button class="main" data-act="line-new" data-v="new|food:new">Add something new</button>${RULES}`, 'cook'];
    },
    'add-line'() {
      const top = '<a class="back" href="#food-guide">The food guide</a>'; if (!net.open()) return views.lines();
      const { kind, about } = ui.line ?? { kind: 'new', about: 'food:new' }, d = ui.lineDraft ?? {}, tool = about === 'tool:new', groups = tool ? TOOL_GROUPS : GROUPS, title = { tip: 'Add a tip', fix: 'Make this text better', pair: 'What does it taste good with?', new: 'Add something new' }[kind], x = find(about);
      return [title, `${top}<h1 tabindex="-1">${title}</h1>${x ? `<p class="title" translate="no">${h(cap(nameOf(about)))}</p>` : ''}${kind === 'new' ? `<div class="chips" role="group" aria-label="Kind">${press('line-new', 'new|food:new', 'An ingredient', !tool)}${press('line-new', 'new|tool:new', 'Something for the kitchen', tool)}</div>` : ''}
        <form class="card" data-form="line">${kind === 'new' ? `<div class="field"><label for="lname">What is it called?</label><input id="lname" name="name" required maxlength="40" value="${h(d.name)}"></div><div class="field"><label for="lgroup">Where does it belong?</label><select id="lgroup" name="group" translate="no">${groups.map((g) => `<option value="${g.id}" ${d.group === g.id ? 'selected' : ''}>${h(pick(g.name))}</option>`).join('')}</select></div>` : ''}
        ${kind === 'pair' ? `<div class="field"><label for="lone">Tastes good with</label><input id="lone" name="one" list="lfoods" required maxlength="60" autocomplete="off" value="${h(d.one)}"></div><div class="field"><label for="ltwo">And with (optional)</label><input id="ltwo" name="two" list="lfoods" maxlength="60" autocomplete="off" value="${h(d.two)}"></div><datalist id="lfoods" translate="no">${[...ALL, ...items('food')].filter((f) => `food:${f.id}` !== about).map((f) => `<option value="${h(pick(f.name))}"></option>`).join('')}</datalist>` : `<div class="field"><label for="lbody">${kind === 'fix' ? 'How should it read?' : kind === 'new' ? 'One good tip about it' : 'Your tip'}</label><textarea id="lbody" name="body" rows="4" required minlength="8" maxlength="300">${h(d.body ?? (kind === 'fix' && x ? api.tip(about, pick(x.tip)) : ''))}</textarea><p class="small">In <span translate="no">${h(tongue(lang()))}</span>. Short and in your own words. Don't copy from books or websites.</p></div>`}
        <label class="check"><input type="checkbox" name="careful">This is about an allergy, health or safety</label><label class="check"><input type="checkbox" name="share" required>Everyone may use this under CC BY-SA 4.0, with my name</label><button class="main">Send it in</button></form>`, 'cook'];
    },
  };
  const change = (l) => { if (open) open = l.state === 'open' ? open.map((x) => (x.id === l.id ? l : x)) : open.filter((x) => x.id !== l.id); if (l.state === 'in') { const c = cleanLine(l); if (c) book.lines[c.id] = c; } asked = 0; sync(); };
  const safely = (fn) => async (v) => { try { return await fn(v); } catch (e) { toast(say(e)); } };
  const vote = (id, ok) => { const l = open.find((x) => x.id === id); return net.call('POST', `/guide/${id}`, { ok: l.my === ok ? null : ok }).then((r) => { change(r); toast(r.state === 'in' ? 'It is in the food guide now.' : 'Thank you. That helps.'); }); };
  const acts = {
    'line-new': (v) => { const [kind, about] = v.split('|'); if (!net.open()) { go('lines'); return; } if (!speak()) return; const f = document.querySelector('[data-form=line]'); ui.lineDraft = f && ui.line?.kind === kind ? Object.fromEntries(new FormData(f)) : {}; ui.line = { kind, about }; go('add-line'); },
    'line-yes': safely((v) => (speak() ? vote(v, true) : undefined)), 'line-no': safely((v) => (speak() ? vote(v, false) : undefined)),
    'line-skip': (v) => { ui.skipLines = [...(ui.skipLines ?? []), v]; },
    'line-back': safely(async (v) => { await net.call('DELETE', `/guide/${v}`); open = open.filter((x) => x.id !== v); toast('Removed.'); }),
    'line-team': safely(async (v) => { const [id, to] = v.split(':'); change(await net.call('POST', `/team/guide/${id}`, { to })); ui.club.team = null; toast('Saved.'); }),
    'line-report': safely(async (v) => { if (!speak()) return; await net.call('POST', `/report/${v}`, { reason: 'other' }); toast('Thank you for telling us. Someone will look.'); }),
  };
  const foodId = (name) => { const n = words(name, 60).toLowerCase(); return n && [...ALL, ...items('food')].find((f) => f.name.some((x) => x.toLowerCase() === n))?.id; };
  const forms = {
    line: safely(async (d) => {
      const { kind, about } = ui.line ?? { kind: 'new', about: 'food:new' }, f = Object.fromEntries(d); ui.lineDraft = f; let more = [];
      if (kind === 'new') more = [f.group]; if (kind === 'pair') { more = [f.one, f.two].filter((x) => x?.trim()).map(foodId); if (more.includes(undefined)) throw new Error('line-food'); }
      await net.call('POST', '/guide', { kind, about, lang: lang(), name: f.name, body: f.body, more, careful: f.careful === 'on', share: f.share === 'on' });
      ui.lineDraft = {}; ui.line = null; open = null; toast('Thank you. Others can now say if it is right.'); go('lines');
    }),
  };
  return { ...api, views, acts, forms, reset: () => { open = null; } };
}
export const builtIn = { food: new Set(ALL.map((f) => f.id)), tool: new Set(TOOLS.map((f) => f.id)), recipe: new Set(RECIPES.map((r) => r.id)), names: { food: new Set(ALL.flatMap((f) => f.name.map((n) => n.toLowerCase()))), tool: new Set(TOOLS.flatMap((f) => f.name.map((n) => n.toLowerCase()))) }, groups: { food: new Set(GROUPS.map((g) => g.id)), tool: new Set(TOOL_GROUPS.map((g) => g.id)) }, pairs: new Set(COMBOS.map((c) => c.map((f) => f.id).sort().join())) };
