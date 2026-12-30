// The screens that need the optional server: account, forum, votes and Ripe. Without a server they explain what is coming.
import { showKey } from './net.js';
import { KINDS as GOALS, LENGTHS, goalText } from './challenge.js';
import { animalWords } from './cookbook.js';
import { asText, smallPhoto } from './picture.js';
import { SERVER } from './config.js';
import { plateArt } from './gallery.js';

export const TABS = { '': 'Everything', question: 'Questions', recipe: 'Recipes', challenge: 'Challenges', dinner: 'Dinners', share: 'Give and ask', idea: 'Ideas', vote: 'Votes', talk: 'Table talk', '*': 'Following' };
const ONE = { question: 'Question', recipe: 'Recipe', challenge: 'Challenge', idea: 'Idea', dinner: 'Dinner', share: 'Give and ask', vote: 'Vote', talk: 'Table talk' };
const STATUS = { looking: 'We are looking into it', planned: 'Planned', built: 'Built', no: 'Not now' };
export const REASONS = { unkind: 'Unkind or hurtful', animals: 'Not plant-based', unsafe: 'Unsafe food or health advice', spam: 'Spam or selling', private: 'Shares private details', illegal: 'Against the law', other: 'Something else' };
export const ERRORS = {
  offline: "We can't reach the server. Check your connection and try again.", closed: 'Accounts are not open yet.', 'bad-key': "That key isn't complete. Check every letter and number.", 'unknown-key': "That key and code don't open an account.",
  'sign-in': 'This account no longer exists.', 'name-first': 'Choose a name first.', 'name-taken': 'Please pick another name.', 'no-name': 'Please fill in a name.', 'enough-today': 'That is enough for today. You can go on tomorrow.', 'slow-down': 'A bit too fast. Wait a minute and try again.',
  'links-later': 'New accounts can add links after one day.', animals: 'Recipes here are fully plant-based. Please check the ingredients.', 'vote-closed': 'This vote is closed.',
  yourself: 'That one is yours.', stopped: 'You can no longer write here. Your own data still syncs.', 'not-found': 'This is no longer here.', empty: 'Please write a title and a few words.', 'too-big': 'Your data is too big to sync. Remove some recipes first.', 'bad-date': 'Pick a date between tomorrow and 90 days from now.', 'say-why': 'Please say why.',
  'short-code': 'Your own code needs at least 6 characters.', 'wrong-code': "That isn't your current code.", 'too-many-tries': 'Too many tries. Wait an hour.', 'signed-out': 'You are signed out here. The code may have been changed on another device. Your data is still on this device.',
  'no-alt': "Please describe the photo, for people who can't see it.", 'photo-big': 'This photo is too big. Try another one.', 'bad-photo': "We can't use this photo. Try another one.", 'public-place': 'Dinners here are only in public places.', 'bad-dinner-date': 'Pick a date and time within a year from now.', 'bad-dinner': 'Please fill in the place, the seats and what is in the food.', full: 'There are not enough seats left.', over: 'This dinner is over.', 'no-area': 'Please fill in your neighbourhood or town.', 'no-money': 'Give and ask is without money. Please leave prices out.', 'votes-cast': "People have already voted, so this can't change any more.",
};
export const say = (e) => ERRORS[e?.message] ?? 'Something went wrong. Please try again.';

