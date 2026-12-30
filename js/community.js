// The screens that need the optional server: account, forum, votes and Ripe. Without a server they explain what is coming.
import { showKey } from './net.js';
import { KINDS as GOALS, LENGTHS, goalText } from './challenge.js';
import { BUDGET } from './strategy.js';
import { animalWords } from './cookbook.js';

export const TABS = { '': 'Everything', question: 'Questions', recipe: 'Recipes', challenge: 'Challenges', idea: 'Ideas', vote: 'Votes', talk: 'Table talk' };
const ONE = { question: 'Question', recipe: 'Recipe', challenge: 'Challenge', idea: 'Idea', vote: 'Vote', talk: 'Table talk' };
const STATUS = { looking: 'We are looking into it', planned: 'Planned', built: 'Built', no: 'Not now' };
export const REASONS = { unkind: 'Unkind or hurtful', animals: 'Not plant-based', unsafe: 'Unsafe food or health advice', spam: 'Spam or selling', private: 'Shares private details', illegal: 'Against the law', other: 'Something else' };
export const ERRORS = {
  offline: "We can't reach the server. Check your connection and try again.", closed: 'Accounts are not open yet.', 'bad-key': "That key isn't complete. Check every letter and number.", 'unknown-key': 'We know no account with that key.',
  'sign-in': 'This account no longer exists.', 'name-first': 'Choose a name first.', 'name-taken': 'Please pick another name.', 'no-name': 'Please fill in a name.', 'enough-today': 'That is enough for today. You can go on tomorrow.', 'slow-down': 'A bit too fast. Wait a minute and try again.',
  'links-later': 'New accounts can add links after one day.', animals: 'Recipes here are fully plant-based. Please check the ingredients.', 'vote-closed': 'This vote is closed.', points: 'You have no points left for that. Take some back from another idea.', 'same-person': 'You already thanked this person today. Lovely.', 'thanks-tomorrow': 'You gave five thank-yous today. More tomorrow.',
  yourself: 'That one is yours.', stopped: 'You can no longer write here. Your own data still syncs.', 'not-found': 'This is no longer here.', empty: 'Please write a title and a few words.', 'too-big': 'Your data is too big to sync. Remove some recipes first.', 'bad-date': 'Pick a date between tomorrow and 90 days from now.', 'say-why': 'Please say why.',
};
export const say = (e) => ERRORS[e?.message] ?? 'Something went wrong. Please try again.';

