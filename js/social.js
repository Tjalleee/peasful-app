// Private messages, help from the app and from people, who sees what, and the open numbers.
import { lockLetter, openLetter } from './circle.js';
import { APPQ, NOT_YET, STATEMENT } from './social-data.js';
import { LEVELS, SCREENS, TABLE, label } from './who.js';
import { findAnswers } from './guide.js';
import { GOALS } from './goals.js';
import { inLang } from './words.js';
import { LEDGER, MAKER, SOURCE_URL, SUPPORT_EMAIL } from './config.js';
import { say as trouble } from './community.js';

export const TOPICS = { question: 'A question', broken: 'Something doesn\'t work', account: 'My account', safety: 'I don\'t feel safe', appeal: 'I don\'t agree with a decision', privacy: 'My data', money: 'Money or gifts', access: 'Something is in my way', hands: 'I want to help', other: 'Something else' };
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu) ?? [];
// The help bot. No AI: it looks for answers that people wrote, and says so when it has none.
export function ask(q, lang) {
  const words = [...new Set(norm(q))].filter((w) => w.length > 2); if (!words.length) return [];
  const near = (list, w) => (list.includes(w) ? 2 : w.length > 3 && list.some((x) => x.length > 3 && (x.startsWith(w) || w.startsWith(x))) ? 1 : 0);
  const app = APPQ.map((x) => { const title = norm(`${x.q[0]} ${inLang(x.q, lang)}`), keys = norm(x.words); return { id: x.id, app: true, q: inLang(x.q, lang), a: x.a.map((r) => inLang(r, lang)), to: x.to, n: words.reduce((n, w) => n + 2 * near(keys, w) + near(title, w), 0) }; }).filter((x) => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 3);
  return [...app, ...findAnswers(q, 3).map((g) => ({ id: g.id, app: false, q: g.q }))].slice(0, 4);
}
export const cleanMute = (v) => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[\n,]/)).filter((x) => typeof x === 'string').map((x) => x.replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40)).filter((x) => x.length > 1))].slice(0, 50);
// Whole words only, so that "ham" doesn't hide a hamlet.
export const muted = (p, words) => { const t = ` ${norm(`${p.title ?? ''} ${p.body ?? ''} ${(p.tags ?? []).join(' ')}`).join(' ')} `; return words.some((w) => { const x = norm(w).join(' '); return x && t.includes(` ${x} `); }); };