export function createCommunity({ net, store, h, press, text, ui, render, toast, go, send, page, date }) {
  const c = ui.club = { kind: '', sort: 'new', who: null, whoId: '', q: '', list: null, next: 0, error: '', post: null, id: '', replies: [], more: 0, report: '', sure: '', edit: '', news: null, show: false, write: 'question', draft: {}, team: null, busy: '' };
  const wait = '<p role="status">Getting it…</p>', back = '<a class="back" href="#community">Community</a>';
  const problem = (act, v = '') => `<section class="card" role="alert"><p>${h(say({ message: c.error }))}</p><button class="plain" data-act="${act}" data-v="${h(v)}">Try again</button></section>`;
  const own = (v) => `<span translate="no">${h(v)}</span>`;
  const badges = (x) => `${x.team ? ' <b>(team)</b>' : ''}${x.supporter ? ' <b class="badge">Supporter</b>' : ''}`;
  const by = (p) => (p.by ? `<a href="#person-${p.by.id}" translate="no">${h(p.by.name)}</a>${badges(p.by)}` : '<span>Someone who left</span>');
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
      const q = new URLSearchParams({ ...(c.kind === '*' ? { by: store.get().follows.map((x) => x.id).join(',') } : c.kind ? { kind: c.kind } : {}), ...(c.q ? { q: c.q } : {}), ...(c.sort === 'top' ? { sort: 'top' } : {}), ...(more ? { [c.sort === 'top' ? 'skip' : 'before']: c.next } : {}) }), r = await net.call('GET', `/posts?${q}`);
      if (c.busy !== mark) return;
      c.list = more ? [...c.list, ...r.posts.filter((p) => !c.list.some((x) => x.id === p.id))] : r.posts; c.next = r.next;
    } catch (e) { if (c.busy !== mark) return; fail(e); if (!more) c.list = []; }
    c.busy = ''; render();
  }
  async function loadPost(id, after = 0) {
    c.id = id; if (!after) { c.post = null; c.replies = []; } c.error = '';
    try { const r = await net.call('GET', `/posts/${encodeURIComponent(id)}${after ? `?after=${after}` : ''}`); if (c.id !== id) return; c.post = r.post; c.replies = after ? [...c.replies, ...r.replies] : r.replies; c.more = r.next; } catch (e) { if (c.id !== id) return; fail(e); }
    render();
  }
  const count = (p) => `${p.votes} ${p.votes === 1 ? 'vote' : 'votes'}`;
  const up = (p) => (p.mine || !p.by ? `<span class="small">${count(p)}</span>` : `<button class="chip up" data-act="club-up" data-v="${p.id}" aria-pressed="${p.voted}" aria-label="${p.voted ? 'Take back my vote' : 'Vote for this'}, ${count(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5l7 9H5z" fill="currentColor"/></svg>${p.votes}</button>`);
  const when = (d) => { const [y, m, n] = d.date.split('-').map(Number); return `${date(new Date(y, m - 1, n).getTime())}, ${h(d.time)}`; };
  const photo = (p) => (p.photo ? `<img class="photo" src="${h(SERVER)}/photos/${h(p.photo.id)}" alt="${h(p.photo.alt)}" loading="lazy" translate="no">` : '');
  const place = (p) => (p.area ? `<p class="small" translate="no">${p.kind === 'dinner' ? `${when(p.data)}, ` : ''}${h(p.area)}</p>` : '');
  const card = (p) => `<article class="card"><p class="small">${ONE[p.kind]}, ${by(p)}</p><h2 class="title"><a href="#post-${p.id}" translate="no" dir="auto">${h(p.title)}</a></h2>${p.hidden ? '<p class="small"><b>Hidden for others</b></p>' : ''}${place(p)}${photo(p)}${p.kind === 'idea' && p.status ? `<p class="small"><b>${STATUS[p.status]}</b></p>` : ''}${p.kind === 'vote' ? `<p>${p.over ? 'Closed' : `Open until ${date(p.closes)}`}</p>` : p.body ? `<p translate="no" dir="auto">${h(p.body)}${p.body.length >= 240 ? '…' : ''}</p>` : ''}<div class="person">${up(p)}<span class="small">${p.replies} ${p.replies === 1 ? 'answer' : 'answers'}</span></div></article>`;
  const under = (p, isPost) => `<div class="chips">${up(p)}${p.mine ? (c.sure === p.id ? `<button class="chip" data-act="club-remove" data-v="${p.id}">Yes, remove it</button><button class="chip" data-act="club-sure" data-v="">Keep it</button>` : `<button class="chip" data-act="club-sure" data-v="${p.id}">Remove</button><button class="chip" data-act="club-edit" data-v="${p.id}">Change</button>`) : `<button class="chip" data-act="club-report" data-v="${p.id}" aria-expanded="${c.report === p.id}">Report or block</button>`}</div>
    ${c.report === p.id ? `<section class="stack" role="group" aria-label="Report"><p><b>What is wrong?</b></p><div class="chips">${Object.entries(REASONS).map(([k, l]) => `<button class="chip" data-act="club-tell" data-v="${p.id}:${k}">${l}</button>`).join('')}</div>${p.by ? `<button class="link" data-act="club-block" data-v="${p.by.id}">Block this person, so I never see them again</button>` : ''}<p class="small">Someone from the team looks at every report. They don't see it on their side.</p></section>` : ''}${net.me()?.team && !p.mine ? `<form class="stack" data-form="club-check"><input type="hidden" name="id" value="${p.id}"><div class="field"><label for="why-${p.id}">Team: reason, shown to the writer</label><input id="why-${p.id}" name="why" maxlength="200"></div><div class="chips"><button class="chip">Hide it</button><button type="button" class="chip" data-act="club-fine" data-v="${p.id}">It is fine</button>${p.by ? `<button type="button" class="chip" data-act="club-stop" data-v="${p.by.id}:${p.id}">Stop this person</button>` : ''}</div></form>` : ''}`;

  const editForm = (p) => `<form class="card" data-form="club-edit"><input type="hidden" name="id" value="${p.id}">${p.title !== undefined && p.kind !== 'recipe' ? `<div class="field"><label for="etitle">Title</label><input id="etitle" name="title" required maxlength="100" value="${h(p.title)}"></div>` : ''}<div class="field"><label for="ebody">Your words</label><textarea id="ebody" name="body" rows="6" maxlength="4000">${h(p.body)}</textarea></div><button class="main">Save</button><button type="button" class="plain" data-act="club-edit" data-v="">Leave it</button></form>`;
  const dinner = (p, d) => `<section class="deep"><p class="big">${when(d)}</p><p translate="no">${h(p.area)}</p><p>${p.taken} of ${d.seats} seats taken</p></section><p><b>Contains:</b> ${h(d.contains)}. Ask the host if you have an allergy.</p>
    ${p.over ? '<p>This dinner is over.</p>' : p.mine ? '' : `<section class="card"><h2>${p.mySeats ? 'You are coming' : 'Would you like to come?'}</h2><div class="chips" role="group" aria-label="How many people?">${[1, 2, 3, 4].map((n) => press('club-seat', n, n === 1 ? 'Just me' : `${n} people`, p.mySeats === n)).join('')}${p.mySeats ? '<button class="chip" data-act="club-seat" data-v="0">I can\'t come</button>' : ''}</div><p class="small">The host and the other guests see your name.</p></section>`}
    ${p.going ? `<section class="card"><h2>Who is coming</h2>${p.going.map((x) => `<p><a href="#person-${x.id}" translate="no">${h(x.name)}</a>${x.n > 1 ? `, ${x.n} people` : ''}</p>`).join('') || '<p>Nobody yet.</p>'}</section>` : ''}<section class="card"><h2>Good to know</h2><ul class="steps"><li>Peasful doesn't check who people are. Names here are not verified.</li><li>Dinners here are only in public places.</li><li>Tell someone where you are. You can always leave, or say no.</li></ul></section>`;

  // Three ways to show a profile. A tile is a photo, the plate of a recipe, or simply someone's words.
  const tile = (p, i) => `<a class="tile ${p.photo || p.items ? '' : `t${i % 3}`}" href="#post-${p.id}" translate="no" dir="auto">${p.photo ? photo(p) : p.items ? plateArt({ name: p.title, items: p.items }) : `<span>${h((p.body || p.title).slice(0, 90))}</span>`}</a>`;
  const pictured = (p) => p.photo || p.items;
  const wall = (x) => (x.show === 'grid' ? `<div class="tiles">${x.posts.map(tile).join('')}</div>` : x.show === 'both' ? `<div class="tiles">${x.posts.filter(pictured).map(tile).join('')}</div><div class="list">${x.posts.filter((p) => !pictured(p)).map(card).join('')}</div>` : `<div class="list">${x.posts.map(card).join('')}</div>`);

  const views = {
    community() {
      if (!net.open()) return closed('Community', 'together');
      if (!c.busy && !c.error && (!c.list || c.old)) { c.old = false; loadList(false, !!c.list); }
      const list = (c.list ?? []).filter((p) => !blocked(p));
      return ['Community', `<a class="back" href="#together">Together</a><h1 tabindex="-1">What's on the table</h1>
        <div class="chips" role="group" aria-label="Show">${Object.entries(TABS).map(([k, l]) => press('club-tab', k, l, c.kind === k)).join('')}</div>
        <a class="main" href="#write">Write something</a>${net.on() ? `<a class="back" href="#news">What's new for you</a>` : ''}
        ${c.kind === 'idea' ? '<p>The ideas with the most votes come first when we choose what to build. Votes are advice for now, because someone could still make several accounts.</p>' : ''}
        <div class="chips" role="group" aria-label="Order">${press('club-sort', 'new', 'New', c.sort === 'new')}${press('club-sort', 'top', 'Most votes', c.sort === 'top')}</div>
        <form class="person" data-form="club-search" role="search"><div class="field grow"><label for="cq">Word or place</label><input id="cq" name="q" maxlength="60" value="${h(c.q)}"></div><button class="chip low">Find</button></form>
        ${c.error ? problem('club-again') : ''}${c.list ? `<div class="list" id="posts">${list.map(card).join('') || (c.error ? '' : `<p>${c.q ? 'Nothing found. Try another word.' : c.kind === '*' ? 'Follow people from their profile, and you find their posts here. Only you know who you follow.' : 'Nothing here yet. You could be the first.'}</p>`)}</div>${c.next ? '<button class="plain" data-act="club-more">Show more</button>' : ''}` : c.error ? '' : wait}
        ${net.me()?.team ? '<a class="back" href="#team">Team: reports</a>' : ''}<a class="back" href="#rules">House rules</a><a class="back" href="#account">My account</a>`, 'together'];
    },
    post(id) {
      if (!net.open()) return closed('Community', 'together');
      if (c.id !== id) loadPost(id);
      const p = c.post;
      if (c.error) return ['Community', `${back}<h1 tabindex="-1">Community</h1>${problem('club-open', id)}`, 'together'];
      if (!p) return ['Community', `${back}<h1 tabindex="-1">Community</h1>${wait}`, 'together'];
      const d = p.data;
      return [p.title || 'Community', `${back}<p class="small">${ONE[p.kind]}, ${by(p)}, ${date(p.created)}</p>${p.edited ? '<p class="small">Changed later by the writer</p>' : ''}<h1 tabindex="-1" ${p.title ? 'translate="no" dir="auto"' : ''}>${p.title ? h(p.title) : 'Removed by the writer'}</h1>
        ${p.hidden ? `<section class="alert"><p><b>Hidden for others.</b> ${p.hidden === 'waiting' ? 'Several people reported this. Someone from the team will look at it.' : `The team gave this reason: ${own(p.hidden)}`}</p></section>` : ''}
        ${p.kind === 'share' && d ? `<p><b>${d.way === 'offer' ? 'To give' : 'Looking for'}</b></p>` : ''}${p.kind === 'dinner' ? '' : place(p)}${photo(p)}
        ${c.edit === p.id ? editForm(p) : p.body ? `<section class="card">${para(p.body)}</section>` : ''}
        ${p.kind === 'dinner' && d?.date ? dinner(p, d) : ''}
        ${p.kind === 'recipe' && d ? `<section class="card" translate="no"><p>${d.min} min, ${d.serves} ×</p><ul class="items">${d.items.map((x) => `<li>${h(x)}</li>`).join('')}</ul><ol class="steps">${d.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section><button class="main" data-act="club-keep">Keep in my cookbook</button><p class="small">Free to share under CC BY-SA 4.0, with the name of the writer. Written by a person, not checked by us. Check allergens yourself.</p>` : ''}
        ${p.kind === 'challenge' && d ? `<section class="deep"><p class="big">${d.days} days</p>${d.kind === 'own' ? `<p translate="no">${h(d.own)}</p>` : `<p>${goalText(d)}</p>`}<button class="main" data-act="club-try">Do it with someone</button></section>` : ''}
        ${p.kind === 'idea' ? `<section class="card">${p.status ? `<p><b>${STATUS[p.status]}</b></p>` : ''}${p.answer ? para(p.answer) : '<p class="small">Every idea gets an answer from the team, also when it is no.</p>'}</section>${net.me()?.team ? `<form class="card" data-form="club-answer"><div class="field"><label for="ist">Team: status</label><select id="ist" name="status">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="ians">Answer</label><textarea id="ians" name="answer" rows="3" maxlength="1000">${h(p.answer)}</textarea></div><button class="plain">Save</button></form>` : ''}` : ''}
        ${p.kind === 'vote' ? `<section class="card"><p>${p.over ? 'This vote is closed.' : `Open until ${date(p.closes)}. You can change your choice until then.`}</p>${p.over ? `<dl><dt>Yes</dt><dd><b>${p.result.yes}</b></dd><dt>No</dt><dd><b>${p.result.no}</b></dd><dt>No opinion</dt><dd><b>${p.result.blank}</b></dd></dl>` : `<div class="three">${press('club-choose', 'yes', 'Yes', p.myChoice === 'yes', 'pick')}${press('club-choose', 'no', 'No', p.myChoice === 'no', 'pick')}${press('club-choose', 'blank', 'No opinion', p.myChoice === 'blank', 'pick')}</div>`}<p class="small">${p.voters} ${p.voters === 1 ? 'person' : 'people'} voted. One account, one vote. The result shows when it closes.</p></section>` : ''}
        ${p.title ? under(p, true) : ''}<div class="chips"><button class="chip" data-act="club-share">Send to friends</button>${p.title ? press('club-hold', p.id, 'Keep for later', store.get().keeps.some((x) => x.id === p.id)) : ''}</div>
        <h2>${p.replies === 1 ? '1 answer' : `${p.replies} answers`}</h2><div class="stack wide">${[...c.replies].sort((a, b) => (b.id === p.best) - (a.id === p.best)).filter((r) => !blocked(r)).map((r) => `<article class="card"><p class="small">${by(r)}, ${date(r.created)}</p>${r.hidden ? '<p class="small"><b>Hidden for others</b></p>' : ''}${p.best === r.id ? '<p><b class="badge">This helped</b></p>' : ''}${c.edit === r.id ? editForm(r) : para(r.body)}${under(r)}${p.mine && p.kind === 'question' && !r.mine ? `<button class="link" data-act="club-best" data-v="${r.id}">${p.best === r.id ? 'Not this one after all' : 'This answer helped me'}</button>` : ''}</article>`).join('')}</div>${c.more ? '<button class="plain" data-act="club-more-replies">Show more</button>' : ''}
        <form class="card" data-form="club-reply"><div class="field"><label for="crep">Your answer</label><textarea id="crep" name="body" rows="4" maxlength="2000" data-in="clubReply">${h(c.draft.reply)}</textarea></div><button class="main">Answer</button><p class="small">Everyone can read this. Please keep addresses and phone numbers out.</p></form>`, 'together'];
    },
    write() {
      if (!net.open()) return closed('Community', 'together');
      const k = c.write, d = c.draft, mine = store.get().dishes.filter((x) => x.own && !animalWords(x.items).length), kinds = Object.entries(ONE).filter(([x]) => x !== 'vote' || net.me()?.team);
      return ['Write something', `${back}<h1 tabindex="-1">What would you like to share?</h1><div class="chips" role="group" aria-label="Kind">${kinds.map(([x, l]) => press('club-kind', x, l, x === k)).join('')}</div>${k === 'dinner' ? '<p>For a community kitchen, a park or another public place. Cooking at home? <a href="#new-table">Set a table</a> and invite people you know.</p>' : k === 'share' ? '<p>Seeds, leftovers, an hour of help, a cooking lesson. Without money.</p>' : ''}
        <form class="card" data-form="club-post">
        ${k === 'recipe' ? (mine.length ? `<div class="field"><label for="wdish">Which recipe?</label><select id="wdish" name="dish" translate="no">${mine.map((x) => `<option value="${x.id}" ${d.dish === x.id ? 'selected' : ''}>${h(x.name)}</option>`).join('')}</select></div>` : '<p>First write your recipe in your own cookbook. Then you can share it here.</p><a class="dark" href="#new-dish">Write a recipe</a>') : `<div class="field"><label for="wtitle">${k === 'talk' ? 'Title (optional)' : 'Title'}</label><input id="wtitle" name="title" ${k === 'talk' ? '' : 'required'} maxlength="100" value="${h(d.title)}"></div>`}
        ${k === 'challenge' ? `<div class="field"><label for="wgoal">Goal</label><select id="wgoal" name="goal">${Object.entries(GOALS).map(([x, l]) => `<option value="${x}" ${d.goal === x ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="wown">Your own goal, if you chose that</label><input id="wown" name="own" maxlength="60" value="${h(d.own)}"></div><div class="field"><label for="wdays">How many days?</label><select id="wdays" name="days">${LENGTHS.map((n) => `<option ${Number(d.days ?? 7) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
        ${k === 'share' ? `<fieldset><legend>Which one?</legend><label class="check"><input type="radio" name="way" value="offer" ${d.way === 'ask' ? '' : 'checked'}>I have something to give</label><label class="check"><input type="radio" name="way" value="ask" ${d.way === 'ask' ? 'checked' : ''}>I am looking for something</label></fieldset>` : ''}${k === 'dinner' || k === 'share' ? `<div class="field"><label for="warea">${k === 'dinner' ? 'Name of the public place' : 'Neighbourhood or town'}</label><input id="warea" name="area" required maxlength="60" value="${h(d.area)}"></div>` : ''}
        ${k === 'dinner' ? `<div class="two"><div class="field"><label for="wdate">Date</label><input id="wdate" name="date" type="date" required value="${h(d.date)}"></div><div class="field"><label for="wtime">Time</label><input id="wtime" name="time" type="time" required value="${h(d.time ?? '19:00')}"></div></div><div class="field"><label for="wseats">Seats for guests</label><input id="wseats" name="seats" type="number" inputmode="numeric" min="1" max="500" required value="${h(d.seats ?? 10)}"></div><div class="field"><label for="wcon">What is in it that people can be allergic to?</label><input id="wcon" name="contains" required maxlength="160" value="${h(d.contains)}"></div><label class="check"><input type="checkbox" name="public" required>This is a public place, not someone's home</label>` : ''}
        ${k === 'recipe' && !mine.length ? '' : `<div class="field"><label for="wbody">${['recipe', 'challenge', 'dinner'].includes(k) ? 'A few words about it (optional)' : 'Tell us more'}</label><textarea id="wbody" name="body" rows="6" maxlength="4000" ${['recipe', 'challenge', 'dinner', 'talk'].includes(k) ? '' : 'required'}>${h(d.body)}</textarea></div>${k === 'vote' ? '<div class="field"><label for="wclose">Last day to vote</label><input id="wclose" name="closes" type="date" required></div>' : ''}
        ${k === 'vote' ? '' : `<div class="field"><label for="wphoto">Photo (optional)</label><input id="wphoto" name="photo" type="file" accept="image/*"></div><div class="field"><label for="walt">What is on the photo?</label><input id="walt" name="alt" maxlength="300" value="${h(d.alt)}"><p class="small">For people who can\'t see it. Your phone takes out the place and time. Only use your own photos, and ask people who are in them.</p></div>`}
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
        ${st.error ? `<p class="alert" role="alert">${h(say({ message: st.error }))}</p>` : ''}<form class="card" data-form="club-create"><h2>New here?</h2><p>No email and no phone number. You choose your own code, and you get a key. Together they open your account.</p><div class="field"><label for="ccode">Choose your own code, at least 6 characters</label><input id="ccode" name="code" type="password" minlength="6" maxlength="100" required autocomplete="new-password"></div><button class="main">Make my account</button><p class="small">Pick something nobody can guess. We never see it, so we can't tell you what it was.</p></form>
        <form class="card" data-form="club-enter"><h2>Already have a key?</h2><div class="field"><label for="ckey">Your key</label><input id="ckey" name="key" required maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-…"></div><div class="field"><label for="ecode">Your own code</label><input id="ecode" name="code" type="password" minlength="6" maxlength="100" required autocomplete="current-password"></div><button class="plain">Use this key</button><p class="small">What is on this device and in your account is put together.</p></form>
        <p class="small">Your check-ins, notes and recipes are locked on your device before they leave it. The server can't read them. <a href="#privacy">Privacy, in plain words</a></p>`, 'today'];
      if (!me && !c.busyMe) { c.busyMe = true; net.load().catch(() => {}).finally(() => { if (net.me()) render(); }); }
      return ['My account', `${top}<h1 tabindex="-1">My account</h1>
        <section class="deep"><h2>Your Ripe</h2><p class="big">${s.peas + (me?.points ?? 0)}</p><p>${s.peas} from days you did what you planned, ${me?.points ?? 0} from votes for what you wrote.</p><p>Ripe never fades. Come and go as you like. It can't be bought and gives no extra votes.</p></section>
        <section class="card"><h2>Syncing</h2><p role="status">${st.error ? h(say({ message: st.error })) : st.at ? 'Everything is in step.' : 'Getting it…'}</p><button class="plain" data-act="club-sync">Sync now</button></section>
        <section class="${c.fresh ? 'good' : 'card'}"><h2>Your key</h2>${c.fresh || c.show ? `<p class="key" translate="no">${showKey(net.key())}</p><button class="dark" data-act="club-copy-key">Copy the key</button>` : '<button class="plain" data-act="club-show">Show my key</button>'}<p><b>Write it down or keep it in your password manager.</b> You need it for a new device, together with your own code. If you lose one of them, nobody can bring your account back, not even we.</p><details><summary>Change my code</summary><form class="stack wide" data-form="club-change"><div class="field"><label for="oldc">Your code now</label><input id="oldc" name="old" type="password" required autocomplete="current-password"></div><div class="field"><label for="newc">New code, at least 6 characters</label><input id="newc" name="code" type="password" minlength="6" maxlength="100" required autocomplete="new-password"></div><label class="check"><input type="checkbox" name="fresh">Someone may have seen my key. Give me a new one too</label><button class="main">Change it now</button><p class="small">Your other devices have to sign in again.</p></form></details></section>
        <section class="card"><h2>In the community</h2>${s.keeps.length ? `<details><summary>Kept for later</summary>${s.keeps.map((x) => `<p><a class="back" href="#post-${x.id}" translate="no">${h(x.name)}</a></p>`).join('')}</details>` : ''}${s.follows.length ? `<details><summary>People I follow</summary>${s.follows.map((x) => `<p><a class="back" href="#person-${x.id}" translate="no">${h(x.name)}</a></p>`).join('')}</details>` : ''}<p>${me?.name ? `Others see you as ${own(me.name)}.` : 'You have no public name yet, so nobody can see you.'}</p><a class="plain" href="#join">${me?.name ? 'Change my name' : 'Join the community'}</a>${me?.name ? `<a class="back" href="#person-${me.id}">See my profile</a>` : ''}${me?.supporter ? `<label class="check"><input type="checkbox" id="badge" data-act="club-badge" ${me.badge ? 'checked' : ''}>Show my Supporter badge</label>` : ''}${s.blocked.length ? `<button class="link" data-act="club-unblock">Unblock everyone (${s.blocked.length})</button>` : ''}${me ? `<p class="small">Account number: <span translate="no">${me.id}</span></p>` : ''}</section>
        <section class="card"><h2>Leave</h2><button class="plain" data-act="club-export">Download what the server has</button>${c.sure === 'out' ? `<p><b>Do you have your key?</b> Without it you can't come back.</p><p class="key" translate="no">${showKey(net.key())}</p><button class="main" data-act="club-out">Yes, sign out</button><button class="plain" data-act="club-sure" data-v="">Stay signed in</button>` : '<button class="plain" data-act="club-sure" data-v="out">Sign out on this device</button>'}${c.sure === 'account' ? '<p><b>This removes your account, your posts, your votes and the locked copy, for good.</b> What is on this device stays.</p><button class="main" data-act="club-erase">Yes, delete my account</button><button class="plain" data-act="club-sure" data-v="">Keep it</button>' : '<button class="plain" data-act="club-sure" data-v="account">Delete my account</button>'}</section>`, 'today'];
    },
    person(id) {
      if (!net.open()) return closed('Community', 'together');
      if (c.whoId !== id) { c.whoId = id; c.who = null; c.error = ''; net.call('GET', `/people/${encodeURIComponent(id)}`).then((r) => { if (c.whoId === id) c.who = r; }).catch(fail).finally(render); }
      const x = c.who;
      if (c.error) return ['Community', `${back}<h1 tabindex="-1">Community</h1>${problem('club-who')}`, 'together'];
      if (!x) return ['Community', `${back}<h1 tabindex="-1">Community</h1>${wait}`, 'together'];
      return [x.name, `${back}<h1 tabindex="-1" translate="no">${h(x.name)}</h1>${x.words ? para(x.words) : ''}${net.me()?.id === id ? '<a class="back" href="#profile">Change how my profile looks</a>' : ''}<section class="deep"><p class="big">${x.points} Ripe</p><p>One for every vote on what they wrote. Here since ${date(x.created)}.</p>${x.team || x.supporter ? `<p>${badges(x)}</p>` : ''}</section>
        ${net.me()?.id === id ? '' : press('club-follow', `${id}`, store.get().follows.some((f) => f.id === id) ? 'Following' : 'Follow', store.get().follows.some((f) => f.id === id), 'pick')}${net.me()?.team ? `<button class="plain" data-act="club-give-badge" data-v="${id}">${x.supporter ? 'Team: take the badge back' : 'Team: give the Supporter badge'}</button>` : ''}
        ${x.posts.length ? wall(x) : '<p>Nothing here yet.</p>'}${net.me()?.id === id || !net.on() ? '' : `<button class="link" data-act="club-block" data-v="${id}">Block this person, so I never see them again</button>`}`, 'together'];
    },
    profile() {
      const me = net.me();
      if (!net.open()) return closed('Community', 'together');
      if (!me?.name) return views[net.on() ? 'join' : 'account']();
      const show = c.draft.show ?? me.show;
      return ['My profile', `<a class="back" href="#person-${me.id}">See my profile</a><h1 tabindex="-1">Make it yours</h1><form class="card" data-form="club-profile"><div class="field"><label for="pwords">A few words about you (optional)</label><textarea id="pwords" name="words" rows="3" maxlength="300">${h(c.draft.words ?? me.words)}</textarea></div>
        <fieldset><legend>How do you want to show your posts?</legend>${[['list', 'Everything under each other', 'Good for stories and thoughts'], ['grid', 'Everything as tiles', 'Photos, plates and short texts in a grid'], ['both', 'Pictures first, words below', 'Tiles for photos and recipes, then your texts']].map(([k, l, e]) => `<label class="check"><input type="radio" name="show" value="${k}" ${show === k ? 'checked' : ''}><span><b>${l}</b><br><span class="small">${e}</span></span></label>`).join('')}</fieldset><button class="main">Save</button></form>`, 'together'];
    },
    news() {
      if (!net.open()) return closed('Community', 'together');
      if (!net.on()) return views.account();
      if (!c.news && !c.error) net.call('GET', '/news').then((r) => { c.news = r.news; net.call('POST', '/news').catch(() => {}); render(); }).catch((e) => { fail(e); render(); });
      return ["What's new for you", `${back}<h1 tabindex="-1">What's new for you</h1><p>Answers to your posts and guests at your dinners. We never send you a push message.</p>${c.error ? problem('club-news') : c.news ? `<div class="list">${c.news.map((x) => `<a class="door" href="#post-${x.post}"><b translate="no">${h(x.title)}</b><span>${x.what === 'seat' ? 'A guest for your dinner' : 'A new answer'}, <span translate="no">${h(x.by?.name ?? '')}</span>${x.fresh ? ' <b class="badge">New</b>' : ''}</span></a>`).join('') || '<p>Nothing new. Time to cook.</p>'}</div>` : wait}`, 'together'];
    },
    team() {
      if (!net.me()?.team) return views.community();
      if (!c.team && !c.error) net.call('GET', '/team/reports').then((r) => { c.team = r.reports; render(); }).catch((e) => { fail(e); render(); });
      return ['Reports', `${back}<h1 tabindex="-1">Reports</h1>${c.error ? problem('club-team') : c.team ? c.team.map((r) => `<article class="card"><p class="small">${r.n} × ${r.reasons.map((x) => REASONS[x]).join(', ')}${r.hidden ? ', hidden' : ''}</p>${r.title ? `<h2 class="title" translate="no">${h(r.title)}</h2>` : ''}<p translate="no">${h(r.body.slice(0, 400))}</p><a class="back" href="#post-${r.post}">Look at it</a></article>`).join('') || '<p>All clear. Nothing to look at.</p>' : wait}`, 'together'];
    },
  };

  const change1 = (id, r) => { for (const p of [c.post, ...c.replies, ...(c.list ?? []), ...(c.who?.posts ?? [])]) if (p?.id === id) Object.assign(p, r); };
  // Every action that talks to the server: on trouble, one friendly line.
  const safely = (fn) => async (v) => { try { return await fn(v); } catch (e) { toast(say(e)); } };
  const acts = {
    'club-tab': (v) => { c.kind = v; c.q = ''; loadList(); }, 'club-again': () => { loadList(); }, 'club-more': () => loadList(true), 'club-open': (v) => { c.id = ''; c.error = ''; loadPost(v); }, 'club-more-replies': () => loadPost(c.id, c.more),
    'club-kind': (v) => { const f = document.querySelector('[data-form=club-post]'); if (f) c.draft = { ...c.draft, ...Object.fromEntries(new FormData(f)) }; c.write = v; },
    'club-sure': (v) => { c.sure = v; }, 'club-report': (v) => { if (!net.on()) { go('account'); return; } c.report = c.report === v ? '' : v; }, 'club-show': () => { c.show = true; }, 'club-team': () => { c.error = ''; c.team = null; },
    'club-up': safely(async (v) => { if (!net.on()) { go('account'); return; } const p = [c.post, ...c.replies, ...(c.list ?? []), ...(c.who?.posts ?? [])].find((x) => x?.id === v); change1(v, await net.call('POST', `/votes/${v}`, { on: !p.voted })); }),
    'club-sort': (v) => { c.sort = v; loadList(); }, 'club-who': () => { c.whoId = ''; },
    'club-badge': safely(async () => { net.set(await net.call('POST', '/account/badge', { on: !net.me().badge })); }),
    'club-choose': safely(async (v) => { if (!speak()) return; c.post = await net.call('POST', `/ballots/${c.id}`, { choice: v }); toast('Thank you. Your vote counts.'); }),
    'club-tell': safely(async (v) => { const [id, reason] = v.split(':'); await net.call('POST', `/report/${id}`, { reason }); c.report = ''; toast('Thank you for telling us. Someone will look.'); }),
    'club-block': (v) => { store.update((s) => { s.blocked = [...new Set([...s.blocked, v])]; }); c.report = ''; toast('Blocked. You can undo this in My account.'); go('community'); },
    'club-unblock': () => store.update((s) => { s.blocked = []; }),
    'club-remove': safely(async (v) => { await net.call('DELETE', `/posts/${v}`); c.sure = ''; c.list = null; toast('Removed.'); if (v === c.id) { c.id = ''; go('community'); } else await loadPost(c.id); }),
    'club-share': () => send(c.post.title, `${page()}#post-${c.post.id}`, 'Copied. Paste it wherever you like.'),
    'club-keep': () => { const d = c.post.data; if (store.get().dishes.some((x) => x.id === c.post.id)) { toast('This one is already in your cookbook.'); return; } if (store.get().dishes.length >= 1000) { toast('Your cookbook is full. Remove a recipe first.'); return; } store.update((s) => { s.dishes.push({ ...d, id: c.post.id, own: false }); }); toast('Kept in your cookbook.'); },
    'club-try': () => { if (store.get().pod) { toast('Nice idea. You can start it when this challenge is done.'); return; } const { kind, days, own: goal } = c.post.data; Object.assign(ui.buddy, { kind, days, own: goal }); go('buddy'); },
    'club-copy-key': async () => { try { await navigator.clipboard.writeText(showKey(net.key())); toast('Copied. Paste it somewhere safe.'); } catch { toast("Copying didn't work here. Select the text and copy it by hand."); } },
    'club-sync': async () => { await net.sync(); await net.load().catch(() => {}); },
    'club-out': () => { net.forget(); c.show = c.fresh = c.busyMe = false; c.sure = ''; toast('Signed out. Your data is still on this device.'); },
    'club-erase': safely(async () => { await net.erase(); c.sure = ''; c.show = c.fresh = c.busyMe = false; toast('Your account is deleted.'); }),
    'club-export': safely(async () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await net.call('GET', '/account/all'), null, 2)], { type: 'application/json' })); a.download = 'peasful-account.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }),
    'club-edit': (v) => { c.edit = v; }, 'club-news': () => { c.error = ''; c.news = null; },
    'club-best': safely(async (v) => { c.post.best = (await net.call('POST', `/best/${v}`)).best; }),
    'club-seat': safely(async (v) => { if (!speak()) return; c.post = await net.call('POST', `/seats/${c.id}`, { n: Number(v) }); toast(Number(v) ? 'You are coming. Enjoy.' : 'Thank you for telling them.'); }),
    'club-hold': (v) => { const name = c.post.title; store.update((s) => { s.keeps = s.keeps.some((x) => x.id === v) ? s.keeps.filter((x) => x.id !== v) : [...s.keeps, { id: v, name }]; }); },
    'club-follow': (v) => { if (!net.on()) { go('account'); return; } const name = c.who.name; store.update((s) => { s.follows = s.follows.some((x) => x.id === v) ? s.follows.filter((x) => x.id !== v) : [...s.follows, { id: v, name }]; }); },
    'club-give-badge': safely(async (v) => { await net.call('POST', `/team/badge/${v}`, { on: !c.who.supporter }); c.whoId = ''; toast('Saved.'); }),
    'club-fine': safely(async (v) => { await net.call('POST', `/team/check/${v}`, { hide: false }); c.team = null; toast('Saved.'); await loadPost(c.id); }),
    'club-stop': safely(async (v) => { const [who, id] = v.split(':'), why = document.getElementById(`why-${id}`).value; await net.call('POST', `/team/stop/${who}`, { on: true, why }); toast('Saved.'); }),
  };
  const forms = {
    'club-search': (d) => { c.q = text(d.get('q'), 60); return loadList(); },
    'club-create': safely(async (d) => { await net.create(d.get('code')); c.fresh = true; toast('Your account is ready. Now keep the key safe.'); net.sync().then(() => render()); }),
    'club-change': safely(async (d) => { await net.change(d.get('old'), d.get('code'), d.get('fresh') === 'on'); if (d.get('fresh') === 'on') c.fresh = true; toast('Your code is changed.'); }),
    'club-edit': safely(async (d) => { const id = d.get('id'); await net.call('PUT', `/posts/${id}`, { title: d.get('title') ?? undefined, body: d.get('body') }); c.edit = ''; toast('Saved.'); await loadPost(c.id); }),
    'club-enter': safely(async (d) => { await net.enter(d.get('key'), d.get('code')); await net.sync(); toast('Welcome back. Everything is here.'); }),
    'club-name': safely(async (d) => { net.set(await net.call('POST', '/account/name', { name: text(d.get('name'), 24), agreed: d.get('agreed') === 'on' && d.get('age') === 'on' })); toast('Saved.'); go(c.draft.title || c.draft.body ? 'write' : 'community'); }),
    'club-profile': safely(async (d) => { net.set(await net.call('POST', '/account/profile', { words: d.get('words'), show: d.get('show') })); c.whoId = ''; toast('Saved.'); go(`person-${net.me().id}`); }),
    'club-post': async (d) => {
      const f = Object.fromEntries(d); c.draft = f;
      if (!speak()) return;
      try {
        const dish = f.dish && store.get().dishes.find((x) => x.id === f.dish);
        let photoId;
        if (f.photo?.size) { if (!String(f.alt ?? '').trim()) throw new Error('no-alt'); let small; try { small = await smallPhoto(f.photo); } catch (e) { throw new Error(e.message === 'photo-big' ? 'photo-big' : 'bad-photo'); } photoId = (await net.call('POST', '/photos', { alt: f.alt, data: await asText(small) })).id; }
        const p = await net.call('POST', '/posts', { ...(photoId ? { photo: photoId } : {}), ...(f.area ? { area: f.area } : {}), ...(c.write === 'share' ? { data: { way: f.way } } : {}), ...(c.write === 'dinner' ? { public: f.public === 'on', data: { date: f.date, time: f.time, seats: Number(f.seats), contains: f.contains } } : {}), kind: c.write, title: f.title, body: f.body, share: f.share === 'on', ...(dish ? { data: dish } : c.write === 'challenge' ? { title: f.title, data: { kind: f.goal, days: Number(f.days), own: f.own } } : {}), ...(f.closes ? { closes: new Date(`${f.closes}T23:59:59`).getTime() } : {}) });
        c.draft = {}; c.list = null; c.id = ''; toast('Posted.'); go(`post-${p.id}`);
      } catch (e) { toast(say(e)); }
    },
    'club-reply': async (d) => { c.draft.reply = d.get('body'); if (!speak()) return; try { await net.call('POST', `/posts/${c.id}/replies`, { body: c.draft.reply }); c.draft.reply = ''; toast('Posted.'); await loadPost(c.id); } catch (e) { toast(say(e)); } },
    'club-answer': safely(async (d) => { c.post = await net.call('POST', `/team/answer/${c.id}`, { status: d.get('status'), answer: d.get('answer') }); toast('Saved.'); }),
    'club-check': safely(async (d) => { await net.call('POST', `/team/check/${d.get('id')}`, { hide: true, why: d.get('why') }); c.team = null; toast('Saved.'); await loadPost(c.id); }),
  };
  return { views, acts, forms, reset: () => { c.old = true; c.edit = ''; c.news = null; c.report = ''; c.sure = ''; c.show = false; c.fresh = false; c.error = ''; if (!location.hash.startsWith('#post-')) c.id = ''; c.team = null; if (!location.hash.startsWith('#person-')) c.whoId = ''; } };
}