export function createCommunity({ net, store, h, press, text, ui, render, toast, go, send, page, date }) {
  const c = ui.club = { kind: '', q: '', list: null, next: 0, error: '', post: null, id: '', replies: [], more: 0, votes: null, report: '', sure: '', show: false, write: 'question', draft: {}, team: null, busy: '' };
  const wait = '<p role="status">Getting it…</p>', back = '<a class="back" href="#community">Community</a>';
  const problem = (act, v = '') => `<section class="card" role="alert"><p>${h(say({ message: c.error }))}</p><button class="plain" data-act="${act}" data-v="${h(v)}">Try again</button></section>`;
  const own = (v) => `<span translate="no">${h(v)}</span>`;
  const by = (p) => (p.by ? `${own(p.by.name)}${p.by.team ? ' <b>(team)</b>' : ''}` : '<span>Someone who left</span>');
  const para = (v) => `<div class="words" translate="no" dir="auto">${v.split('\n').map((x) => `<p>${h(x)}</p>`).join('')}</div>`;
  const closed = (title, tab) => [title, `<a class="back" href="#${tab}">${tab === 'today' ? 'Today' : 'Together'}</a><h1 tabindex="-1">${title}</h1><section class="card"><p><b>This opens soon.</b></p><p>Here you will be able to ask questions, share recipes, suggest ideas and vote on what we build. First we need a safe place to run it, and people who look after it.</p></section><p>Everything else in Peasful works without it.</p>`, tab];
  const fail = (e) => { c.error = e?.message ?? 'broken'; };
  const blocked = (p) => p.by && store.get().blocked.includes(p.by.id);
  const speak = () => { if (!net.on() || !net.me()?.name) { go(net.on() ? 'join' : 'account'); return false; } return true; };

  async function loadList(more = false, quiet = false) {
    const mark = c.busy = `${c.kind}|${c.q}|${more}`;
    if (!more && !quiet) c.list = null;
    c.error = '';
    try {
      const q = new URLSearchParams({ ...(c.kind ? { kind: c.kind } : {}), ...(c.q ? { q: c.q } : {}), ...(c.kind === 'idea' ? { sort: 'votes' } : {}), ...(more ? { [c.kind === 'idea' ? 'skip' : 'before']: c.next } : {}) }), r = await net.call('GET', `/posts?${q}`);
      if (c.busy !== mark) return;
      c.list = more ? [...c.list, ...r.posts.filter((p) => !c.list.some((x) => x.id === p.id))] : r.posts; c.next = r.next;
      if (net.on()) c.votes = await net.call('GET', '/votes');
    } catch (e) { if (c.busy !== mark) return; fail(e); if (!more) c.list = []; }
    c.busy = ''; render();
  }
  async function loadPost(id, after = 0) {
    c.id = id; if (!after) { c.post = null; c.replies = []; } c.error = '';
    try { const r = await net.call('GET', `/posts/${encodeURIComponent(id)}${after ? `?after=${after}` : ''}`); if (c.id !== id) return; c.post = r.post; c.replies = after ? [...c.replies, ...r.replies] : r.replies; c.more = r.next; if (net.on() && r.post.kind === 'idea') c.votes = await net.call('GET', '/votes'); } catch (e) { if (c.id !== id) return; fail(e); }
    render();
  }
  const voteRow = (p) => { const n = p.myVotes, rest = c.votes?.left ?? BUDGET; return `<div class="person" role="group" aria-label="Your votes"><span>${n ? `You gave ${n} ${n === 1 ? 'vote' : 'votes'}` : 'You gave no votes yet'}</span><div class="votes"><button class="chip" data-act="club-vote" data-v="${p.id}:${n - 1}" aria-label="One vote less" ${n ? '' : 'disabled'}>−</button><button class="chip" data-act="club-vote" data-v="${p.id}:${n + 1}" aria-label="One vote more" ${2 * n + 1 > rest || n >= 10 ? 'disabled' : ''}>+</button></div></div>`; };
  const card = (p) => `<article class="card"><p class="small">${ONE[p.kind]}, ${by(p)}</p><h2 class="title"><a href="#post-${p.id}" translate="no" dir="auto">${h(p.title)}</a></h2>${p.hidden ? '<p class="small"><b>Hidden for others</b></p>' : ''}${p.kind === 'idea' ? `${p.status ? `<p class="small"><b>${STATUS[p.status]}</b></p>` : ''}<p>${p.votes} ${p.votes === 1 ? 'vote' : 'votes'}</p>${voteRow(p)}` : p.kind === 'vote' ? `<p>${p.over ? 'Closed' : `Open until ${date(p.closes)}`}</p>` : p.body ? `<p translate="no" dir="auto">${h(p.body)}${p.body.length >= 240 ? '…' : ''}</p>` : ''}<p class="small">${p.replies} ${p.replies === 1 ? 'answer' : 'answers'}, ${p.thanks} ${p.thanks === 1 ? 'thank-you' : 'thank-yous'}</p></article>`;
  const under = (p, isPost) => `<div class="chips">${p.mine ? '' : p.by ? press('club-thank', p.id, p.thanked ? 'You said thanks' : 'Say thanks', p.thanked) : ''}${p.mine ? (c.sure === p.id ? `<button class="chip" data-act="club-remove" data-v="${p.id}">Yes, remove it</button><button class="chip" data-act="club-sure" data-v="">Keep it</button>` : `<button class="chip" data-act="club-sure" data-v="${p.id}">Remove</button>`) : `<button class="chip" data-act="club-report" data-v="${p.id}" aria-expanded="${c.report === p.id}">Report or block</button>`}</div><p class="small">${p.thanks} ${p.thanks === 1 ? 'thank-you' : 'thank-yous'}</p>
    ${c.report === p.id ? `<section class="stack" role="group" aria-label="Report"><p><b>What is wrong?</b></p><div class="chips">${Object.entries(REASONS).map(([k, l]) => `<button class="chip" data-act="club-tell" data-v="${p.id}:${k}">${l}</button>`).join('')}</div>${p.by ? `<button class="link" data-act="club-block" data-v="${p.by.id}">Block this person, so I never see them again</button>` : ''}<p class="small">Someone from the team looks at every report. They don't see it on their side.</p></section>` : ''}${net.me()?.team && !p.mine ? `<form class="stack" data-form="club-check"><input type="hidden" name="id" value="${p.id}"><div class="field"><label for="why-${p.id}">Team: reason, shown to the writer</label><input id="why-${p.id}" name="why" maxlength="200"></div><div class="chips"><button class="chip">Hide it</button><button type="button" class="chip" data-act="club-fine" data-v="${p.id}">It is fine</button>${p.by ? `<button type="button" class="chip" data-act="club-stop" data-v="${p.by.id}:${p.id}">Stop this person</button>` : ''}</div></form>` : ''}`;

  const views = {
    community() {
      if (!net.open()) return closed('Community', 'together');
      if (!c.busy && !c.error && (!c.list || c.old)) { c.old = false; loadList(false, !!c.list); }
      const list = (c.list ?? []).filter((p) => !blocked(p)), rest = c.votes?.left ?? BUDGET;
      return ['Community', `<a class="back" href="#together">Together</a><h1 tabindex="-1">What's on the table</h1>
        <div class="chips" role="group" aria-label="Show">${Object.entries(TABS).map(([k, l]) => press('club-tab', k, l, c.kind === k)).join('')}</div>
        <a class="main" href="#write">Write something</a>
        ${c.kind === 'idea' ? `<section class="deep"><p class="big" role="status">${rest} points left</p><p>Everyone gets the same 100 points every three months. One vote for an idea costs 1 point, two cost 4, three cost 9.</p><p>Votes are advice for now. They become binding once we can be sure that one person has one account.</p></section>` : ''}
        <form class="person" data-form="club-search" role="search"><div class="field grow"><label for="cq">Search</label><input id="cq" name="q" maxlength="60" value="${h(c.q)}"></div><button class="chip low">Find</button></form>
        ${c.error ? problem('club-again') : ''}${c.list ? `<div class="list" id="posts">${list.map(card).join('') || (c.error ? '' : `<p>${c.q ? 'Nothing found. Try another word.' : 'Nothing here yet. You could be the first.'}</p>`)}</div>${c.next ? '<button class="plain" data-act="club-more">Show more</button>' : ''}` : c.error ? '' : wait}
        ${net.me()?.team ? '<a class="back" href="#team">Team: reports</a>' : ''}<a class="back" href="#rules">House rules</a><a class="back" href="#account">My account</a>`, 'together'];
    },
    post(id) {
      if (!net.open()) return closed('Community', 'together');
      if (c.id !== id) loadPost(id);
      const p = c.post;
      if (c.error) return ['Community', `${back}<h1 tabindex="-1">Community</h1>${problem('club-open', id)}`, 'together'];
      if (!p) return ['Community', `${back}<h1 tabindex="-1">Community</h1>${wait}`, 'together'];
      const d = p.data;
      return [p.title || 'Community', `${back}<p class="small">${ONE[p.kind]}, ${by(p)}, ${date(p.created)}</p><h1 tabindex="-1" ${p.title ? 'translate="no" dir="auto"' : ''}>${p.title ? h(p.title) : 'Removed by the writer'}</h1>
        ${p.hidden ? `<section class="alert"><p><b>Hidden for others.</b> ${p.hidden === 'waiting' ? 'Several people reported this. Someone from the team will look at it.' : `The team gave this reason: ${own(p.hidden)}`}</p></section>` : ''}
        ${p.body ? `<section class="card">${para(p.body)}</section>` : ''}
        ${p.kind === 'recipe' && d ? `<section class="card" translate="no"><p>${d.min} min, ${d.serves} ×</p><ul class="items">${d.items.map((x) => `<li>${h(x)}</li>`).join('')}</ul><ol class="steps">${d.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section><button class="main" data-act="club-keep">Keep in my cookbook</button><p class="small">Free to share under CC BY-SA 4.0, with the name of the writer. Written by a person, not checked by us. Check allergens yourself.</p>` : ''}
        ${p.kind === 'challenge' && d ? `<section class="deep"><p class="big">${d.days} days</p>${d.kind === 'own' ? `<p translate="no">${h(d.own)}</p>` : `<p>${goalText(d)}</p>`}<button class="main" data-act="club-try">Do it with someone</button></section>` : ''}
        ${p.kind === 'idea' ? `<section class="card"><p><b>${p.votes} ${p.votes === 1 ? 'vote' : 'votes'}</b></p>${voteRow(p)}${p.status ? `<p><b>${STATUS[p.status]}</b></p>` : ''}${p.answer ? para(p.answer) : '<p class="small">Every idea gets an answer from the team, also when it is no.</p>'}</section>${net.me()?.team ? `<form class="card" data-form="club-answer"><div class="field"><label for="ist">Team: status</label><select id="ist" name="status">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="ians">Answer</label><textarea id="ians" name="answer" rows="3" maxlength="1000">${h(p.answer)}</textarea></div><button class="plain">Save</button></form>` : ''}` : ''}
        ${p.kind === 'vote' ? `<section class="card"><p>${p.over ? 'This vote is closed.' : `Open until ${date(p.closes)}. You can change your choice until then.`}</p>${p.over ? `<dl><dt>Yes</dt><dd><b>${p.result.yes}</b></dd><dt>No</dt><dd><b>${p.result.no}</b></dd><dt>No opinion</dt><dd><b>${p.result.blank}</b></dd></dl>` : `<div class="three">${press('club-choose', 'yes', 'Yes', p.myChoice === 'yes', 'pick')}${press('club-choose', 'no', 'No', p.myChoice === 'no', 'pick')}${press('club-choose', 'blank', 'No opinion', p.myChoice === 'blank', 'pick')}</div>`}<p class="small">${p.voters} ${p.voters === 1 ? 'person' : 'people'} voted. One account, one vote. The result shows when it closes.</p></section>` : ''}
        ${p.title ? under(p, true) : ''}<button class="link" data-act="club-share">Send to friends</button>
        <h2>${p.replies === 1 ? '1 answer' : `${p.replies} answers`}</h2><div class="stack wide">${c.replies.filter((r) => !blocked(r)).map((r) => `<article class="card"><p class="small">${by(r)}, ${date(r.created)}</p>${r.hidden ? '<p class="small"><b>Hidden for others</b></p>' : ''}${para(r.body)}${under(r)}</article>`).join('')}</div>${c.more ? '<button class="plain" data-act="club-more-replies">Show more</button>' : ''}
        <form class="card" data-form="club-reply"><div class="field"><label for="crep">Your answer</label><textarea id="crep" name="body" rows="4" maxlength="2000" data-in="clubReply">${h(c.draft.reply)}</textarea></div><button class="main">Answer</button><p class="small">Everyone can read this. Please keep addresses and phone numbers out.</p></form>`, 'together'];
    },
    write() {
      if (!net.open()) return closed('Community', 'together');
      const k = c.write, d = c.draft, mine = store.get().dishes.filter((x) => x.own && !animalWords(x.items).length), kinds = Object.entries(ONE).filter(([x]) => x !== 'vote' || net.me()?.team);
      return ['Write something', `${back}<h1 tabindex="-1">What would you like to share?</h1><div class="chips" role="group" aria-label="Kind">${kinds.map(([x, l]) => press('club-kind', x, l, x === k)).join('')}</div>
        <form class="card" data-form="club-post">
        ${k === 'recipe' ? (mine.length ? `<div class="field"><label for="wdish">Which recipe?</label><select id="wdish" name="dish" translate="no">${mine.map((x) => `<option value="${x.id}" ${d.dish === x.id ? 'selected' : ''}>${h(x.name)}</option>`).join('')}</select></div>` : '<p>First write your recipe in your own cookbook. Then you can share it here.</p><a class="dark" href="#new-dish">Write a recipe</a>') : `<div class="field"><label for="wtitle">Title</label><input id="wtitle" name="title" required maxlength="100" value="${h(d.title)}"></div>`}
        ${k === 'challenge' ? `<div class="field"><label for="wgoal">Goal</label><select id="wgoal" name="goal">${Object.entries(GOALS).map(([x, l]) => `<option value="${x}" ${d.goal === x ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="wown">Your own goal, if you chose that</label><input id="wown" name="own" maxlength="60" value="${h(d.own)}"></div><div class="field"><label for="wdays">How many days?</label><select id="wdays" name="days">${LENGTHS.map((n) => `<option ${Number(d.days ?? 7) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
        ${k === 'recipe' && !mine.length ? '' : `<div class="field"><label for="wbody">${k === 'recipe' || k === 'challenge' ? 'A few words about it (optional)' : 'Tell us more'}</label><textarea id="wbody" name="body" rows="6" maxlength="4000" ${k === 'recipe' || k === 'challenge' ? '' : 'required'}>${h(d.body)}</textarea></div>${k === 'vote' ? '<div class="field"><label for="wclose">Last day to vote</label><input id="wclose" name="closes" type="date" required></div>' : ''}
        ${k === 'recipe' ? '<label class="check"><input type="checkbox" name="share" required>I wrote this myself, and everyone may use it under CC BY-SA 4.0, with my name</label>' : ''}<button class="main">Post it</button>`}<p class="small">Everyone can read this, also people without an account. <a href="#rules">House rules</a></p></form>`, 'together'];
    },
    rules() {
      return ['House rules', `${back}<h1 tabindex="-1">House rules</h1><section class="card"><ol class="steps"><li><b>Be kind.</b> Someone on day one sits next to someone on day three thousand.</li><li><b>Plants on the plate.</b> Recipes and dinners have no animal ingredients. People are welcome whatever they eat.</li><li><b>Your own words.</b> Don't copy recipes or photos from books and websites.</li><li><b>No selling.</b> No ads, no collecting contact details.</li><li><b>Careful with health.</b> Share what you experienced. Leave advice about illness to doctors and dietitians.</li><li><b>Keep it safe.</b> No addresses, phone numbers or other people's private details.</li></ol></section>
        <section class="card"><h2>When something goes wrong</h2><p>Report it with one tap. After three reports, a post is hidden until someone from the team has looked. You always see the reason when something of yours is hidden, and you can answer.</p><p>You can block anyone. Only you know.</p></section>`, 'together'];
    },
    join() {
      if (!net.open()) return closed('Community', 'together');
      const me = net.me();
      return ['Join the community', `<a class="back" href="#account">My account</a><h1 tabindex="-1">What should people call you?</h1><form class="card" data-form="club-name"><div class="field"><label for="cname">Name for others to see</label><input id="cname" name="name" required maxlength="24" value="${h(me?.name ?? '')}" autocomplete="nickname"></div><p class="small">It doesn't have to be your real name.</p>${me?.name ? '' : '<label class="check"><input type="checkbox" name="agreed" required><span>I agree to the <a href="#rules">house rules</a></span></label><label class="check"><input type="checkbox" name="age" required>I am 16 or older</label>'}<button class="main">Save</button></form>`, 'together'];
    },
    account() {
      if (!net.open()) return closed('My account', 'today');
      const top = '<a class="back" href="#saving">Your data</a>', st = net.state(), me = net.me(), s = store.get();
      if (!net.on()) return ['My account', `${top}<h1 tabindex="-1">Your own account, if you like</h1><p>With an account, all your devices stay in step, your buddy sees your progress by itself, and you can join the community. You don't need one for anything else.</p>
        <section class="card"><h2>New here?</h2><p>No email, no password, no phone number. You get a key. Whoever has the key has the account, so keep it safe.</p><button class="main" data-act="club-create">Make my account</button></section>
        <form class="card" data-form="club-enter"><h2>Already have a key?</h2><div class="field"><label for="ckey">Your key</label><input id="ckey" name="key" required maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-…"></div><button class="plain">Use this key</button><p class="small">What is on this device and in your account is put together.</p></form>
        <p class="small">Your check-ins, notes and recipes are locked on your device before they leave it. The server can't read them. <a href="#privacy">Privacy, in plain words</a></p>`, 'today'];
      if (!me && !c.busyMe) { c.busyMe = true; net.load().catch(() => {}).finally(() => { if (net.me()) render(); }); }
      return ['My account', `${top}<h1 tabindex="-1">My account</h1>
        <section class="deep"><h2>Your Ripe</h2><p class="big">${s.peas + (me?.thanks ?? 0)}</p><p>${s.peas} from days you did what you planned, ${me?.thanks ?? 0} from people who thanked you.</p><p>Ripe never fades. Come and go as you like. It is a thank-you, so it can't be bought and gives no extra votes.</p></section>
        <section class="card"><h2>Syncing</h2><p role="status">${st.error ? h(say({ message: st.error })) : st.at ? 'Everything is in step.' : 'Getting it…'}</p><button class="plain" data-act="club-sync">Sync now</button></section>
        <section class="${c.fresh ? 'good' : 'card'}"><h2>Your key</h2>${c.fresh || c.show ? `<p class="key" translate="no">${showKey(net.key())}</p><button class="dark" data-act="club-copy-key">Copy the key</button>` : '<button class="plain" data-act="club-show">Show my key</button>'}<p><b>Write it down or keep it in your password manager.</b> You need it for a new device. If you lose it, nobody can bring your account back, not even we.</p></section>
        <section class="card"><h2>In the community</h2><p>${me?.name ? `Others see you as ${own(me.name)}.` : 'You have no public name yet, so nobody can see you.'}</p><a class="plain" href="#join">${me?.name ? 'Change my name' : 'Join the community'}</a>${s.blocked.length ? `<button class="link" data-act="club-unblock">Unblock everyone (${s.blocked.length})</button>` : ''}${me ? `<p class="small">Account number: <span translate="no">${me.id}</span></p>` : ''}</section>
        <section class="card"><h2>Leave</h2><button class="plain" data-act="club-export">Download what the server has</button>${c.sure === 'out' ? `<p><b>Do you have your key?</b> Without it you can't come back.</p><p class="key" translate="no">${showKey(net.key())}</p><button class="main" data-act="club-out">Yes, sign out</button><button class="plain" data-act="club-sure" data-v="">Stay signed in</button>` : '<button class="plain" data-act="club-sure" data-v="out">Sign out on this device</button>'}${c.sure === 'account' ? '<p><b>This removes your account, your posts, your votes and the locked copy, for good.</b> What is on this device stays.</p><button class="main" data-act="club-erase">Yes, delete my account</button><button class="plain" data-act="club-sure" data-v="">Keep it</button>' : '<button class="plain" data-act="club-sure" data-v="account">Delete my account</button>'}</section>`, 'today'];
    },
    team() {
      if (!net.me()?.team) return views.community();
      if (!c.team && !c.error) net.call('GET', '/team/reports').then((r) => { c.team = r.reports; render(); }).catch((e) => { fail(e); render(); });
      return ['Reports', `${back}<h1 tabindex="-1">Reports</h1>${c.error ? problem('club-team') : c.team ? c.team.map((r) => `<article class="card"><p class="small">${r.n} × ${r.reasons.map((x) => REASONS[x]).join(', ')}${r.hidden ? ', hidden' : ''}</p>${r.title ? `<h2 class="title" translate="no">${h(r.title)}</h2>` : ''}<p translate="no">${h(r.body.slice(0, 400))}</p><a class="back" href="#post-${r.post}">Look at it</a></article>`).join('') || '<p>All clear. Nothing to look at.</p>' : wait}`, 'together'];
    },
  };

  const change1 = (id, r) => { for (const p of [c.post, ...c.replies, ...(c.list ?? [])]) if (p?.id === id) Object.assign(p, r); };
  // Every action that talks to the server: on trouble, one friendly line.
  const safely = (fn) => async (v) => { try { return await fn(v); } catch (e) { toast(say(e)); } };
  const acts = {
    'club-tab': (v) => { c.kind = v; c.q = ''; loadList(); }, 'club-again': () => { loadList(); }, 'club-more': () => loadList(true), 'club-open': (v) => { c.id = ''; c.error = ''; loadPost(v); }, 'club-more-replies': () => loadPost(c.id, c.more),
    'club-kind': (v) => { const f = document.querySelector('[data-form=club-post]'); if (f) c.draft = { ...c.draft, ...Object.fromEntries(new FormData(f)) }; c.write = v; },
    'club-sure': (v) => { c.sure = v; }, 'club-report': (v) => { if (!net.on()) { go('account'); return; } c.report = c.report === v ? '' : v; }, 'club-show': () => { c.show = true; }, 'club-team': () => { c.error = ''; c.team = null; },
    'club-vote': safely(async (v) => { if (!speak()) return; const [id, n] = v.split(':'), r = await net.call('POST', `/votes/${id}`, { n: Number(n) }); change1(id, { votes: r.votes, myVotes: r.myVotes }); c.votes = { ...c.votes, left: r.left }; }),
    'club-choose': safely(async (v) => { if (!speak()) return; c.post = await net.call('POST', `/ballots/${c.id}`, { choice: v }); toast('Thank you. Your vote counts.'); }),
    'club-thank': safely(async (v) => { if (!speak()) return; const r = await net.call('POST', `/thanks/${v}`); change1(v, r); if (r.thanked) toast('That gave them one Ripe.'); }),
    'club-tell': safely(async (v) => { const [id, reason] = v.split(':'); await net.call('POST', `/report/${id}`, { reason }); c.report = ''; toast('Thank you for telling us. Someone will look.'); }),
    'club-block': (v) => { store.update((s) => { s.blocked = [...new Set([...s.blocked, v])]; }); c.report = ''; toast('Blocked. You can undo this in My account.'); if (c.post?.by?.id === v) go('community'); },
    'club-unblock': () => store.update((s) => { s.blocked = []; }),
    'club-remove': safely(async (v) => { await net.call('DELETE', `/posts/${v}`); c.sure = ''; c.list = null; toast('Removed.'); if (v === c.id) { c.id = ''; go('community'); } else await loadPost(c.id); }),
    'club-share': () => send(c.post.title, `${page()}#post-${c.post.id}`, 'Copied. Paste it wherever you like.'),
    'club-keep': () => { const d = c.post.data; if (store.get().dishes.some((x) => x.id === c.post.id)) { toast('This one is already in your cookbook.'); return; } if (store.get().dishes.length >= 1000) { toast('Your cookbook is full. Remove a recipe first.'); return; } store.update((s) => { s.dishes.push({ ...d, id: c.post.id, own: false }); }); toast('Kept in your cookbook.'); },
    'club-try': () => { if (store.get().pod) { toast('Nice idea. You can start it when this challenge is done.'); return; } const { kind, days, own: goal } = c.post.data; Object.assign(ui.buddy, { kind, days, own: goal }); go('buddy'); },
    'club-create': safely(async () => { await net.create(); c.fresh = true; toast('Your account is ready. Now keep the key safe.'); net.sync().then(() => render()); }),
    'club-copy-key': async () => { try { await navigator.clipboard.writeText(showKey(net.key())); toast('Copied. Paste it somewhere safe.'); } catch { toast("Copying didn't work here. Select the text and copy it by hand."); } },
    'club-sync': async () => { await net.sync(); await net.load().catch(() => {}); },
    'club-out': () => { net.forget(); c.show = c.fresh = c.busyMe = false; c.sure = ''; c.votes = null; toast('Signed out. Your data is still on this device.'); },
    'club-erase': safely(async () => { await net.erase(); c.sure = ''; c.show = c.fresh = c.busyMe = false; c.votes = null; toast('Your account is deleted.'); }),
    'club-export': safely(async () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await net.call('GET', '/account/all'), null, 2)], { type: 'application/json' })); a.download = 'peasful-account.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }),
    'club-fine': safely(async (v) => { await net.call('POST', `/team/check/${v}`, { hide: false }); c.team = null; toast('Saved.'); await loadPost(c.id); }),
    'club-stop': safely(async (v) => { const [who, id] = v.split(':'), why = document.getElementById(`why-${id}`).value; await net.call('POST', `/team/stop/${who}`, { on: true, why }); toast('Saved.'); }),
  };
  const forms = {
    'club-search': (d) => { c.q = text(d.get('q'), 60); return loadList(); },
    'club-enter': safely(async (d) => { await net.enter(d.get('key')); await net.sync(); toast('Welcome back. Everything is here.'); }),
    'club-name': safely(async (d) => { net.set(await net.call('POST', '/account/name', { name: text(d.get('name'), 24), agreed: d.get('agreed') === 'on' && d.get('age') === 'on' })); toast('Saved.'); go(c.draft.title || c.draft.body ? 'write' : 'community'); }),
    'club-post': async (d) => {
      const f = Object.fromEntries(d); c.draft = f;
      if (!speak()) return;
      try {
        const dish = f.dish && store.get().dishes.find((x) => x.id === f.dish);
        const p = await net.call('POST', '/posts', { kind: c.write, title: f.title, body: f.body, share: f.share === 'on', ...(dish ? { data: dish } : c.write === 'challenge' ? { title: f.title, data: { kind: f.goal, days: Number(f.days), own: f.own } } : {}), ...(f.closes ? { closes: new Date(`${f.closes}T23:59:59`).getTime() } : {}) });
        c.draft = {}; c.list = null; c.id = ''; toast('Posted.'); go(`post-${p.id}`);
      } catch (e) { toast(say(e)); }
    },
    'club-reply': async (d) => { c.draft.reply = d.get('body'); if (!speak()) return; try { await net.call('POST', `/posts/${c.id}/replies`, { body: c.draft.reply }); c.draft.reply = ''; toast('Posted.'); await loadPost(c.id); } catch (e) { toast(say(e)); } },
    'club-answer': safely(async (d) => { c.post = await net.call('POST', `/team/answer/${c.id}`, { status: d.get('status'), answer: d.get('answer') }); toast('Saved.'); }),
    'club-check': safely(async (d) => { await net.call('POST', `/team/check/${d.get('id')}`, { hide: true, why: d.get('why') }); c.team = null; toast('Saved.'); await loadPost(c.id); }),
  };
  return { views, acts, forms, reset: () => { c.old = true; c.report = ''; c.sure = ''; c.show = false; c.fresh = false; c.error = ''; if (!location.hash.startsWith('#post-')) c.id = ''; c.team = null; } };
}