export function createSocial({ net, store, h, press, tr, ui, render, toast, go, lang, locale, copy, version, club, date }) {
  const S = ui.social = { mail: null, open: new Map(), error: '', days: 7, draft: '', busy: false, log: [], asked: null, team: null, open2: null, topic: 'question', ref: '', body: '' };
  const say = (row) => inLang(row, lang()), t = (x) => tr(x, false), wait = '<p role="status">Getting it…</p>', problem = (act) => `<section class="card" role="alert"><p>${h(trouble({ message: S.error }))}</p><button class="plain" data-act="${act}">Try again</button></section>`;
  const para = (v) => `<div class="words" translate="no" dir="auto">${String(v).split('\n').map((x) => `<p>${h(x)}</p>`).join('')}</div>`, time = (at) => new Intl.DateTimeFormat(locale(), { weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(at)), day = (at) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(new Date(at));
  const friends = () => net.friends().filter((f) => f.state === 'friend'), known = (id) => store.get().friends.find((x) => x.id === id), hex = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
  const closed = (title, back) => [title, `${back}<h1 tabindex="-1">${title}</h1><section class="card"><p><b>This opens soon.</b></p><p>First we need a safe place to run it, and people who look after it.</p></section>`, 'together'];

  // Fetches what is there and opens it on this phone. What we can't open is shown as such, never hidden.
  async function load(full = false) {
    if (!net.on() || S.busy) return; S.busy = true; S.at = Date.now();
    try {
      const { mail } = await net.call('GET', '/mail'), me = net.me()?.id ?? (await net.load())?.id, pair = store.get().pair, before = S.mail?.map((x) => x.id + (x.text ?? '')).join() ?? '';
      for (const m of mail) if (!S.open.has(m.id)) { const mine = m.a === me, f = known(mine ? m.b : m.a); if (!f || !pair) continue; try { S.open.set(m.id, String((await openLetter(pair, f.pub, { from: m.a, to: m.b, id: m.id, days: m.days }, m.sealed, mine)).t ?? '').slice(0, 4000)); } catch { S.open.set(m.id, null); } }
      S.mail = mail.map((m) => ({ id: m.id, n: m.n, mine: m.a === me, who: m.a === me ? m.b : m.a, text: S.open.get(m.id), created: m.created, ends: m.ends })); S.error = '';
      if (full || S.mail.map((x) => x.id + (x.text ?? '')).join() !== before) render();
    } catch (e) { S.error = e?.message ?? 'broken'; if (full) render(); } finally { S.busy = false; }
  }
  const unread = (id) => (S.mail ?? []).filter((m) => m.who === id && !m.mine && m.n > (store.get().read[id] ?? 0)).length, allUnread = () => friends().reduce((n, f) => n + unread(f.id), 0);
  const read = (id) => { const last = (S.mail ?? []).filter((m) => m.who === id).at(-1)?.n ?? 0; if (last > (store.get().read[id] ?? 0)) store.update((s) => { s.read[id] = last; }, true); };
  let shownAt = '';

  const back = '<a class="back" href="#together">Together</a>', people = '<a class="back" href="#letters">Messages</a>';
  const views = {
    letters(id) {
      if (!net.open()) return closed('Messages', back); if (!net.on() || !net.me()?.name) { const v = club.views[net.on() ? 'join' : 'account'](); return v; }
      if (!S.error && Date.now() - (S.at ?? 0) > 4000) load(!S.mail);
      const f = id && friends().find((x) => x.id === id);
      if (!f) return ['Messages', `${back}<h1 tabindex="-1">Messages</h1><p>For you and your friends. Nobody else can write to you.</p>${S.error ? problem('mail-again') : S.mail ? `<div class="list">${friends().map((x) => ({ x, last: S.mail.filter((m) => m.who === x.id).at(-1) })).sort((a, b) => (b.last?.created ?? 0) - (a.last?.created ?? 0)).map(({ x, last }) => `<a class="door" href="#letters-${x.id}"><b translate="no">${h(x.name)}</b><span>${unread(x.id) ? `<b class="badge">${unread(x.id)} new</b> ` : ''}${last ? `<span translate="no">${h(last.mine ? `${t('You')}: ` : '')}${h((last.text ?? '…').slice(0, 60))}</span>` : 'Write the first message'}</span></a>`).join('') || '<p>You have no friends here yet. <a href="#my-people">Find a friend</a></p>'}</div>` : wait}<a class="back" href="#my-people">Friends</a>`, 'together'];
      const mine = known(f.id), list = (S.mail ?? []).filter((m) => m.who === f.id); if (S.mail && shownAt !== `${f.id}${list.length}`) { shownAt = `${f.id}${list.length}`; read(f.id); }
      return [f.name, `${people}<h1 tabindex="-1" translate="no">${h(f.name)}</h1>${f.changed ? '<section class="alert"><p><b>Their key has changed.</b> That can happen, but it can also be someone in between. You can\'t send anything until you remove them and become friends again.</p></section>' : mine?.sure ? '<p class="small">You checked that it is really them.</p>' : '<p class="small">Want to be sure that it is really them? <a href="#my-people">Compare your numbers</a></p>'}
        ${S.error ? problem('mail-again') : ''}${S.mail ? `<div class="talk" role="log" aria-label="Messages">${list.map((m) => `<article class="note ${m.mine ? 'mine' : ''}">${m.text === null || m.text === undefined ? '<p><i>This phone can\'t open this message. It was locked for another key.</i></p>' : para(m.text)}<p class="small"><span translate="no">${h(time(m.created))}</span>, <span>gone on ${h(day(m.ends))}</span></p>${m.mine ? `<button class="link" data-act="mail-back" data-v="${m.id}">Take it back</button>` : m.text ? `<button class="link" data-act="mail-report" data-v="${m.id}">Report</button>` : ''}</article>`).join('') || '<p>Nothing here yet. Say hello, or ask what they are eating tonight.</p>'}</div>` : S.error ? '' : wait}
        ${f.changed ? '' : `<form class="card" data-form="mail"><input type="hidden" name="to" value="${f.id}"><div class="field"><label for="ltext">Your message</label><textarea id="ltext" name="text" rows="3" required maxlength="2000" data-in="letterDraft" translate="no">${h(S.draft)}</textarea></div><div class="chips" role="group" aria-label="How long does it stay?">${[[1, '1 day'], [7, '7 days'], [30, '30 days']].map(([n, l]) => press('mail-days', n, l, S.days === n)).join('')}</div><button class="main">Send it, locked</button><p class="small">After that time it is gone, for both of you. Your friend can still copy it or take a picture of the screen.</p></form>`}
        <details class="card"><summary>What you should know about these messages</summary><ul class="steps"><li>They are locked on your phone and opened on your friend's phone. We can't read them.</li><li>We do see who writes to whom, and when.</li><li>We don't show whether someone has read it, and not when someone was here.</li><li>If someone gets hold of your phone or your key, they can read the messages that still exist.</li><li>No outside expert has checked our locks yet. For something that could put you in danger, use Signal.</li></ul></details>`, 'together'];
    },
    help() {
      const log = S.log;
      return ['Help', `<a class="back" href="#today">Today</a><h1 tabindex="-1">How can we help?</h1><form class="card" data-form="help-bot"><div class="field"><label for="hq">Ask the help bot</label><input id="hq" name="q" required maxlength="200" autocomplete="off" translate="no"></div><button class="main">Ask</button><p class="small">This is a program, not a person, and not AI. It looks for answers that are already written. Your question stays on this phone.</p></form>
        <div class="talk" role="log" aria-label="Answers">${log.map((x) => `<article class="note mine">${para(x.q)}</article>${x.a.length ? x.a.map((a, i) => `<article class="note"><h2 ${a.app ? 'translate="no"' : ''}>${h(a.q)}</h2>${a.app ? (i ? '' : `${para(a.a.join('\n'))}`) : ''}<a class="back" href="#${a.app ? (i ? `help-${a.id}` : a.to) : `guide-${a.id}`}">${a.app && !i ? 'Go there' : 'Read the answer'}</a></article>`).join('') : '<article class="note"><p>I have no answer to that. A person may know.</p></article>'}`).join('')}</div>
        <a class="main" href="#help-ask">Ask a person</a>
        <h2>Questions people often have</h2><div class="list">${APPQ.map((x) => `<details class="card" id="faq-${x.id}" ${ui.faq === x.id ? 'open' : ''}><summary translate="no">${h(say(x.q))}</summary>${x.a.map((a) => `<p translate="no">${h(say(a))}</p>`).join('')}<a class="back" href="#${x.to}">Go there</a></details>`).join('')}</div>
        <a class="dark" href="#guide">Questions about food and cooking</a><a class="back" href="#who-sees">Who can see what?</a><a class="back" href="#rules">House rules</a>`, 'today'];
    },
    'help-ask'(arg = '') {
      const [topic, ref] = arg.split('-'), top = '<a class="back" href="#help">Help</a><h1 tabindex="-1">Ask a person</h1>'; if (TOPICS[topic] && S.from !== arg) { S.from = arg; S.topic = topic; S.ref = ref ?? ''; }
      if (net.on() && !S.asked && !S.error) net.call('GET', '/help').then((r) => { S.asked = r.asked; render(); }).catch((e) => { S.error = e.message; render(); });
      const danger = '<section class="alert"><p><b>In danger now?</b> Call the emergency number where you are. We are not here day and night.</p></section>';
      const pick = `<div class="field"><label for="htopic">What is it about?</label><select id="htopic" name="topic" data-in="helpTopic">${Object.entries(TOPICS).map(([k, l]) => `<option value="${k}" ${S.topic === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="hbody">Tell us in your own words</label><textarea id="hbody" name="body" rows="5" required maxlength="3000" data-in="helpBody" translate="no">${h(S.body)}</textarea></div>${S.topic === 'broken' ? `<label class="check"><input type="checkbox" name="tech" checked><span>Add this, so we can find it: <span translate="no">${h(tech())}</span></span></label>` : ''}`;
      if (!net.on()) return ['Ask a person', `${top}${danger}${net.open() ? '<section class="card"><p>With an account, only you and the team can read your question, and the answer comes back here.</p><a class="plain" href="#account">My account</a></section>' : ''}${SUPPORT_EMAIL ? `<form class="card" data-form="help-mail"><h2>By email</h2><p>To <span translate="no">${h(SUPPORT_EMAIL)}</span>. The team reads it, and we see your email address.</p>${pick}<button class="main">Open my email</button></form>` : '<section class="card"><h2>By email</h2><p><b>Not open yet.</b> The address comes here as soon as someone reads it every day. We won\'t show an address that nobody answers.</p></section>'}
        <section class="card"><h2>In the open</h2><p><b>This is public.</b> On our project page everyone can read your question and the answers. Leave out anything private. You need an account there.</p><a class="plain" href="${h(SOURCE_URL)}/issues" target="_blank" rel="noreferrer">Open the project page</a></section>`, 'today'];
      return ['Ask a person', `${top}${danger}<form class="card" data-form="help-ask">${pick}${S.ref && S.topic === 'appeal' ? '<p class="small">Your post goes along, so we know what it is about.</p>' : ''}<button class="main">Send it to the team</button><p class="small">Volunteers answer. It can take a few days.</p></form>
        ${S.error ? problem('help-again') : S.asked ? `${S.asked.length ? '<h2>What you asked</h2>' : ''}${S.asked.map((x) => ticket(x, true)).join('')}` : wait}`, 'today'];
    },
    'team-help'() {
      if (!net.me()?.team) return views.help(); if (!S.team && !S.error) net.call('GET', '/team/help').then((r) => { S.team = r.asked; render(); }).catch((e) => { S.error = e.message; render(); });
      return ['Questions to the team', `<a class="back" href="#team">Team: reports</a><h1 tabindex="-1">Questions to the team</h1><p>Never ask for someone's key or code. If you hid the post yourself, let another person look at the appeal.</p>${S.error ? problem('help-again') : S.team ? S.team.map((x) => ticket(x, false)).join('') || '<p>All clear. Nothing to look at.</p>' : wait}`, 'together'];
    },
    'who-sees'() {
      const g = [[0, 'Private'], [1, 'Private, but not locked'], [2, 'Public']];
      return ['Who can see what?', `<a class="back" href="#privacy">Privacy, in plain words</a><h1 tabindex="-1">Who can see what?</h1><p>On every screen where you do something, the same label says who can see it. This is the whole list.</p>${g.map(([n, l]) => `<h2>${l}</h2>${TABLE.filter(([, k]) => LEVELS[k][2] === n).map(([what, k]) => `<section class="card"><p><b>${what}</b></p><p>${LEVELS[k][0]}</p><p class="small">${LEVELS[k][1]}</p></section>`).join('')}`).join('')}`, 'today'];
    },
    'privacy-statement'() {
      return ['Privacy statement', `<a class="back" href="#privacy">Privacy, in plain words</a><h1 tabindex="-1">Privacy statement</h1><section class="good"><p><b>This is a draft.</b> A lawyer has to read it before accounts open. Until then nobody can make an account, and we hold nothing about you.</p></section>${STATEMENT.map((x) => `<section class="card"><h2 translate="no">${h(say(x.q))}</h2>${x.a.map((a) => `<p translate="no">${h(say(a))}</p>`).join('')}</section>`).join('')}<p class="small">Draft of 31 December 2026</p><a class="plain" href="#help-ask-privacy">Ask something about my data</a>`, 'today'];
    },
    'open-book'() {
      if (net.open() && !S.open2 && !S.error) net.call('GET', '/open').then((r) => { S.open2 = r; render(); }).catch((e) => { S.error = e.message; render(); });
      const o = S.open2, money = (n) => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR' }).format(n), into = LEDGER.filter((x) => x.eur > 0).reduce((n, x) => n + x.eur, 0), out = LEDGER.filter((x) => x.eur < 0).reduce((n, x) => n - x.eur, 0);
      return ['The open book', `<a class="back" href="#support">Support Peasful</a><h1 tabindex="-1">The open book</h1><p>How Peasful is run, also where it isn't good enough yet.</p>
        <section class="card"><h2>Who decides</h2><p><b translate="no">${h(MAKER)}</b> <span>decides now, and asks everyone for their votes. From a hundred active people on, every result is published, with the reason when the decision is different. In the end a foundation takes over.</span></p><a class="back" href="#decide">Help decide what we build next</a></section>
        <section class="card"><h2>Money</h2><dl><dt>Came in</dt><dd><b translate="no">${money(into)}</b></dd><dt>Went out</dt><dd><b translate="no">${money(out)}</b></dd></dl>${LEDGER.length ? LEDGER.map((x) => `<p class="small" translate="no">${h(x.on)}: ${money(x.eur)}, ${h(x.what)}</p>`).join('') : '<p>Nobody has given anything yet, because giving isn\'t open. The founder pays the costs, such as the web address.</p>'}<p>Gifts go to <b translate="no">${h(MAKER)}</b><span> until the foundation exists. The button always says who receives it.</span></p><a class="back" href="#support">What gifts pay for</a></section>
        <section class="card"><h2>Keeping it kind</h2>${o ? `<dl><dt>People with an account</dt><dd><b>${o.people}</b></dd><dt>People in the team</dt><dd><b>${o.team}</b></dd><dt>Public posts</dt><dd><b>${o.posts}</b></dd><dt>Reports in the last 30 days</dt><dd><b>${o.reports}</b></dd><dt>Hidden by the team</dt><dd><b>${o.hiddenByTeam}</b></dd><dt>People who can't write any more</dt><dd><b>${o.stopped}</b></dd><dt>Appeals in the last 30 days</dt><dd><b>${o.appeals}</b></dd><dt>Questions waiting for an answer</dt><dd><b>${o.open}</b></dd></dl><p class="small">Totals only. Never who.</p>` : net.open() ? (S.error ? problem('help-again') : wait) : '<p>The community isn\'t open yet, so there is nothing to count.</p>'}</section>
        <section class="card"><h2>When a government asks for data</h2><p><b>0 requests so far.</b> We give nothing unless the law forces us, we tell the person if we may, and we count it here. Of locked things we can only give the lock, not what is inside.</p></section>
        <section class="card"><h2>What is not finished</h2><ul class="steps">${NOT_YET.map((x) => `<li translate="no">${h(say(x))}</li>`).join('')}</ul></section>
        <a class="back" href="#sources">Where this comes from</a><a class="back" href="#friends">Who stands behind us</a><a class="back" href="${h(SOURCE_URL)}" target="_blank" rel="noreferrer">See the code and the plans</a>`, 'today'];
    },
    mute() {
      const words = store.get().mute;
      return ['Words I don\'t want to see', `<a class="back" href="#community">Community</a><h1 tabindex="-1">Words I don't want to see</h1><p>Posts with these words stay out of your list. Nobody knows, and nothing is removed for others.</p><form class="card" data-form="mute"><div class="field"><label for="mwords">One word or phrase per line</label><textarea id="mwords" name="words" rows="6" maxlength="2000" translate="no">${h(words.join('\n'))}</textarea></div><button class="main">Save</button></form>`, 'together'];
    },
  };
  const tech = () => `Peasful ${version()}, ${navigator.userAgent.replace(/\s*\(KHTML[^)]*\)/, '').slice(0, 160)}, ${lang()}, ${innerWidth}×${innerHeight}`;
  const ticket = (x, mine) => `<article class="card"><p class="small"><span>${TOPICS[x.topic]}</span>, <span translate="no">${h(date(x.changed))}</span>${x.by ? `, <span translate="no">${h(x.by.name || x.by.id)}</span>` : ''}</p>${x.ref ? `<a class="back" href="#post-${x.ref}">Look at it</a>` : ''}${x.lines.map((l) => `<div class="note ${l.team !== mine ? 'mine' : ''}"><p class="small"><b>${l.team ? 'The team' : mine ? 'You' : 'They'}</b></p>${para(l.body)}</div>`).join('')}${x.done ? '<p class="small">Closed. It is deleted after 180 days.</p>' : mine && x.turn === 'team' ? '<p class="small">Waiting for the team</p>' : ''}<form class="stack wide" data-form="help-more"><input type="hidden" name="id" value="${x.id}"><div class="field"><label for="m-${x.id}">${mine ? 'Add something' : 'Answer'}</label><textarea id="m-${x.id}" name="body" rows="3" required maxlength="3000" translate="no"></textarea></div><button class="plain">Send</button></form><div class="chips">${x.done ? '' : `<button class="chip" data-act="help-done" data-v="${x.id}">${mine ? 'That solved it' : 'Close it'}</button>`}${mine ? `<button class="chip" data-act="help-drop" data-v="${x.id}">Delete it</button>` : ''}</div></article>`;

  const again = () => { S.error = ''; S.asked = null; S.team = null; S.open2 = null; };
  const acts = {
    'mail-again': () => { S.error = ''; S.mail = null; }, 'mail-days': (v) => { S.days = Number(v); },
    'mail-back': async (v) => { try { await net.call('DELETE', `/mail/${v}`); S.mail = S.mail.filter((x) => x.id !== v); toast('Taken back. If they saw it already, they may remember it.'); } catch (e) { toast(trouble(e)); } },
    'mail-report': (v) => { const m = S.mail.find((x) => x.id === v); if (!m) return; S.topic = 'safety'; S.ref = ''; S.from = 'safety'; S.body = `${t('I got this message from')} ${friends().find((f) => f.id === m.who)?.name ?? ''} (${m.who}):\n"${m.text}"\n\n`; toast('Nothing is sent yet. Read it, add what you want, and send it if you are sure.'); go('help-ask-safety'); },
    'help-again': again,
    'help-done': async (v) => { try { await net.call('POST', `/help/${v}/done`); again(); } catch (e) { toast(trouble(e)); } }, 'help-drop': async (v) => { try { await net.call('DELETE', `/help/${v}`); again(); toast('Deleted.'); } catch (e) { toast(trouble(e)); } },
  };
  const forms = {
    mail: async (d) => { const to = String(d.get('to')), text = String(d.get('text') ?? '').trim(), f = known(to), me = net.me()?.id, id = hex(), days = S.days; if (!text) return; if (!f || net.friends().find((x) => x.id === to)?.changed) { toast('You can\'t send this now. Look at Friends first.'); return; }
      try { const at = { from: me, to, id, days }; await net.call('POST', `/mail/${to}`, { id, days, sealed: await lockLetter(store.get().pair, f.pub, at, { t: text }) }); S.draft = ''; S.open.set(id, text); await load(true); } catch (e) { toast(trouble(e)); } },
    'help-bot': (d) => { const q = String(d.get('q') ?? '').trim(); if (q) S.log = [...S.log, { q, a: ask(q, lang()) }].slice(-6); },
    'help-ask': async (d) => { const body = [String(d.get('body') ?? '').trim(), d.get('tech') ? tech() : ''].filter(Boolean).join('\n\n'); try { await net.call('POST', '/help', { topic: d.get('topic'), body, ref: S.topic === 'appeal' ? S.ref : '' }); S.body = ''; S.ref = ''; again(); toast('Sent. The answer comes here, and under What\'s new.'); } catch (e) { toast(trouble(e)); } },
    'help-more': async (d) => { try { await net.call('POST', `/help/${d.get('id')}`, { body: String(d.get('body') ?? '') }); again(); toast('Sent.'); } catch (e) { toast(trouble(e)); } },
    'help-mail': (d) => { const body = [String(d.get('body') ?? '').trim(), d.get('tech') ? tech() : ''].filter(Boolean).join('\n\n'); location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Peasful: ${t(TOPICS[d.get('topic')] ?? TOPICS.other)}`)}&body=${encodeURIComponent(body)}`; },
    mute: (d) => { store.update((s) => { s.mute = cleanMute(d.get('words')); }); toast('Saved.'); go('community'); },
  };
  // The label under the title. Some screens depend on what is open.
  const level = (name, arg) => { const c = ui.club; if (name === 'letters') return arg ? 'two' : 'known'; if (name === 'community') return { '~': 'friends', '-': 'me' }[c.kind] ?? 'all'; if (name === 'write') return c.write !== 'talk' || c.aud === 'all' ? 'all' : c.aud === 'me' ? 'me' : 'friends'; if (name === 'post') return c.post?.circle ? 'friends' : 'all'; if (name === 'help-ask' && !net.on()) return 'link'; return SCREENS[name]; };
  return { views, acts, forms, level, label: (name, arg) => label(level(name, arg)), unread: allUnread, load: () => load(),
    // While a conversation is open we look for new messages, only then, and not while someone is typing.
    look: () => { if (location.hash.startsWith('#letters') && net.on() && !document.activeElement?.closest?.('form')) load(); }, input: (k, v) => { if (k === 'letterDraft') S.draft = v; else if (k === 'helpBody') S.body = v; else return false; return true; }, topic: (v) => { S.topic = v; } };
}
