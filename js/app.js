import { createStore, dayKey, text, newId, FEELINGS, lowForTwoWeeks, clean } from './store.js';
import { createPod, encodePod, decodePod, mergePods, joinPod, podTotal } from './pod.js';
import { lock, unlock } from './backup.js';
import { findPlaces } from './places.js';
import { writeLetter, ASKS, ANIMAL_ASKS, LANGUAGES } from './letter.js';
import { RECIPES, SWAPS, FACTS, MONTHS, REGIONS, IDEAS, CHALLENGES } from './content.js';
import { cleanTable, encodeTable, decodeTable, encodeRequest, decodeRequest, addRequest, decide, free, MAX_GROUP } from './table.js';
import { cleanDish, cleanTags, TAG_IDEAS, cleanWiki, cleanVideo, sayPlant, encodeDish, decodeDish, animalWords, LIMITS } from './cookbook.js';
import { MAKER, SOURCE_URL, DONATE_URL, AMOUNT, RECEIVER, PLATFORM, APP } from './config.js';
import { KINDS, LENGTHS, cleanChallenge, dayOf, goalText, running, toggleDay } from './challenge.js';
import { timeToAsk } from './support.js';
import { growing, guessRegion, inSeason, suggest } from './season.js';
import { scaleLine } from './scale.js';
import { findRecipes, openRecipe } from './library.js';
import { FIRST, HELP, ART, wordsIn } from './learn.js';
import { REWARDS, isOpen, nextReward, justOpened, ECONOMY, CANTEEN, HOST, COMPOST } from './rewards.js';
import { LISTS, questionOf, weekOf, say as pick } from './ideas.js';
import { calendarFile, reminderFile, decodeIdea, encodeIdea } from './invite.js';
import { GUIDE, TOPICS, findAnswers } from './guide.js';
import { GOALS } from './goals.js';
import { FRIENDS, FRIEND_KINDS } from './friends.js';
import { FUN, goalOf, nameOf } from './fun.js';
import { LINKS } from './links.js';
import { DEVICES, deviceOf } from './install.js';
import { galleryPage, plateArt } from './gallery.js';
import { shareCard } from './picture.js';
import { createNet } from './net.js';
import { createFood } from './food.js';
import { createKitchen } from './kitchen-view.js';
import { createPlus } from './plus.js';
import { createSocial } from './social.js';
import { createFit, decodeFit, hush, live, sayAloud, whatChanged } from './fit.js';
import { createPlans } from './plans.js';
import { createWild, line } from './wild.js';
import { createHealth } from './health.js';
import { createLoved } from './loved.js';
import { ratedPage } from './loved-data.js';
import { createSources } from './sources.js';
import { createLearned } from './learned.js';
import { COOKED, recipeOf } from './world-cook.js';
import { inStep } from './kitchen.js';
import { LABEL_WORDS } from './kitchen-data.js';
import { blocked, seasonal } from './food.js';
import { findFood } from './facts.js';
import { createHelper } from './helper.js';
import { createWiki } from './wiki.js';
import { createCommunity, say as trouble } from './community.js';
import { locale, setLanguage, translate, tr, NAMES, loadLanguage, guessLanguage } from './words.js';
import { PANTRY, cookWith, WANTS, AVOID, byId, rank, makePlan, changeMeal, amount, shoppingList, listAsText } from './planner.js';

let storage;
try { storage = window.localStorage; } catch { storage = { getItem: () => null, setItem() { throw new Error('off'); }, removeItem() {} }; }
const store = createStore(storage);
const net = createNet({ storage, store, changed: () => { if (!document.activeElement?.closest?.('form') && !ui.draft) render(); } });
let soon;
const syncSoon = (ms = 3000) => { if (!net.on()) return; clearTimeout(soon); soon = setTimeout(() => net.sync().then(() => { club.keepFriends(); wiki.sync(); }), ms); };
store.watch(() => syncSoon());
const ui = {
  gallery: { name: '', words: '', out: [] }, timers: [], have: [], filters: ['season'], cookText: '', dishKind: '', swap: 'Lasagne', swapText: '', people: store.get().plan?.people ?? 2, fact: Math.floor(Math.random() * FACTS.length),
  form: { days: 3, people: 2, wants: ['season'], avoid: [], twice: false },
  why: '', asks: ['veg', 'switch', 'meals'], topic: '', canteen: CANTEEN, lang: store.get().lang || 'en', letter: null, places: null, placeNote: '', area: '', invite: null, wipe: false, dish: null, drop: '', idea: '', buddy: { kind: 'meal', days: 7, start: '', own: '' }, table: null, asked: '',
  free: { list: null, search: '', note: '', name: '', dish: null }, guideText: '', tag: '', installer: null, steps: null, question: '', art: Math.floor(Math.random() * ART.length),
};
const PLANT_NOTE = (steps) => { const odd = animalWords(steps).filter((w) => w !== 'mince'); return odd.length ? `<p class="small">The steps mention ${odd.map(h).join(', ')}. Use the plant version, or leave it out.</p>` : ''; };
const wordList = (lines) => { const w = wordsIn(lines); return w.length ? `<details class="card"><summary>Kitchen words in this recipe</summary><dl>${w.map(([k, v]) => `<dt><b>${h(k)}</b></dt><dd>${h(v)}</dd>`).join('')}</dl></details>` : ''; };
const cookButton = (from) => `<button class="dark" data-act="cook-along" data-v="${h(from)}">Cook it step by step</button>`;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const wikiPage = (name) => `https://en.wikibooks.org/wiki/${encodeURIComponent(`Cookbook:${name}`.replace(/ /g, '_'))}`;
const credit = (d) => `<p class="small">Recipe by the volunteers of the <a href="${h(wikiPage(d.wiki))}" target="_blank" rel="noreferrer">Wikibooks Cookbook</a>, free to share under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Shown as plain text. The page may have more tips. We didn't test or check it, so check allergens yourself.</p>`;
const recipeBody = (d) => `${d.warn ? `<section class="good"><p><b>Good to know first:</b> ${h(d.warn)}</p></section>` : ''}<section class="card"><h2>What you need</h2><ul class="items">${d.items.map((x) => `<li>${x.endsWith(':') ? `<b>${h(x)}</b>` : h(x)}</li>`).join('')}</ul></section><section class="card"><h2>How to make it</h2><ol class="steps">${d.steps.map((x) => (x.endsWith(':') && x.length < 60 ? `<li class="part"><b>${h(x)}</b></li>` : `<li>${h(x)}</li>`)).join('')}</ol>${PLANT_NOTE(d.steps)}</section>${cookButton(`free:${d.wiki}`)}${wordList([...d.items, ...d.steps])}`;
const shortDate = (d) => { const [y, m, n] = d.split('-').map(Number); return new Intl.DateTimeFormat(locale(), { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(y, m - 1, n)); };
function challengeCard(s) {
  const { pod } = s, c = pod.challenge, d = dayOf(c), me = pod.members[s.me.id];
  const others = Object.entries(pod.members).filter(([id]) => id !== s.me.id).map(([, m]) => m.name);
  const who = others.length ? `With ${others.map(h).join(', ')}` : 'Just you, for now';
  if (d < 0) return `<section class="deep">${podPicture(pod, s.me.id)}<p><b>${h(goalText(c))}</b>, ${c.days} days. ${who}.</p><p>You start on ${shortDate(c.start)}. Time to plan something tasty.</p></section>`;
  const done = me.done.includes(d);
  return `<section class="deep">${podPicture(pod, s.me.id)}<p><b>Day ${d + 1} of ${c.days}.</b> ${h(goalText(c))}. ${who}.</p><button class="pea-button" data-act="done" aria-pressed="${done}">${done ? 'Done today' : 'Mark today as done'}</button><p aria-live="polite">${done ? (others.length ? 'Easy peasy. Let the others know?' : 'Lovely. What was the best bite?') : 'Skipping a day is fine. Tomorrow is a new one.'}</p>${c.kind === 'compost' ? '<p><a href="#compost">How composting works</a></p>' : c.kind === 'local' ? '<p><a href="#cook">See what is in season</a></p>' : ''}<p class="small"><a href="#rewards">${rewardLine(s.peas)}</a></p></section>`;
}
const rewardLine = (peas) => { const n = nextReward(peas); return n ? `${n.need - peas} more ${n.need - peas === 1 ? 'pea opens' : 'peas open'}: ${n.name}` : 'You opened everything. See your rewards'; };
const canGive = /^https:\/\//.test(DONATE_URL) && PLATFORM !== 'ios';
const LOOKS = ['orange', 'green', 'gold', 'pink', 'red'];
const $ = (s, root = document) => root.querySelector(s);
const h = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const now = () => ({ month: new Date().getMonth() + 1, region: store.get().region || guessRegion() });
const press = (act, v, label, on, cls = 'chip') => `<button class="${cls}" data-act="${act}" data-v="${h(v)}" aria-pressed="${!!on}">${h(label)}</button>`;
const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const plate = (look) => `<svg class="${h(look)}" viewBox="0 0 72 72" aria-hidden="true"><circle class="p" cx="36" cy="36" r="35"/><circle class="f" cx="36" cy="36" r="25"/><circle class="b" cx="28" cy="31" r="6"/><circle class="b" cx="43" cy="29" r="5"/><circle class="b" cx="38" cy="45" r="7"/></svg>`;
const made = (id) => {
  const v = store.get().made[id];
  return `<section class="card"><h2>I made this</h2><p>Would you cook it again?</p><div class="three">${press('made', `${id}:yes`, 'Yes', v === 'yes', 'pick')}${press('made', `${id}:tweak`, 'With changes', v === 'tweak', 'pick')}${press('made', `${id}:no`, 'No', v === 'no', 'pick')}</div><p class="small" aria-live="polite">${{ yes: 'Lovely. You can find it under "Cook again".', tweak: 'Tell others what you changed: make your own version.', no: 'Good to know. Not every dish is for everyone.' }[v] ?? 'Only saved on this phone for now.'}</p><a class="back" href="#version-${id}">Make my own version</a></section>`;
};
const servings = (n) => `<div class="person"><h2>For ${n} ${n === 1 ? 'person' : 'people'}</h2><div class="chips"><button class="chip" data-act="fewer" aria-label="Fewer people">−</button><button class="chip" data-act="more" aria-label="More people">+</button></div></div>`;
const DISHES = [['breakfast', 'Breakfast'], ['soup', 'Soup and stew'], ['pasta', 'Pasta and noodles'], ['curry', 'Curry'], ['pulses', 'Beans and lentils'], ['tofu', 'Tofu'], ['grill', 'For the grill'], ['bake', 'Baking'], ['sweet', 'Something sweet'], ['side', 'Side dishes'], ['snack', 'Snacks']];
const effort = (r) => [r.cost === 1 ? 'Low cost' : 'Medium cost', r.needs.length ? { true: 'in season', false: 'not in season' }[inSeason(r, now())] : 'all year', `${r.min} min`, r.pots === 1 ? 'one pot' : ''].filter(Boolean).join(', ');
const ratedAs = (r) => `${r.rated[0].toLocaleString(locale(), { maximumFractionDigits: 2 })} out of 5, ${r.rated[1].toLocaleString(locale())} ratings`;
const recipeCard = (r, extra = '') => `<a class="recipe" href="#recipe-${r.id}">${plate(r.look)}<div><b class="title">${h(r.name)}</b><p class="small">${h(extra || effort(r))}</p>${r.rated ? `<p class="small">${ratedAs(r)}</p>` : ''}</div></a>`;

function podPicture(pod, meId) {
  const others = Object.entries(pod?.members ?? {}).filter(([id]) => id !== meId).slice(0, 4).map(([, m]) => dayKey(new Date(m.at)) === dayKey());
  const spots = [[108, 22], [202, 22], [63, 19], [247, 19]];
  const c = pod?.challenge, mine = c && running(c) ? pod.members[meId].done.includes(dayOf(c)) : !!store.get().checkins[dayKey()];
  return `<svg class="pod" viewBox="0 0 310 104" role="img" aria-label="A pea pod. The pea in the middle is you${mine ? ', and it is filled' : ''}."><path class="shell" d="M6 52C50 2 260 2 304 52C260 102 50 102 6 52Z"/><path class="in" d="M22 52C62 18 248 18 288 52C248 86 62 86 22 52Z"/><path class="stem" d="M304 52q8-12 2-24"/>${spots.map(([x, r], i) => (pod && i < others.length ? `<circle class="${others[i] ? 'on' : 'off'}" cx="${x}" cy="52" r="${r}"/>` : '')).join('')}<circle class="me ${mine ? 'on' : 'off'}" cx="155" cy="52" r="24"/></svg>`;
}

const languageForm = () => `<div class="card field"><label for="ulang">Language</label><select id="ulang" data-in="ulang" translate="no">${Object.entries(NAMES).map(([k, n]) => `<option value="${k}" ${k === (store.get().lang || 'en') ? 'selected' : ''} lang="${k}">${n}</option>`).join('')}</select>${(store.get().lang || 'en') === 'en' ? '' : '<p class="small">This translation is new, and no native speaker has checked it yet. Recipes and answers are still in English.</p>'}</div>`;
const views = {
  welcome() {
    return ['Welcome', `<section class="deep">${podPicture(null, '')}<h1 tabindex="-1">Eat more plants. Together.</h1><p><b>Two peas, one pod. Easy peasy.</b></p><p>Pick someone you like, pick a few days, and do it side by side. You don't have to be vegan, and you don't need an account.</p></section>
      <button class="main" data-act="start" data-v="people">Do it with someone</button>
      <h2>Or start with the food</h2><div class="list">
      <button class="door" data-act="start-tonight"><b>Something good for tonight</b><span>One recipe, one tap</span></button>
      <button class="door" data-act="start" data-v="recipes"><b>Just great recipes</b><span>Cook, plan and shop. Nothing else needed.</span></button>
      <button class="door" data-act="start" data-v="learn"><b>I never really cook</b><span>Start from scratch. Every step explained.</span></button></div>
      <a class="back" href="#fit">Bigger letters, more contrast, or read to me</a>
      <p class="small">You can do all of it later too. Everything stays on this phone. We hope for a world where nobody uses animals for food, and you're welcome here whatever you eat.</p><a class="back" href="#health">Is it healthy? And protein?</a>${installed() ? '' : '<a class="back" href="#install">Put Peasful on your device</a>'}${languageForm()}`, 'today'];
  },
  // One question, one recipe. For people who just want to eat.
  tonight() {
    const kind = TONIGHT.find(([k]) => k === ui.tonight), l = tonight(), r = l[(ui.tonightAt ?? 0) % (l.length || 1)];
    return ['Something good for tonight', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">Something good for tonight</h1><p>Tap what you feel like. You get one recipe.</p><div class="chips" role="group" aria-label="What do you feel like?">${TONIGHT.map(([k, t]) => press('tonight', k, t, kind?.[0] === k)).join('')}</div>
      <div aria-live="polite">${r ? r.card : '<p>Nothing fits what you leave out. Try another kind.</p>'}</div>
      ${r ? `<button class="main" data-act="cook-along" data-v="${r.ref}">Cook it step by step</button>${l.length > 1 ? '<button class="dark" data-act="tonight-next">Something else</button>' : ''}<button class="plain" data-act="recipe-list" data-v="${r.ref}">Put the shopping on my list</button><a class="back" href="#${r.ref.replace(':', '-')}">See the whole recipe</a>${r.items}` : ''}`, 'cook'];
  },
  challenges() {
    const tried = store.get().tried;
    return ['Things to try', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Little things to try</h1><p>Any order, any time. Skip what you don't like.</p>${CHALLENGES.map((c) => {
      const n = c.steps.filter(([id]) => tried.includes(id)).length;
      return `<section class="card"><h2>${h(c.name)}</h2><p>${h(c.intro)}</p><div>${c.steps.map(([id, t, to]) => `<div class="person"><label class="check"><input type="checkbox" id="try-${id}" data-act="tried" data-v="${id}" ${tried.includes(id) ? 'checked' : ''}>${h(t)}</label>${to ? `<a class="back" href="#${to}" aria-label="Go: ${h(t)}">Go</a>` : ''}</div>`).join('')}</div><p class="small" aria-live="polite">${n === c.steps.length ? 'All done. Which one would you do again?' : n ? `${n} tried so far` : 'Pick the one that sounds best'}</p></section>`;
    }).join('')}`, 'today'];
  },
  today() {
    const s = store.get(), quiet = s.start === 'recipes' && !s.pod, c = s.checkins[dayKey()], f = FACTS[ui.fact], shown = Object.keys(s.checkins).length;
    const reply = { all: 'Lovely. What was the best bite?', some: 'Every plant-based meal counts. Thanks for sharing.', no: 'Thanks for being honest. You still fill your pea.' }[c] ?? 'Any answer fills your pea. Showing up is what counts.';
    const next = s.plan?.meals.map((m) => byId(m.id)).find(Boolean);
    const parts = {
      eat: `${s.pod?.challenge && running(s.pod.challenge) ? '<a class="back" href="#feel">How do you feel today?</a>' : `<section class="card"><h2>How did you eat today?</h2><div class="three">${press('eat', 'all', 'All plants', c === 'all', 'pick')}${press('eat', 'some', 'Partly', c === 'some', 'pick')}${press('eat', 'no', 'Not today', c === 'no', 'pick')}</div><p aria-live="polite">${reply}</p><a class="back" href="#feel">And how do you feel?</a></section>`}`,
      dinner: `${kitchen.today()}`,
      plan: `${next ? recipeCard(next, 'First in your cooking plan') : '<a class="main" href="#plan">Plan a few days of cooking</a>'}`,
      fact: `<section class="stack"><p class="small"><b>Good to know</b></p><p>${h(f.t)}</p><p class="small"><a href="${h(f.u)}" target="_blank" rel="noreferrer">${h(f.s)}</a>. <span>${h(f.k)}</span>.</p><button class="link" data-act="fact">Another one</button></section>`,
      week: `${now().region === 'sh' ? '' : `<section class="card"><h2>This week</h2><p translate="no">${h(pick(LISTS.find((x) => x.id === 'week').list[weekOf(dayKey())], s.lang || 'en'))}</p><button class="plain" data-act="send-idea" data-v="week:${weekOf(dayKey())}">Do it with someone</button><a class="back" href="#lists-week">The whole year</a></section>`}`,
      question: `<section class="card"><h2>Question of the day</h2><p translate="no">${h(pick(questionOf(dayKey()), s.lang || 'en'))}</p><button class="plain" data-act="send-question">Send it to someone</button><a class="back" href="#lists-table">More questions</a></section>`,
      lists: `<a class="door" href="#lists"><b>Ideas for every day</b><span>Questions for the table, leftovers, themes for a dinner, and small things that help</span></a>`,
    };
    return ['Today', `<div class="top"><h1 tabindex="-1">Hello${s.me.name ? ` ${h(s.me.name)}` : ''}, good to see you</h1><a class="round" href="#saving" aria-label="Your data and backup"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></a></div>
      ${s.pod?.challenge && dayOf(s.pod.challenge) < s.pod.challenge.days ? challengeCard(s) : ''}${s.pod?.challenge ? '' : quiet ? suggest({ made: s.made, saved: s.saved, avoid: s.plan?.avoid, ...now() }).slice(0, 1).map((t) => recipeCard(t.r, t.why)).join('') : `<section class="deep"><p><b>${s.pod ? `Your pod: ${h(s.pod.name)}` : 'Your pod is just you, for now'}</b></p>${podPicture(s.pod, s.me.id)}${s.pod ? '' : '<p><a href="#together">Start a pod with a friend</a></p>'}</section>`}
      ${plus.goOn()}${timeToAsk(s, canGive) ? `<section class="card" aria-label="A question about supporting Peasful"><h2>Enjoying Peasful?</h2><p>You can support it once with ${AMOUNT}. It keeps the app free for everyone, without ads. If you'd rather not, nothing changes.</p><a class="plain" href="${h(DONATE_URL)}" target="_blank" rel="noreferrer">Yes, give ${AMOUNT} once</a><button class="plain" data-act="not-now">No, continue for free</button><button class="link" data-act="gave">I already gave, don't ask again</button></section>` : ''}
      ${plus.arrange(parts)}
      <a class="dark" href="#help">Help</a><details><summary>More to do here</summary><a class="back" href="#fit">Make it fit you</a><a class="back" href="#front">Choose what you see here</a><a class="back" href="#checks">Checklists</a><a class="back" href="#quiet">A quiet minute</a><a class="back" href="#back">Look back</a><a class="back" href="#challenges">Little things to try</a><a class="back" href="#decide">Help decide what we build next</a><a class="back" href="#support">Support Peasful</a>${installed() ? '' : '<a class="back" href="#install">Put Peasful on your device</a>'}</details>
      ${shown > 1 ? `<p class="small">You've checked in on ${shown} days. There is no streak to lose.</p>` : ''}`, 'today'];
  },
  cook() {
    const { month, region } = now(), s = store.get(), saved = s.saved, on = ui.filters, fresh = growing({ month, region });
    const tips = suggest({ made: s.made, saved, avoid: s.plan?.avoid ?? ui.form.avoid, month, region });
    const tests = { cheap: (r) => r.cost === 1, season: (r) => inSeason(r, now()) !== false, quick: (r) => r.min <= 30, pot: (r) => r.pots <= 1, saved: (r) => saved.includes(r.id), again: (r) => store.get().made[r.id] === 'yes', cold: (r) => !HEATS.oven.test(r.steps.join(' ')), plain: (r) => !HEATS.blend.test(r.steps.join(' ')) };
    const q = ui.cookText.trim().toLowerCase(), hit = (r) => !q || [r.name, ...r.items.map((i) => i[2])].some((x) => `${x} ${tr(x, false)}`.toLowerCase().includes(q));
    const list = RECIPES.filter((r) => hit(r) && (!ui.dishKind || r.tags.includes(ui.dishKind)) && on.every((k) => tests[k](r))).sort(({ quick: (a, b) => a.min - b.min, name: (a, b) => tr(a.name, false).localeCompare(tr(b.name, false)), old: (a, b) => lastMade(a).localeCompare(lastMade(b)) })[ui.cookSort] ?? (() => 0));
    const names = [['cheap', 'Low cost'], ['season', 'In season'], ['quick', 'Under 30 min'], ['pot', 'One pot'], ['saved', 'Saved'], ['again', 'Cook again'], ['cold', 'Without an oven'], ['plain', 'Without a blender']];
    const box = `<div class="field" role="search"><label for="cooktext">Search recipes</label><input id="cooktext" data-in="cookText" value="${h(ui.cookText)}" maxlength="60" autocomplete="off" placeholder="A dish or an ingredient"></div>`;
    if (q) return ['Cook', `<h1 tabindex="-1">Find a recipe</h1>${box}${loved.results(q)}`, 'cook'];
    return ['Cook', `<h1 tabindex="-1">What's growing now</h1>${box}<p>${fresh ? `${MONTHS[month - 1]}: ${fresh.join(', ')}.` : "We don't know yet what grows where you live. Your local market does."}</p><details><summary>${h(REGIONS[region].name)}. Change this</summary><div class="field"><label for="region">Where do you live?</label><select id="region" data-in="region">${Object.entries(REGIONS).map(([k, r]) => `<option value="${k}" ${k === region ? 'selected' : ''}>${h(r.name)}</option>`).join('')}</select></div><p class="small">${s.region ? '' : "We guessed this from your phone's clock. "}A rough guide. It stays on this phone.</p></details>
      <a class="main" href="#tonight">Something good for tonight</a><a class="door" href="#loved"><b>Loved by many cooks</b><span>Recipes with the best ratings we could find</span></a><a class="door" href="#cook-world"><b>Cook the world</b><span>${COOKED.size} dishes from ${new Set(plus.all.map((c) => c.land)).size} countries, with amounts and steps</span></a><a class="door extra" href="#choose"><b>Choose together</b><span>Everyone says yes or no, and you see what you all want</span></a><div class="two"><a class="dark" href="#home">Cook with what I have</a><a class="dark" href="#swap">Make my dish vegan</a><a class="dark" href="#basket">My shopping list</a><a class="dark" href="#week">My week</a></div><a class="door extra" href="#health"><b>Health and protein</b><span>What is true, and what to watch</span></a><a class="door extra" href="#wild"><b>Wild food</b><span>Eight plants that are hard to mistake, and ten dishes</span></a><a class="door" href="#food-guide"><b>The food guide</b><span>Ingredients, meal ideas, dishes from around the world and phrases for eating out</span></a><details><summary>More in the kitchen</summary><div class="two"><a class="dark" href="#plan">Plan my cooking and shopping</a><a class="dark" href="#cookbook">My cookbook</a><a class="dark" href="#kept">What I kept</a><a class="dark" href="#new-dish">Share my recipe</a><a class="dark" href="#eat-out">Eat out for less</a></div><a class="door" href="#learn"><b>New to cooking? Start here</b><span>Five first dishes, from toast to curry. Every step explained.</span></a><a class="door" href="#free"><b>The free recipe library</b><span>Hundreds of vegan recipes from all over the world, opened right here.</span></a></details>
      ${tips.length ? `<h2>Tips for you</h2><div class="list">${tips.map((t) => recipeCard(t.r, t.why)).join('')}</div><p class="small">Worked out on this phone, from what you saved and would cook again.</p><h2>All recipes</h2>` : ''}
      <div class="chips" role="group" aria-label="Kind of dish">${DISHES.map(([k, l]) => press('dish-kind', k, l, ui.dishKind === k)).join('')}</div>
      <div class="chips extra" role="group" aria-label="Filter recipes">${names.map(([k, l]) => press('filter', k, l, on.includes(k))).join('')}</div>
      <div class="field extra"><label for="cooksort">In which order?</label><select id="cooksort" data-in="cookSort">${[['', 'Rated by people first'], ['quick', 'Quickest first'], ['name', 'A to Z'], ['old', 'Not cooked for a long time']].map(([k, l]) => `<option value="${k}" ${(ui.cookSort ?? '') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><button class="plain" data-act="any-recipe">Surprise me with a recipe</button>
      <p class="small" aria-live="polite">${list.length === 1 ? '1 recipe' : `${list.length} recipes`}</p><div class="list">${list.map((r) => recipeCard(r)).join('') || '<p>Nothing fits all of that. Try fewer filters.</p>'}</div>`, 'cook'];
  },
  lists(id) {
    const l = store.get().lang || 'en', t = store.get().tried, g = LISTS.find((x) => x.id === id), count = (x) => x.list.filter((_, i) => t.includes(`idea-${x.id}-${i}`)).length;
    if (!g) return ['Ideas for every day', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Ideas for every day</h1><p>Pick a list. Tick what you did, or send one to a friend.</p><div class="list">${LISTS.map((x) => `<a class="door" href="#lists-${x.id}"><b translate="no">${h(pick(x.name, l))}</b><span>${count(x) ? `${x.list.length} ideas, ${count(x)} done` : `${x.list.length} ideas`}</span></a>`).join('')}</div>`, 'today'];
    return [pick(g.name, l), `<a class="back" href="#lists">All lists</a><h1 tabindex="-1" translate="no">${h(pick(g.name, l))}</h1><p translate="no">${h(pick(g.what, l))}</p><button class="main" data-act="any-idea" data-v="${g.id}">Pick one for me</button>${g.list[ui.ideaPick?.[g.id]] ? `<section class="good" aria-live="polite"><p translate="no">${h(pick(g.list[ui.ideaPick[g.id]], l))}</p></section>` : ''}<section class="card">${g.list.map((x, i) => `<div class="person"><label class="check" translate="no"><input type="checkbox" id="idea-${g.id}-${i}" data-act="tried" data-v="idea-${g.id}-${i}" ${t.includes(`idea-${g.id}-${i}`) ? 'checked' : ''}>${h(pick(x, l))}</label><button class="link" data-act="send-idea" data-v="${g.id}:${i}">Send it</button></div>`).join('')}</section>`, 'today'];
  },
  back() {
    const s = store.get(), rows = [['Days you checked in', Object.keys(s.checkins).length], ['Peas you filled', s.peas], ['Recipes you would cook again', Object.values(s.made).filter((x) => x === 'yes').length], ['Recipes you wrote', s.dishes.filter((d) => d.own).length], ['Ideas you tried', s.tried.length], ['Tables you set', s.tables.filter((t) => t.own).length]].filter(([, n]) => n), again = RECIPES.filter((r) => s.made[r.id] === 'yes');
    return ['Look back', `<a class="back" href="#today">Today</a><h1 tabindex="-1">What you did so far</h1><p>Only on this phone. No scores, and nothing you missed.</p>${rows.length ? `<section class="card"><dl>${rows.map(([k, n]) => `<dt>${k}</dt><dd class="big">${n}</dd>`).join('')}</dl></section>` : '<section class="card"><p>Still empty, and that is fine. Cook something nice first.</p></section>'}<p class="small">You are here since ${shortDate(s.since)}.</p>${again.length ? `<h2>Recipes you would cook again</h2><div class="list">${again.map((r) => recipeCard(r)).join('')}</div>` : ''}`, 'today'];
  },
  recipe(id) {
    const r = byId(id);
    if (!r) return views.cook();
    const saved = store.get().saved.includes(id);
    return [r.name, `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">${h(r.name)}</h1><p>${h(effort(r))}</p>
      <section class="card">${servings(ui.people)}
      <ul class="items">${r.items.map(([n, u, name]) => `<li><b>${h(amount((n * ui.people) / 2, u))}</b> ${h(name)}</li>`).join('')}</ul></section>
      <section class="card"><h2>How to make it</h2><ol class="steps">${r.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section>${cookButton(`recipe:${id}`)}${wordList([...r.items.map((x) => `${x[1]} ${x[2]}`), ...r.steps])}
      <p><b>Allergens:</b> ${h(r.allergens)} Always check the packets.</p><button class="${saved ? 'plain' : 'main'}" data-act="save" data-v="${id}" aria-pressed="${saved}">${saved ? 'Saved' : 'Save this recipe'}</button><button class="plain" data-act="share-card" data-v="recipe:${id}">Make a picture to post</button><button class="plain" data-act="print">Print it</button>
      ${made(id)}${kitchen.extra(`recipe:${id}`, tr(r.name, false), r.items.map(([n, u, name]) => `${amount((n * ui.people) / 2, u)} ${tr(name, false)}`.trim()))}${near(r)}<a class="back" href="#rescue">What went wrong?</a>${wiki.extra(`recipe:${id}`)}${r.rated ? `<section class="card"><h2>Where this comes from</h2><p>${ratedAs(r)}</p><p>Made by <b translate="no">${h(r.rated[2])}</b>, part of the American government. Its recipes are free for everyone.</p><p>Visitors rated it on MyPlate Kitchen, the government's recipe site, until that closed in January 2026.</p><p class="small">We changed cups to grams, made it for two and wrote the steps in our own words. We have not cooked it ourselves yet.</p>${r.ours ? `<p class="small">${h(r.ours)}</p>` : ''}<a class="plain" href="${h(ratedPage(r))}" target="_blank" rel="noreferrer">See the original on MyPlate.food</a></section>` : '<p class="small">Written by us, with AI help. Nobody has cooked or rated it yet, so taste as you go and tell us what to improve.</p>'}`, 'cook'];
  },
  gallery() {
    const s = store.get(), own = s.dishes.filter((d) => d.own && !animalWords(d.items).length), g = ui.gallery, chosen = own.filter((d) => !g.out.includes(d.id));
    return ['My gallery', `<a class="back" href="#cookbook">My cookbook</a><h1 tabindex="-1">Your food as a gallery</h1><p>One web page with your own recipes, each with a picture drawn from its ingredients. It is a file on your phone, and it is yours. Send it, keep it, or put it on any website.</p>
      ${own.length ? `<form class="card" data-form="gallery"><div class="field"><label for="gname">Name of your gallery</label><input id="gname" name="name" required maxlength="60" value="${h(g.name || (s.me.name ? `${s.me.name}` : ''))}"></div><div class="field"><label for="gwords">A few words about it (optional)</label><textarea id="gwords" name="words" rows="3" maxlength="600">${h(g.words)}</textarea></div>
      <fieldset><legend>What do you want to show?</legend>${own.map((d) => `<label class="check"><input type="checkbox" id="g-${d.id}" data-act="show-dish" data-v="${d.id}" ${g.out.includes(d.id) ? '' : 'checked'}><span class="mini" aria-hidden="true">${plateArt(d)}</span><span translate="no">${h(d.name)}</span></label>`).join('')}</fieldset><button class="main" ${chosen.length ? '' : 'disabled'}>Make my gallery</button><p class="small">Everyone who gets the page may use the recipes under CC BY-SA 4.0, with your name. Your notes, check-ins and friends are not in it.</p></form>` : '<p>First write a recipe of your own. Then it can hang here.</p><a class="main" href="#new-dish">Add my recipe</a>'}`, 'cook'];
  },
  cookbook() {
    const all = [...store.get().dishes].reverse(), tags = [...new Set(all.flatMap((d) => d.tags))].sort(), tag = tags.includes(ui.tag) ? ui.tag : '', list = tag ? all.filter((d) => d.tags.includes(tag)) : all;
    return ['My cookbook', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">My cookbook</h1><p>Your own recipes, and the ones friends sent you.</p><a class="main" href="#new-dish">Add my recipe</a><a class="dark" href="#paste">Paste a recipe</a><a class="dark" href="#books">My collections</a><a class="dark" href="#gallery">Make a gallery of my food</a>${tags.length ? `<div class="chips" role="group" aria-label="Show one tag">${tags.map((t) => press('tag', t, t, t === tag)).join('')}</div>` : ''}
      <div class="list">${list.map((d) => `<a class="recipe" href="#my-${d.id}">${plate(LOOKS[parseInt(d.id.slice(-2), 36) % LOOKS.length])}<div><h3>${h(d.name)}</h3><p class="small">${d.wiki ? 'Free recipe, from Wikibooks' : `${d.min} min, ${d.own ? 'by you' : d.by ? `from ${h(d.by)}` : 'from a friend'}`}</p></div></a>`).join('') || '<p>Nothing here yet. What dish do people always ask you for?</p>'}</div>
      <form class="card" data-form="paste-dish"><h2>Got a recipe from a friend?</h2><div class="field"><label for="dcode">Paste their message</label><textarea id="dcode" name="code" rows="2" required></textarea></div><button class="plain">Open it</button></form>`, 'cook'];
  },
  free() {
    const f = ui.free;
    return ['Free recipes', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">Recipes that belong to everyone</h1><p>Written by the volunteers of the Wikibooks Cookbook, a sister of Wikipedia.</p>
      <form class="card" data-form="free"><div class="field"><label for="fq">What do you feel like?</label><input id="fq" name="q" maxlength="60" value="${h(f.search)}" placeholder="lentils, soup, chocolate"></div><button class="main">Find recipes</button><p class="small">Leave it empty to see them all. Your search goes to Wikibooks. They see your internet address, like any website.</p></form><div class="chips" role="group" aria-label="Kitchens and kinds">${['Indian', 'Middle Eastern', 'African', 'Italian', 'Mexican', 'Soup', 'Curry', 'Breakfast', 'Bread', 'Dessert'].map((t) => press('free-tag', t, t, f.search === t)).join('')}</div>
      <p class="small" role="status">${h(f.note)}</p>${f.list?.length ? `<div class="list">${f.list.map((n) => `<a class="door" href="#free-${h(encodeURIComponent(n))}"><b>${h(n)}</b></a>`).join('')}</div>` : ''}
      <section class="card"><h2>More good places</h2><p>These open in your browser, with their own rules and sometimes ads.</p>${LINKS.map((l) => `<p><a class="back" href="${h(l.url)}" target="_blank" rel="noreferrer">${h(l.name)}</a><br>${h(l.what)}</p>`).join('')}</section>`, 'cook'];
  },
  'free-recipe'(name) {
    const f = ui.free, back = '<a class="back" href="#free">Free recipes</a>';
    const kept = store.get().dishes.find((x) => x.wiki === name || (f.name === name && f.dish && x.id === f.dish.id));
    if (f.name !== name) loadFree(name);
    const d = f.dish, page = `<a class="plain" href="${h(wikiPage(name))}" target="_blank" rel="noreferrer">Open the page on Wikibooks</a>`;
    if (!d) return [name, `${back}<h1 tabindex="-1">${h(name)}</h1><p role="status">${h({ '': 'Getting the recipe…', unknown: "We can't find this one in the vegan recipes. It may have moved or changed.", unreadable: "This page is written in a way we can't show properly here." }[f.error] ?? "Wikibooks didn't answer. Check your connection and try again.")}</p>${f.error === 'offline' ? `<button class="main" data-act="free-again" data-v="${h(name)}">Try again</button>` : ''}${f.error && f.error !== 'offline' ? page : ''}`, 'cook'];
    const odd = animalWords(d.items);
    if (odd.length) return [d.name, `${back}<h1 tabindex="-1">${h(d.name)}</h1><section class="good"><p><b>We leave this one out.</b> It is listed as vegan, but it mentions ${odd.map(h).join(', ')}. That can be a plant version, or a mistake on the page.</p></section>${page}<p class="small">Anyone can improve a page on Wikibooks, you too.</p>`, 'cook'];
    return [d.name, `${back}<h1 tabindex="-1">${h(d.name)}</h1>${d.info ? `<p>${h(d.info)}</p>` : ''}${recipeBody(d)}
      ${kept ? `<a class="main" href="#my-${kept.id}">In my cookbook</a>` : '<button class="main" data-act="keep-free">Keep for offline</button>'}<button class="plain" data-act="share-free" data-v="${h(d.wiki)}">Send to friends</button>${credit(d)}`, 'cook'];
  },
  guide() {
    const q = ui.guideText.trim(), found = findAnswers(q), told = Object.keys(store.get().helped).length, link = (g) => `<a class="door" href="#guide-${g.id}"><b>${h(g.q)}</b></a>`;
    return ['Help', `<a class="back" href="#today">Today</a><h1 tabindex="-1">What would you like to know?</h1><div class="field"><label for="gq">Ask in your own words</label><input id="gq" data-in="guideText" value="${h(ui.guideText)}" autocomplete="off" maxlength="200" placeholder="For example: gas from beans"></div>
      ${q ? `<p class="small" role="status">${found.length ? `${found.length} ${found.length === 1 ? 'answer looks' : 'answers look'} like your question` : 'We have no answer to that yet.'}</p><div class="list">${found.map(link).join('')}</div><section class="card"><h2>${found.length ? 'Not what you meant?' : 'Ask a person'}</h2><p>Send your question to someone you know who cooks or eats plant-based. For your health, ask a doctor or dietitian.</p><button class="plain" data-act="ask-person">Send my question</button></section>`
      : '<a class="main" href="#health">Is it healthy? And protein?</a>' + Object.entries(TOPICS).map(([k, name]) => `<h2>${name}</h2><div class="list">${GUIDE.filter((g) => g.topic === k).map(link).join('')}</div>`).join('')}
      <p class="small">Your question stays on this phone until you send it.</p>${told ? '<button class="link" data-act="send-helped">Share which answers helped</button>' : ''}`, 'today'];
  },
  answer(id) {
    const g = GUIDE.find((x) => x.id === id);
    if (!g) return views.guide();
    const v = store.get().helped[id], more = GUIDE.filter((x) => x.topic === g.topic && x.id !== id), at = GUIDE.indexOf(g) % more.length, next = [more[at], more[(at + 1) % more.length]];
    return [g.q, `<a class="back" href="#guide">Help</a><h1 tabindex="-1">${h(g.q)}</h1><section class="card">${g.a.map((x) => `<p>${h(x)}</p>`).join('')}</section>
      ${g.src.length ? `<p class="small">Based on: ${g.src.map(([n, u]) => `<a href="${h(u)}" target="_blank" rel="noreferrer">${h(n)}</a>`).join(', ')}.</p>` : ''}${g.topic === 'body' ? '<p class="small"><b>Draft.</b> No dietitian has checked this text yet. It is general information, not medical advice.</p>' : '<p class="small">From kitchen knowledge. Not yet test-cooked, so taste as you go.</p>'}
      <section class="stack" role="group" aria-label="Did this help?"><b>Did this help?</b><div class="chips">${press('helped', `${id}:yes`, 'Yes', v === 'yes')}${press('helped', `${id}:no`, 'Not yet', v === 'no')}</div>${v === 'no' ? '<p>Thanks for saying so. <button class="link" data-act="ask-person" data-v="' + id + '">Ask someone about it</button></p>' : ''}</section>
      <h2>People also wonder</h2><div class="list">${next.map((x) => `<a class="door" href="#guide-${x.id}"><b>${h(x.q)}</b></a>`).join('')}</div>${g.topic === 'swap' ? '<a class="back" href="#swap">Find the plant version of a whole dish</a>' : ''}`, 'today'];
  },
  host_country() {
    return ['Bring Peasful to your country', `<a class="back" href="#decide">Help decide</a><h1 tabindex="-1">Bring Peasful to your country</h1><p>Food is local. We need people who know what grows, what is on the table and how people talk about it where you live.</p>
      <section class="card"><h2>What a country host does</h2><ul class="steps"><li>Translate, or check a translation</li><li>Tell us which dishes and ingredients belong</li><li>Find cooks, a dietitian and community kitchens</li><li>Point out what we get wrong</li></ul><p>Do what you like, for as long as you like. You are not a legal representative. That is a separate job, with a contract.</p></section>
      <form class="card" data-form="country"><div class="field"><label for="cland">Which country?</label><input id="cland" name="land" required maxlength="60" autocomplete="country-name"></div><div class="field"><label for="clang">Which languages do you speak well?</label><input id="clang" name="langs" maxlength="100"></div><div class="field"><label for="chelp">What would you enjoy doing?</label><textarea id="chelp" name="help" rows="3" maxlength="400"></textarea></div><button class="main">Make my message</button><p class="small">This makes a message that you send yourself, to whoever told you about Peasful. The app keeps no copy.</p></form>`, 'today'];
  },
  rewards() {
    const { peas, early } = store.get();
    return ['Rewards', `<a class="back" href="#together">Together</a><h1 tabindex="-1">What your peas open</h1><p>You filled ${peas} ${peas === 1 ? 'pea' : 'peas'} so far. Each one is a day you did what you planned. A missed day takes nothing away.</p>
      ${REWARDS.map((r) => (isOpen(r, peas, early) ? `<a class="door" href="#${r.to}"><b>${h(r.name)}</b><span>${h(r.what)}</span></a>` : `<section class="card"><h2>${h(r.name)}</h2><p>${h(r.what)}</p><p class="small">Opens at ${r.need} peas.</p><button class="link" data-act="early" data-v="${r.id}" aria-label="Can't wait? Open it now: ${h(r.name)}">Can't wait? Open it now</button></section>`)).join('')}
      <p class="small">Nothing here is really locked. The peas are for the fun of it.</p>`, 'together'];
  },
  compost() {
    return ['Composting', `<a class="back" href="#together">Together</a><h1 tabindex="-1">From peel to soil</h1><p>Your onion skins can feed next year's herbs. It is easier than it sounds, and more fun when you compare heaps with a friend.</p>
      <section class="card"><h2>What goes in</h2><p><b>Greens:</b> ${COMPOST.green}.</p><p><b>Browns:</b> ${COMPOST.brown}.</p><p><b>Leave out:</b> ${COMPOST.out}.</p><p class="small">For a heap or bin outside. Bokashi, worm bins and public collections have their own lists.</p></section>
      <section class="card"><h2>How it works</h2><ol class="steps">${COMPOST.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section>
      ${store.get().pod ? '' : '<button class="main" data-act="try-compost">Do it with someone</button>'}<p class="small">Based on <a href="${COMPOST.url}" target="_blank" rel="noreferrer">home composting advice from the US environment agency</a>. Rules for collections differ per town.</p>`, 'together'];
  },
  economy() {
    return ['A fairer food economy', `<a class="back" href="#rewards">Rewards</a><h1 tabindex="-1">Seven ways to a fairer food economy</h1><p>Pick one that sounds like fun. Food tastes different when you know who grew it.</p>${ECONOMY.map(([t, x]) => `<section class="card"><h2>${h(t)}</h2><p>${h(x)}</p></section>`).join('')}`, 'together'];
  },
  canteen() {
    return ['A message to your canteen', `<a class="back" href="#rewards">Rewards</a><h1 tabindex="-1">Ask your canteen</h1><p>A friendly question from someone who eats there works better than a complaint. Two or three people asking works even better.</p><section class="card"><div class="field"><label for="canteen">Change anything you like</label><textarea id="canteen" data-in="canteen" rows="14">${h(ui.canteen)}</textarea></div><button class="main" data-act="copy-canteen">Copy the message</button><p class="small">You send it yourself. The app keeps no copy.</p></section>`, 'together'];
  },
  host() {
    return ['Start something', `<a class="back" href="#rewards">Rewards</a><h1 tabindex="-1">Start something where you live</h1><p>One dinner a month. That is how a lot of good things began.</p><section class="card"><ol class="steps">${HOST.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section><a class="main" href="#new-table">Set the first table</a>`, 'together'];
  },
  learn() {
    return ['Start from scratch', `<a class="back" href="#cook">Cook</a><h1 tabindex="-1">You can cook. Let's start.</h1><p>Never held a proper knife? Lived on snacks and takeaway? Good, then there is a lot of fun ahead. Take one dish, take your time, and ask anything.</p>
      <h2>Five first dishes</h2><div class="list">${FIRST.map((f) => `<a class="recipe" href="#first-${f.id}">${plate(f.look)}<div><h3>${h(f.name)}</h3><p class="small">${h(f.learn)}</p></div></a>`).join('')}</div>
      <section class="deep"><h2>Easier with someone next to you</h2><p>Ask a friend who cooks to come over, or call them while you do it.</p><a class="main" href="#buddy">Do it with someone</a></section>
      <section class="card"><h2>Help, what now?</h2><a class="back" href="#guide">Questions about food and your body</a>${HELP.map(([q, a, url, src]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p>${url ? `<p class="small"><a href="${h(url)}" target="_blank" rel="noreferrer">${h(src)}</a></p>` : ''}</details>`).join('')}</section>
      <section class="card" id="art"><h2>Play with your food</h2><p aria-live="polite">${h(ART[ui.art])}</p><button class="plain" data-act="art">Another idea</button><p class="small">A plate is a canvas you can eat. There is no wrong way.</p></section>`, 'cook'];
  },
  first(id) {
    const d = FIRST.find((x) => x.id === id);
    if (!d) return views.learn();
    return [d.name, `<a class="back" href="#learn">First dishes</a><h1 tabindex="-1">${h(d.name)}</h1><p>${h(d.info)}</p><p>${h(d.learn)}</p><section class="card"><h2>What you need</h2><ul class="items">${d.items.map((x) => `<li>${h(x)}</li>`).join('')}</ul></section><button class="main" data-act="cook-along" data-v="first:${d.id}">Start cooking</button><p class="small">One step at a time. Written for Peasful and not yet test-cooked, so tell us what was unclear. Always check packets for allergens.</p>`, 'cook'];
  },
  steps() {
    const c = ui.steps, n = c.steps.length, last = c.i === n - 1, w = wordsIn([c.steps[c.i]]), needs = inStep(c.steps[c.i], c.items);
    return [c.name, `<a class="back" href="#${h(c.back)}">Stop cooking</a><h1 tabindex="-1">${h(c.name)}</h1><section class="deep"><p class="small">Step ${c.i + 1} of ${n}</p><p class="now" aria-live="polite">${h(c.steps[c.i])}</p>${clock(true)}${`<div class="chips">${minutesIn(c.steps[c.i]).map((m) => `<button class="chip light" data-act="timer" data-v="${m}">Timer: ${m} min</button>`).join('')}${'speechSynthesis' in window ? '<button class="chip light" data-act="read">Read it to me</button>' : ''}</div>`}<button class="main" data-act="step" data-v="1">${last ? 'Done, let\'s eat' : 'Next step'}</button></section>${c.i ? '<button class="plain" data-act="step" data-v="-1">Back one step</button>' : ''}${needs.length ? `<section class="card"><h2>For this step</h2><ul class="items">${needs.map((x) => `<li>${h(x)}</li>`).join('')}</ul></section>` : ''}
      ${w.length ? `<section class="card"><dl>${w.map(([k, v]) => `<dt><b>${h(k)}</b></dt><dd>${h(v)}</dd>`).join('')}</dl></section>` : ''}
      <details class="card"><summary>What you need</summary><ul class="items">${c.items.map((x) => `<li>${h(x)}</li>`).join('')}</ul></details>
      <form class="card" data-form="question"><div class="field"><label for="ask">Not sure? Ask someone</label><textarea id="ask" name="q" rows="2" maxlength="300" data-in="question" placeholder="Is it supposed to look like this?">${h(ui.question)}</textarea></div><button class="plain">Send my question</button><p class="small">No question is too small. It goes to someone you choose, with this step added. <a href="#learn">Quick help</a></p></form>`, 'cook'];
  },
  install() {
    const mine = deviceOf(navigator.userAgent, navigator.maxTouchPoints), order = Object.keys(DEVICES).sort((a, b) => (b === mine) - (a === mine));
    return ['Put Peasful on your device', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Peasful on all your devices</h1><p>One small app for phone, tablet and computer. No store needed. It opens offline and updates itself.</p>${installed() ? '<section class="good"><p><b>It is installed here.</b> Enjoy.</p></section>' : ui.installer ? '<button class="main" data-act="install">Install it now</button>' : ''}
      ${order.map((k) => `<details class="card" ${k === mine ? 'open' : ''}><summary>${DEVICES[k][0]}</summary><ol class="steps">${DEVICES[k][1].map((x) => `<li>${h(x)}</li>`).join('')}</ol></details>`).join('')}
      <section class="card"><h2>Moving to another device?</h2><p>Each device keeps its own data. <a href="#saving">Make a backup</a> and open it on the other one.</p></section>
      <section class="card"><h2>A friend sent you a link?</h2><p>On iPhone and iPad it opens in Safari, not in the installed app. Copy the message and paste it in the app instead, under Together or My cookbook.</p></section>`, 'today'];
  },
  'new-dish'(id, origin) {
    const d = id ? store.get().dishes.find((x) => x.id === id && x.own) : null, base = d ?? versionOf(origin);
    const v = (k) => h(ui.draft?.[k] ?? (Array.isArray(base?.[k]) ? base[k].join('\n') : base?.[k] ?? ''));
    return [d ? 'Edit recipe' : 'Share my recipe', `<a class="back" href="#cookbook">My cookbook</a><h1 tabindex="-1">${d ? 'Change your recipe' : base ? 'Make it your own' : 'What do you love to cook?'}</h1>${!d && base ? '<p>Change what you like. We keep the link to where it came from.</p>' : ''}
      <form class="card" data-form="dish">${d ? `<input type="hidden" name="id" value="${d.id}">` : ''}
      <div class="field"><label for="dname">Name of the dish</label><input id="dname" name="name" required maxlength="60" value="${v('name')}" placeholder="Make it sound as good as it tastes"></div>
      <div class="two"><div class="field"><label for="dserves">People</label><input id="dserves" name="serves" type="number" inputmode="numeric" min="1" max="50" required value="${v('serves') || (base?.wiki ? '' : 2)}"></div><div class="field"><label for="dmin">Minutes</label><input id="dmin" name="min" type="number" inputmode="numeric" min="1" max="1440" required value="${v('min') || (base?.wiki ? '' : 30)}"></div></div>
      <div class="field"><label for="ditems">Ingredients, one per line</label><textarea id="ditems" name="items" rows="7" required placeholder="200 g red lentils">${v('items')}</textarea></div>
      <div class="field"><label for="dsteps">Steps, one per line</label><textarea id="dsteps" name="steps" rows="7" required placeholder="Fry the onion until golden.">${v('steps')}</textarea></div>
      <div class="field"><label for="dtags">Tags, with commas between them (optional)</label><input id="dtags" name="tags" maxlength="200" value="${h(ui.draft?.tags ?? (base?.tags ?? []).join(', '))}" placeholder="mexican, for a crowd" autocapitalize="none"></div><details><summary>Ideas for tags</summary><div class="chips">${TAG_IDEAS.map((t) => `<button type="button" class="chip" data-act="add-tag" data-v="${t}">${t}</button>`).join('')}</div><p class="small">Or make up your own.</p></details>
      <div class="field"><label for="dfrom">Inspired by (optional)</label><input id="dfrom" name="from" maxlength="120" value="${v('from')}" placeholder="A person, book or website"></div>
      <div class="field"><label for="dvideo">Link to a video (optional)</label><input id="dvideo" name="video" type="url" maxlength="200" value="${v('video')}" placeholder="YouTube or Vimeo"></div>
      <div class="field"><label for="dby">Your first name or nickname</label><input id="dby" name="by" maxlength="24" value="${h(ui.draft?.by ?? d?.by ?? store.get().me.name)}"></div>
      ${ui.hint ? `<section class="good" role="alert"><p><b>Recipes here are fully plant-based.</b> We noticed: ${ui.hint.map(h).join(', ')}.</p><button type="button" class="dark" data-act="say-plant">I mean the plant version</button><p>Or change it above. <a href="#swap">Get ideas for swaps</a></p></section>` : ''}
      <button class="main">Save</button><p class="small">Use your own words for the steps. It stays on this phone until you share it.</p></form>`, 'cook'];
  },
  dish(id) {
    const kept = id ? store.get().dishes.find((x) => x.id === id) : null, d = kept ?? ui.dish;
    if (!d) return views.cookbook();
    if (d.wiki && !animalWords(d.items).length) {
      return [d.name, `<a class="back" href="#cookbook">My cookbook</a><h1 tabindex="-1">${h(d.name)}</h1>${d.info ? `<p>${h(d.info)}</p>` : ''}${recipeBody(d)}${kept ? `${made(d.id)}<button class="plain" data-act="share-free" data-v="${h(d.wiki)}">Send to friends</button><button class="link" data-act="drop-yes" data-v="${d.id}">Remove</button>` : '<button class="main" data-act="keep-dish">Keep in my cookbook</button><button class="link" data-act="no-dish">No thanks</button>'}${credit(d)}`, 'cook'];
    }
    const odd = animalWords(d.items);
    if (ui.eatersOf !== d.id) { ui.eatersOf = d.id; ui.eaters = d.serves; }
    return [d.name, `<a class="back" href="#cookbook">My cookbook</a><h1 tabindex="-1">${h(d.name)}</h1><p>${d.by ? `By ${h(d.by)}. ` : ''}${d.min} min, for ${d.serves} ${d.serves === 1 ? 'person' : 'people'}.${d.from ? ` Inspired by ${h(d.from)}.` : ''}</p>
      ${odd.length ? `<section class="good"><p><b>Not plant-based yet:</b> it mentions ${odd.map(h).join(', ')}. ${kept?.own ? 'Change that before you share it.' : 'Give it a plant-based twist and it can go in your cookbook.'}</p><a class="dark" href="#${kept?.own ? 'edit' : 'version'}-${d.id}">${kept?.own ? 'Change it' : 'Make a plant-based version'}</a></section>` : ''}
      <section class="card">${servings(ui.eaters)}<ul class="items">${d.items.map((x) => `<li>${h(scaleLine(x, ui.eaters / (d.serves || ui.eaters)))}</li>`).join('')}</ul></section>${d.video ? `<a class="plain" href="${h(d.video)}" target="_blank" rel="noreferrer">Watch the video on ${d.video.includes('vimeo') ? 'Vimeo' : 'YouTube'}</a><p class="small">Opens another website, with its own ads and rules. Nothing loads from there until you tap.</p>` : ''}<section class="card"><h2>How to make it</h2><ol class="steps">${d.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></section>${odd.length ? '' : cookButton(`dish:${d.id}`)}${wordList([...d.items, ...d.steps])}
      ${kept ? `${made(d.id)}${kitchen.extra(`my:${d.id}`, d.name, d.items.map((x) => scaleLine(x, ui.eaters / (d.serves || ui.eaters))))}` : ''}${kept ? `${odd.length ? '' : `<button class="main" data-act="share-dish" data-v="${d.id}">Send to friends</button><button class="plain" data-act="share-card" data-v="dish:${d.id}">Make a picture to post</button>`}${d.own ? `<a class="plain" href="#edit-${d.id}">Change it</a>` : ''}${ui.drop === d.id ? `<section class="card"><p><b>Remove this recipe?</b></p><button class="main" data-act="drop-yes" data-v="${d.id}">Yes, remove it</button><button class="plain" data-act="drop-no">Keep it</button></section>` : `<button class="link" data-act="drop" data-v="${d.id}">Remove</button>`}` : `${odd.length ? '' : '<button class="main" data-act="keep-dish">Keep in my cookbook</button>'}<button class="link" data-act="no-dish">No thanks</button>`}
      ${d.tags.length ? `<p class="small">Tags: ${d.tags.map(h).join(', ')}</p>` : ''}<p class="small">Written by a person, not checked by us. Check allergens yourself.</p>`, 'cook'];
  },
  plan() {
    const p = store.get().plan, f = ui.form;
    if (!p) return ['Plan', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">Plan your cooking</h1><p>Tell us a little, and you get the meals and one shopping list.</p>
      <section class="card"><div class="person"><h2>${f.days} ${f.days === 1 ? 'day' : 'days'}</h2><div class="chips"><button class="chip" data-act="days" data-v="-1" aria-label="Fewer days">−</button><button class="chip" data-act="days" data-v="1" aria-label="More days">+</button></div></div>
      <div class="person"><h2>${f.people} ${f.people === 1 ? 'person' : 'people'}</h2><div class="chips"><button class="chip" data-act="eaters" data-v="-1" aria-label="Fewer people">−</button><button class="chip" data-act="eaters" data-v="1" aria-label="More people">+</button></div></div>
      <label class="check"><input type="checkbox" id="twice" data-act="twice" ${f.twice ? 'checked' : ''}>Cook once, eat twice</label></section>
      <section class="card"><h2>What do you feel like?</h2><div class="chips">${WANTS.map(([k, l]) => press('want', k, l, f.wants.includes(k))).join('')}</div></section>
      <section class="card"><h2>Leave out</h2><div class="chips">${AVOID.map(([k, l]) => press('avoid', k, l, f.avoid.includes(k))).join('')}</div><p class="small">For an allergy, please also read every packet. Traces aren't covered here.</p></section>
      <button class="main" data-act="make">Make my plan</button>`, 'cook'];
    const groups = shoppingList(p), count = groups.flatMap((g) => g.items);
    let day = 1;
    return ['Plan', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">Your plan for ${p.people} ${p.people === 1 ? 'person' : 'people'}</h1>
      <div class="list">${p.meals.map((m, i) => {
        const r = byId(m.id), label = m.days === 2 ? `Days ${day} and ${day + 1}, cook once` : `Day ${day}`;
        day += m.days;
        return r ? `<div class="stack">${recipeCard(r, `${label}. ${r.min} min`)}<button class="link" data-act="other" data-v="${i}" aria-label="Pick something else instead of ${h(r.name)}">Something else</button></div>` : '';
      }).join('')}</div>${p.twice ? '<p class="small">Cool leftovers quickly, keep them in the fridge and eat them the next day, piping hot.</p>' : ''}
      <section class="card"><h2>Shopping list</h2><p class="small" aria-live="polite">${count.filter((i) => p.ticked.includes(i.key)).length} of ${count.length} in the basket</p>
      ${groups.map((g) => `<fieldset><legend>${h(g.title)}</legend>${g.items.map((i) => `<label class="check"><input type="checkbox" id="t-${i.key}" data-act="tick" data-v="${i.key}" ${p.ticked.includes(i.key) ? 'checked' : ''}>${h(i.label)}</label>`).join('')}</fieldset>`).join('')}
      <button class="plain" data-act="plan-to-list">Add it to my shopping list</button><button class="plain" data-act="copy-list">Copy the list</button></section><button class="link" data-act="new-plan">Start a new plan</button>`, 'cook'];
  },
  pantry() {
    const found = cookWith(ui.have, store.get().plan?.avoid ?? ui.form.avoid);
    return ['Cook with what I have', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">What do you have at home?</h1><p>Tap what needs eating. Oil, spices and stock don't count.</p>
      <div class="chips" role="group" aria-label="Ingredients">${PANTRY.map((x) => press('have', x, x, ui.have.includes(x))).join('')}</div>
      <p class="small" role="status">${found.length ? 'The best matches first' : ui.have.length ? 'No recipe uses that yet. Try the free recipe library.' : 'Nothing chosen yet'}</p><div class="list">${found.map(({ r, missing }) => recipeCard(r, missing.length ? `You still need: ${missing.join(', ')}` : 'You have everything')).join('')}</div>${ui.have.length ? '<button class="link" data-act="have-none">Start again</button>' : ''}`, 'cook'];
  },
  swap() {
    const q = ui.swapText.trim().toLowerCase(), list = SWAPS.filter((x) => x.name.toLowerCase().includes(q)), x = SWAPS.find((d) => d.name === ui.swap);
    return ['Make my dish vegan', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">What dish do you love?</h1>
      <div class="field"><label for="dish">Find a dish</label><input id="dish" data-in="swapText" value="${h(ui.swapText)}" autocomplete="off" placeholder="For example lasagne"></div>
      <div class="chips" id="dishes">${list.map((d) => press('swap', d.name, d.name, d.name === ui.swap)).join('') || `<p>We don't have that one yet. Think about what you love in it: creamy, smoky or crunchy? The dishes below show how to get each.</p>${SWAPS.map((d) => press('swap', d.name, d.name, d.name === ui.swap)).join('')}`}</div>
      <section class="deep" aria-live="polite"><h2>${h(x.title)}</h2><dl class="swap">${x.s.map(([w, u]) => `<dt>${h(w)}</dt><dd>${h(u)}</dd>`).join('')}</dl></section>
      <p class="small">Contains ${h(x.allergens)}. These ideas still need test-cooking.</p>${x.recipe ? `<a class="main" href="#recipe-${x.recipe}">See a full recipe to start from</a>` : ''}`, 'cook'];
  },
  'eat-out'() {
    const kinds = { kitchen: 'Community or soup kitchen', vegan: 'All vegan', options: 'Vegan options' }, own = store.get().places;
    const order = { kitchen: 0, vegan: 1, options: 2 };
    const list = ui.places && [...ui.places].sort((a, b) => order[a.kind] - order[b.kind] || a.metres - b.metres).slice(0, 40);
    return ['Eat out', `<a class="back" href="#cook">All recipes</a><h1 tabindex="-1">Eat out for less</h1>
      <form class="card" data-form="area"><div class="field"><label for="area">Your area or postcode</label><input id="area" name="area" required maxlength="80" value="${h(ui.area)}" placeholder="For example Neukölln, Berlin"></div><button class="main">Search</button><p class="small">This sends the area you type, and your internet address, to two OpenStreetMap services. Nothing is sent until you press Search.</p></form>
      <p aria-live="polite">${h(ui.placeNote)}</p>${list ? `<div class="list">${list.map((p) => `<article class="card"><h3>${h(p.name)}</h3><p>${kinds[p.kind]}${p.kind === 'kitchen' && !p.veganKnown ? '. Ask if they have a vegan meal' : ''}</p><p class="small">${p.street ? `${h(p.street)}, ` : ''}about ${p.metres < 1000 ? `${Math.max(50, Math.round(p.metres / 50) * 50)} m` : `${(p.metres / 1000).toFixed(1)} km`} away. ${p.hours ? `Hours: ${h(p.hours)}. ` : ''}${p.checked ? `Last checked ${h(p.checked)}.` : 'Not confirmed lately, please ask first.'}</p>${p.map ? `<a href="${h(p.map)}" target="_blank" rel="noreferrer">Open on the map</a>` : ''}</article>`).join('')}</div><p class="small">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. Prices aren't in this data.</p>` : ''}
      <section class="card"><h2>My own places</h2>${own.map((p) => `<div class="person"><div><b>${h(p.name)}</b>${p.note ? `<p class="small">${h(p.note)}</p>` : ''}${press('place-been', p.id, 'Been there', p.been)}</div><button class="link" data-act="drop-place" data-v="${p.id}" aria-label="Remove ${h(p.name)}">Remove</button></div>`).join('')}
      <form class="list" data-form="place"><div class="field"><label for="pname">Name</label><input id="pname" name="name" required maxlength="60"></div><div class="field"><label for="pnote">What's good there?</label><input id="pnote" name="note" maxlength="160"></div><button class="plain">Keep this place</button></form><p class="small">Only you can see these.</p></section>`, 'cook'];
  },
  fun() {
    const l = store.get().lang || 'en', groups = FUN.filter((g) => !ui.funKind || g.id === ui.funKind);
    return ['Fun challenges', `<a class="back" href="#together">Together</a><h1 tabindex="-1">What sounds like fun?</h1><p>Pick one and ask someone to do it with you. They can join from your link, without an account.</p>
      <button class="main" data-act="fun-any">Surprise me</button><div class="chips" role="group" aria-label="Kinds">${press('fun-kind', '', 'All of them', !ui.funKind)}${FUN.map((g) => press('fun-kind', g.id, nameOf(g, l), ui.funKind === g.id)).join('')}</div>
      ${groups.map((g) => `<h2 translate="no">${h(nameOf(g, l))}</h2><div class="list">${g.list.map((x, i) => `<button class="door" data-act="fun" data-v="${g.id}:${i}"><b translate="no">${h(goalOf(x, l))}</b><span>${x[0]} days</span></button>`).join('')}</div>`).join('')}
      <a class="back" href="#buddy">Make up your own</a>`, 'together'];
  },
  buddy() {
    const f = ui.buddy;
    if (store.get().pod) return views.together();
    return ['Do it with someone', `<a class="back" href="#together">Together</a><h1 tabindex="-1">What will you two try?</h1><a class="dark" href="#fun">Show me fun challenges</a><p>Small is fine. Doing it with someone you know makes it easier to keep going, and more fun.</p>
      <form class="card" data-form="buddy"><fieldset><legend>Our goal</legend>${Object.entries(KINDS).map(([k, l]) => `<label class="check"><input type="radio" name="kind" id="kind-${k}" value="${k}" data-act="kind" data-v="${k}" ${f.kind === k ? 'checked' : ''}>${l}</label>`).join('')}</fieldset>
      ${f.kind === 'own' ? `<div class="field"><label for="own">What is it?</label><input id="own" name="own" required maxlength="60" value="${h(f.own)}" data-in="buddyOwn" placeholder="For example no alcohol, or ten minutes of quiet"></div>` : ''}
      <div class="stack" role="group" aria-label="For how long?"><b>For how long?</b><div class="chips">${LENGTHS.map((n) => press('length', n, `${n} days`, f.days === n)).join('')}</div></div>
      <div class="field"><label for="from">Starting on</label><input id="from" name="start" type="date" required min="${dayKey()}" value="${h(f.start || dayKey())}" data-in="buddyStart"></div>
      <div class="field"><label for="bme">Your first name or nickname</label><input id="bme" name="me" required maxlength="24" value="${h(store.get().me.name)}" autocomplete="given-name"></div><button class="main">Next: ask someone</button></form>
      <section class="card"><h2>Got an idea for others?</h2><p>Send this challenge as a tip. They can change it and do it with their own people. Your name is not in it.</p><button class="plain" data-act="share-idea">Send as a tip</button></section>
      <a class="back" href="#decide">Suggest a challenge for everyone</a>`, 'together'];
  },
  together() {
    const talk = () => `<a class="door" href="#letters"><b>Messages</b><span>${social.unread() ? `${social.unread()} new` : 'Private, between you and a friend'}</span></a>`;
    const s = store.get(), pod = s.pod;
    const who = `<div class="field"><label for="me">Your first name or nickname</label><input id="me" name="me" required maxlength="24" value="${h(s.me.name)}" autocomplete="given-name"></div>`;
    const paste = `<form class="card" data-form="paste"><h2>${pod ? 'Got an update from a friend?' : 'Got an invite?'}</h2><div class="field"><label for="code">Paste their message</label><textarea id="code" name="code" rows="2" required></textarea></div><button class="plain">Open it</button></form>`;
    if (ui.invite) return ['Join a pod', `<h1 tabindex="-1">Join ${h(ui.invite.name)}?</h1><p>${Object.values(ui.invite.members).map((m) => h(m.name)).join(', ')} ${Object.keys(ui.invite.members).length === 1 ? 'is' : 'are'} in it. ${ui.invite.challenge ? `<b>${h(goalText(ui.invite.challenge))}</b>, ${ui.invite.challenge.days} days, from ${shortDate(ui.invite.challenge.start)}.` : `The goal is ${ui.invite.goal} plant-based meals together.`}</p>${store.get().start || pod ? '' : '<section class="good"><p><b>New here?</b> Peasful is a free app for eating more plants together. No account needed, and you can skip any day.</p></section>'}${pod ? `<p><b>You can be in one pod at a time.</b> Joining means leaving ${h(pod.name)}.</p>` : ''}<form class="card" data-form="join">${who}<button class="main">Join the pod</button></form><button class="link" data-act="no-join">Not now</button>`, 'together'];
    if (!pod) return ['Together', `<h1 tabindex="-1">Better with friends</h1>${talk()}<a class="door" href="#fun"><b>Fun challenges</b><span>Around the world, make it yourself, play with colour, and more</span></a><a class="main" href="#buddy">Take on a challenge with someone</a><a class="dark" href="#community">Community: ask, share and decide</a><a class="dark" href="#events">Events: come, or start one</a><a class="dark" href="#tables">Eat together: open tables</a><p>In one study, people encouraged to bring a friend kept up the change longer. A pod is you and anyone you like, whatever they eat today.</p>
      <form class="card" data-form="pod"><h2>Or collect meals with a group</h2>${who}<div class="field"><label for="podname">Name of your pod</label><input id="podname" name="name" required maxlength="40" placeholder="Sunday Soup Club"></div><div class="field"><label for="goal">Plant-based meals to reach together</label><input id="goal" name="goal" type="number" inputmode="numeric" min="1" max="9999" value="50" required></div><button class="main">Start</button></form>${paste}<a class="back" href="#statement">See our statement</a>`, 'together'];
    if (pod.challenge) {
      const c = pod.challenge, d = dayOf(c), alone = Object.keys(pod.members).length === 1, all = Object.values(pod.members).reduce((n, m) => n + m.done.length, 0);
      return ['Together', `<h1 tabindex="-1">${h(goalText(c))}</h1>${d >= c.days ? `<section class="deep"><h2>That was it. How was it?</h2><p>${alone ? 'You' : 'Together you'} filled ${all} ${all === 1 ? 'pea' : 'peas'}. What was the best thing you ate?</p></section><a class="main" href="#new-table">Celebrate: cook for someone</a><button class="plain" data-act="again">Pick a new challenge</button>` : challengeCard(s)}
        ${alone && d < c.days ? `<section class="good"><h2>Who will you ask?</h2><p>Someone you eat with, see at work or call often. You only need one person who says "sure, why not".</p><button class="dark" data-act="share">Send the invitation</button><p>No one in mind yet? Start on your own and ask someone along the way. Or meet people at an <a href="#tables">open table</a>.</p></section>` : ''}
        <section class="card">${Object.entries(pod.members).map(([id, m]) => `<div class="stack"><div class="person"><b>${h(m.name)}${id === s.me.id ? ' (you)' : ''}</b><span>${m.done.length} of ${c.days}</span></div><div class="peas" aria-hidden="true">${Array.from({ length: c.days }, (_, i) => `<i class="${m.done.includes(i) ? 'full' : i === d ? 'now' : ''}"></i>`).join('')}</div></div>`).join('')}</section>
        ${alone ? '' : `<button class="main" data-act="share">Send my update</button><button class="plain" data-act="help">Ask for a hand</button><p class="small">${net.on() ? 'Friends with an account see your progress by itself. Everyone else needs a message from you.' : 'Your friends see your progress when you send an update. The message holds nicknames, the goal and which days are done.'}</p>`}${paste}
        ${d < c.days ? `<details class="card"><summary>Remind me</summary><form class="stack wide" data-form="remind"><p>Your own calendar can ring each day. We don't see it.</p><div class="field"><label for="rtime">At what time?</label><input id="rtime" name="time" type="time" required value="17:30"></div><button class="plain">Put it in my calendar</button></form></details>` : ''}<a class="door" href="#lists-buddy"><b translate="no">${h(pick(LISTS[1].name, s.lang || 'en'))}</b></a>
        ${talk()}<a class="dark" href="#community">Community: ask, share and decide</a><a class="dark" href="#events">Events: come, or start one</a><a class="dark" href="#tables">Eat together: open tables</a><a class="back" href="#rewards">What your peas open</a><button class="link" data-act="leave">Stop this challenge</button>`, 'together'];
    }
    const total = podTotal(pod), mine = pod.members[s.me.id]?.meals ?? 0, done = total >= pod.goal;
    return ['Together', `<h1 tabindex="-1">${h(pod.name)}</h1><a class="dark" href="#community">Community: ask, share and decide</a><a class="dark" href="#events">Events: come, or start one</a><a class="dark" href="#tables">Eat together: open tables</a><section class="deep"><p>Our goal: ${pod.goal} plant-based meals</p><p class="big">${total} so far</p><progress max="${pod.goal}" value="${Math.min(total, pod.goal)}" aria-label="Meals shared"></progress><p>${done ? 'You did it. Pick your reward: cook a big meal together, give one to a food bank, or <a href="#change">write a letter</a>.' : 'When you get there, you choose what to do with it.'}</p></section>
      <button class="main" data-act="meal">I had a plant-based meal</button>${mine ? '<button class="link" data-act="unmeal">Take one back</button>' : ''}
      <section class="card">${Object.entries(pod.members).map(([id, m]) => `<div class="person"><b>${h(m.name)}${id === s.me.id ? ' (you)' : ''}</b><span>${m.meals} ${m.meals === 1 ? 'meal' : 'meals'}</span></div>`).join('')}</section>
      <section class="card"><h2>Share your update</h2><p>Your pod has no server. You send friends a message, they open it, and the numbers add up.</p><button class="main" data-act="share">Invite or update friends</button><p class="small">The message holds your pod's nicknames and meal counts. Nothing about how you feel or eat.</p></section>${paste}
      <a class="back" href="#statement">See our statement</a><button class="link" data-act="leave">Leave this pod</button>`, 'together'];
  },
  tables() {
    const list = [...store.get().tables].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return ['Open tables', `<a class="back" href="#together">Together</a><h1 tabindex="-1">Come and eat with us</h1><p>Cook for a few people at home, or help a community kitchen fill its table.</p><a class="main" href="#new-table">Set a table</a>
      <div class="list">${list.map((t) => `<a class="recipe" href="#table-${t.id}">${plate(LOOKS[parseInt(t.id.slice(-2), 36) % LOOKS.length])}<div><h3>${h(t.dish)}</h3><p class="small">${when(t)}, ${h(t.area)}. ${t.own ? `${free(t)} of ${t.online} seats free${t.guests.some((g) => !g.ok) ? ', someone is asking to join' : ''}` : `With ${h(t.by)}`}</p></div></a>`).join('')}</div>
      <form class="card" data-form="paste-table"><h2>Got an invitation or a request?</h2><div class="field"><label for="tcode">Paste the message</label><textarea id="tcode" name="code" rows="2" required></textarea></div><button class="plain">Open it</button></form>`, 'together'];
  },
  'new-table'() {
    const v = (k, or = '') => h(ui.draft?.[k] ?? or), kind = ui.draft?.kind ?? 'home';
    return ['Set a table', `<a class="back" href="#tables">Open tables</a><h1 tabindex="-1">What are you cooking?</h1><form class="card" data-form="table">
      <div class="field"><label for="tdish">Dish, all plant-based</label><input id="tdish" name="dish" required maxlength="60" value="${v('dish')}"></div>
      <div class="field"><label for="tcontains">What is in it that people can be allergic to?</label><input id="tcontains" name="contains" required maxlength="160" value="${v('contains')}" placeholder="For example wheat, soy, nuts. Or: none that I know of"></div>
      <div class="two"><div class="field"><label for="tdate">Date</label><input id="tdate" name="date" type="date" required min="${dayKey()}" value="${v('date', dayKey())}"></div><div class="field"><label for="ttime">Time</label><input id="ttime" name="time" type="time" required value="${v('time', '19:00')}"></div></div>
      <fieldset><legend>Where?</legend><label class="check"><input type="radio" name="kind" value="home" ${kind === 'home' ? 'checked' : ''}>At my home</label><label class="check"><input type="radio" name="kind" value="public" ${kind === 'public' ? 'checked' : ''}>In a community kitchen or other public place</label></fieldset>
      <div class="field"><label for="tarea">Neighbourhood or name of the public place</label><input id="tarea" name="area" required maxlength="40" value="${v('area')}"><p class="small">Never your home address. You send that yourself, to guests you said yes to.</p></div>
      <div class="two"><div class="field"><label for="tseats">Seats for guests</label><input id="tseats" name="seats" type="number" inputmode="numeric" min="1" max="500" required value="${v('seats', 5)}"></div><div class="field"><label for="tonline">Of those, through the app</label><input id="tonline" name="online" type="number" inputmode="numeric" min="1" max="500" value="${v('online')}" placeholder="All"></div></div>
      <p class="small">Cooking for 80? Give away 10 here and keep 70 for neighbours who just walk in.</p>
      <div class="field"><label for="tcost">Share in the costs (optional)</label><input id="tcost" name="cost" maxlength="30" value="${v('cost')}" placeholder="Free, or about €3 for groceries"></div>
      <div class="field"><label for="tnote">Anything else? (optional)</label><input id="tnote" name="note" maxlength="200" value="${v('note')}" placeholder="Stairs, pets, bring a drink"></div>
      <div class="field"><label for="tby">Your first name or nickname</label><input id="tby" name="by" required maxlength="24" value="${v('by', store.get().me.name)}"></div>
      <label class="check"><input type="checkbox" name="adult" required>I am 18 or older</label><button class="main">Make the invitation</button><p class="small">Only ask for a share of the groceries. Asking more, or doing this often, can make you a food business with its own rules. Check what applies where you live.</p></form>`, 'together'];
  },
  table(id) {
    const s = store.get(), t = id ? s.tables.find((x) => x.id === id) : ui.table;
    if (!t) return views.tables();
    const left = free(t), over = t.date < dayKey(), rest = t.seats - t.online;
    const info = `<a class="back" href="#tables">Open tables</a><h1 tabindex="-1">${h(t.dish)}</h1><section class="deep"><p class="big">${when(t)}</p><p>With ${h(t.by)}, ${t.kind === 'home' ? `at home in ${h(t.area)}` : `at ${h(t.area)}`}.</p><p>${t.cost ? `Costs: ${h(t.cost)}.` : 'Free.'}${rest ? ` ${t.online} of ${t.seats} seats go through the app. The other ${rest} are for people who hear about it another way.` : ''}</p></section><p><b>Contains:</b> ${h(t.contains)}. Ask the host if you have an allergy.</p>${t.note ? `<p>${h(t.note)}</p>` : ''}`;
    if (t.own) return [t.dish, `${info}<button class="main" data-act="share-table" data-v="${t.id}">Send the invitation</button><button class="plain" data-act="calendar" data-v="${t.id}">Add to my calendar</button><p class="small">Anyone who gets the link can read this and ask to join. Your guests are not in it.</p>
      <section class="card"><h2>${left} of ${t.online} seats free</h2>${t.guests.map((g) => `<div class="stack"><b>${h(g.name)}${g.n > 1 ? `, group of ${g.n}` : ''}</b>${g.diet ? `<p>Please note: ${h(g.diet)}</p>` : ''}${g.ok ? `<p class="small">Welcome. You said yes.</p><div class="two"><button class="chip" data-act="tell" data-v="${t.id}:${g.id}">Send the yes</button><button class="chip" data-act="guest-no" data-v="${t.id}:${g.id}" aria-label="Take back the place of ${h(g.name)}">Take back</button></div>` : `<div class="two"><button class="chip" data-act="guest-yes" data-v="${t.id}:${g.id}" aria-label="Say yes to ${h(g.name)}">Yes, welcome</button><button class="chip" data-act="guest-no" data-v="${t.id}:${g.id}" aria-label="Say no to ${h(g.name)}">No</button></div>`}</div>`).join('') || '<p>No requests yet. When someone sends you one, open their link or paste it under Open tables.</p>'}</section>${SAFE}
      ${ui.drop === t.id ? `<section class="card"><p><b>Cancel this table?</b> Tell your guests yourself too.</p><button class="main" data-act="table-yes" data-v="${t.id}">Yes, cancel it</button><button class="plain" data-act="drop-no">Keep it</button></section>` : `<button class="link" data-act="drop" data-v="${t.id}">Cancel this table</button>`}`, 'together'];
    if (over) return [t.dish, `${info}<p><b>This one is over.</b> Maybe set a table yourself?</p>`, 'together'];
    return [t.dish, `${info}${ui.asked === t.id ? '<p class="good" role="status">Your request is ready to send. You have a place once the host says yes.</p>' : ''}<button class="plain" data-act="calendar" data-v="${t.id}">Add to my calendar</button>
      <form class="card" data-form="ask"><h2>Ask to join</h2><div class="field"><label for="gname">Your first name or nickname</label><input id="gname" name="name" required maxlength="24" value="${h(s.me.name)}"></div>
      <div class="field"><label for="gn">How many people?</label><input id="gn" name="n" type="number" inputmode="numeric" min="1" max="${MAX_GROUP}" value="1" required></div><div class="field"><label for="gdiet">Allergies the host must know about (optional)</label><input id="gdiet" name="diet" maxlength="120"></div>
      ${t.kind === 'home' ? '<label class="check"><input type="checkbox" name="adult" required>Everyone in my group is 18 or older</label>' : ''}<button class="main">Make my request</button><p class="small">This makes a message for you to send back to the host. Only they get it.</p></form>${SAFE}`, 'together'];
  },
  letter(topic = '') {
    if (ui.topic !== topic) { ui.topic = topic; ui.letter = null; }
    const l = ui.letter, animals = topic === 'animals', asks = animals ? ANIMAL_ASKS : ASKS;
    return ['Write to someone who decides', `<a class="back" href="#change">Change</a><h1 tabindex="-1">${animals ? 'A letter for the animals' : 'Make vegetables cheaper'}</h1>${animals ? '<p>In December 2026, the European Commission <a href="https://commission.europa.eu/news-and-media/news/higher-animal-welfare-standards-eu-2026-12-09_en" target="_blank" rel="noreferrer">proposed a ban on cages for poultry</a>. The European Parliament and the member states decide what becomes of it.</p>' : ''}<p>Write to your representative in your own words. Personal letters carry more weight than copied ones.</p>
      <form class="card" data-form="letter"><div class="field"><label for="why">Why does this matter to you?</label><textarea id="why" data-in="why" rows="4" required maxlength="1500" placeholder="${animals ? 'For example, an animal you knew' : 'For example, what your weekly shop costs'}">${h(ui.why)}</textarea></div>
      <fieldset><legend>What would you like to ask for?</legend>${asks.map(([k, t]) => `<label class="check"><input type="checkbox" id="ask-${k}" data-act="ask" data-v="${k}" ${ui.asks.includes(k) ? 'checked' : ''}>${t}</label>`).join('')}</fieldset>
      <div class="field"><label for="lang">Language of the letter</label><select id="lang" data-in="lang">${LANGUAGES.map(([c, n]) => `<option value="${c}" ${c === ui.lang ? 'selected' : ''}>${n}</option>`).join('')}</select></div><button class="main">Write my letter</button></form>
      <details><summary>See the arguments on both sides</summary><p>${animals ? 'For: animals can suffer, and many people want them to have better lives. Against: better housing costs farmers money, food may get dearer, and imports from places with weaker rules could take over.</p></details>' : `For: studies expect better diets and lower emissions when vegetables get cheaper and meat gets dearer. Against: food taxes weigh more on people with low incomes, can hurt farmers, and some feel the state shouldn't steer what we eat.</p></details>`}
      ${l ? `<section class="card"><h2>Your letter</h2><div class="field"><label for="body">Change anything you like</label><textarea id="body" data-in="body" rows="14">${h(l.body)}</textarea></div><button class="main" data-act="copy-letter">Copy the letter</button><button class="plain" data-act="mail">Open in my email app</button>
      <p>Find who represents you: <a href="https://www.bundestag.de/abgeordnete" target="_blank" rel="noreferrer">Bundestag</a>, <a href="https://www.tweedekamer.nl/kamerleden_en_commissies/alle_kamerleden" target="_blank" rel="noreferrer">Tweede Kamer</a>, <a href="https://www.europarl.europa.eu/meps/en/home" target="_blank" rel="noreferrer">European Parliament</a>.</p><p class="small">You send it yourself. The app keeps no copy once you close it.</p></section>` : ''}`, 'change'];
  },
  statement() {
    const on = store.get().voice;
    return ['Our statement', `<a class="back" href="#together">Your pod</a><section class="deep"><h1 tabindex="-1">Come and eat with us</h1><p>We cook food we love, and no animal has to suffer for it.</p><p>It can be easy. It can be cheap. It can be healthy, with a little know-how. Above all, it is delicious.</p><p>Some of us are vegan. Some of us are just starting. Nobody here is keeping score.</p><p>We want good plant-based food to be normal and affordable everywhere. We ask those who set the rules to make the kind choice the easy one.</p><p>Start where you are. Bring a friend. There's room at the table.</p></section>
      <button class="${on ? 'plain' : 'main'}" data-act="voice" aria-pressed="${on}">${on ? "You're with us" : 'I agree with this'}</button><p>${on ? 'Saved on this phone. ' : ''}${net.open() ? 'We only count you if you ask us to.' : 'The shared count isn\'t open yet, so nothing is sent. When it opens, we\'ll ask you first.'}</p>${net.open() && net.on() ? `<button class="plain" data-act="count-me">${net.me()?.voice ? 'Stop counting me' : 'Count me in, without my name'}</button>` : ''}`, 'together'];
  },
  feel() {
    const s = store.get(), d = s.feel[dayKey()] ?? {}, low = Object.values(d).includes('Low'), long = lowForTwoWeeks(s.feel);
    return ['How you feel', `<a class="back" href="#today">Today</a><h1 tabindex="-1">How's your body doing?</h1><p>${net.on() ? 'Only you can see this. It goes into your locked copy, which we can\'t read.' : 'Only you can see this. It stays on this phone.'}</p>
      <section class="card">${FEELINGS.map((f) => `<div class="stack" role="group" aria-label="${f}"><h2>${f}</h2><div class="three">${['Low', 'Okay', 'Good'].map((v) => press('feel', `${f}:${v}`, v, d[f] === v, 'pick')).join('')}</div></div>`).join('')}</section>
      <label class="card check"><input type="checkbox" id="b12" data-act="b12" ${s.b12 ? 'checked' : ''}>I have a regular source of vitamin B12</label>
      <section class="${low ? 'alert' : 'good'}" aria-live="polite">${long ? '<p><b>You have had low days for two weeks. Please talk to a doctor.</b> It may have nothing to do with food, and it is worth checking.</p>' : low ? '<p>Sorry it\'s a rough day. If it lasts more than two weeks, or worries you, please see a doctor. You can ease off any time.</p>' : '<p>Eating fully vegan? Vitamin B12 needs a supplement or enough fortified food. Iodine, iron, calcium, vitamin D and omega-3 deserve a look too.</p>'}</section>
      <p><b>See a doctor soon</b> if you have numb or tingling hands or feet, constant tiredness, or weight loss you can't explain.</p><p class="small">Pregnant, breastfeeding, under 18, older or living with an illness? Please talk to a doctor or dietitian before changing how you eat. This app doesn't give medical advice.</p>`, 'today'];
  },
  saving() {
    const s = store.get();
    return ['Your data', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Your data, your way</h1><p>${net.on() ? 'Your data is on this device, and a locked copy is in your account.' : 'Everything is on this phone only. There is no tracking.'}</p>${languageForm()}${store.works() ? '' : '<p class="alert">This browser won\'t let us save. Your progress disappears when you close the page.</p>'}
      <section class="card"><h2>Light or dark</h2><div class="three">${[['', 'As my phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => press('look', k, l, s.look === k, 'pick')).join('')}</div></section>
      <a class="door" href="#fit"><b>Make it fit you</b><span>Bigger letters, more contrast, reading aloud, calmer screens</span></a>
      <form class="card" data-form="name"><div class="field"><label for="myname">What should we call you?</label><input id="myname" name="name" maxlength="24" value="${h(s.me.name)}"></div><button class="plain">Save name</button></form>
      <form class="card" data-form="backup"><h2>Make a backup</h2><p>You get a locked file for a new phone, or in case you lose this one.</p><div class="field"><label for="pw">Choose a password, at least 10 characters</label><input id="pw" name="pw" type="password" minlength="10" required autocomplete="new-password"></div><button class="main">Make my backup</button><p class="small">We can't recover this password. Please write it down.</p></form>
      <form class="card" data-form="restore"><h2>Open a backup</h2><div class="field"><label for="file">Backup file</label><input id="file" name="file" type="file" accept=".peasful,application/json" required></div><div class="field"><label for="pw2">Its password</label><input id="pw2" name="pw" type="password" required autocomplete="off"></div><button class="plain">Open it</button><p class="small">This replaces what is on this phone now.</p></form>
      <section class="card"><h2>All your devices in step</h2><p>${net.open() ? 'With an account, always optional. We can\'t read what you sync.' : 'Coming soon, and always optional. We won\'t be able to read what you sync.'}</p>${net.open() ? '<a class="plain" href="#account">My account</a>' : ''}</section>
      <section class="card"><h2>Delete everything</h2>${ui.wipe ? `<p><b>This can't be undone.</b></p>${net.on() ? '<p>This empties this device. To delete your account too, do that first under My account.</p>' : ''}<button class="main" data-act="wipe-yes">Yes, delete it all</button><button class="plain" data-act="wipe-no">Keep it</button>` : '<button class="plain" data-act="wipe">Delete my data</button>'}</section><a class="back" href="#privacy">Privacy, in plain words</a>`, 'today'];
  },
  decide() {
    const picks = store.get().picks;
    return ['Help decide', `<a class="back" href="#today">Today</a><h1 tabindex="-1">What should we build next?</h1>${net.open() ? '<a class="main" href="#ideas">Discuss and vote in the community</a>' : ''}<p>This app belongs to the people who use it. Vote for everything you would like.</p><a class="door" href="#my-country"><b>Bring Peasful to your country</b><span>We are looking for hosts all over the world.</span></a>
      <section class="card"><h2>Ideas</h2>${IDEAS.map(([k, l]) => `<div class="person"><b id="idea-${k}">${h(l)}</b>${press('pick', k, 'I want this', picks.includes(k)).replace('<button', `<button aria-describedby="idea-${k}"`)}</div>`).join('')}</section>
      <section class="card"><div class="field"><label for="idea">Something we haven't thought of?</label><textarea id="idea" data-in="idea" rows="3" maxlength="500">${h(ui.idea)}</textarea></div><button class="main" data-act="send-votes">Share my votes</button><p class="small">There is no voting server yet. This makes a message you can send to whoever invited you to test the app. Your choices are advice for now, not a binding vote.</p></section>
      <section class="card"><h2>Our core values</h2><p>All of us eat. That is where we start. Almost everything is open to change, except the heart of it.</p><ol class="steps"><li><b>Everyone who eats belongs.</b> We don't ask what you eat, where you come from or what you can do. If someone can't take part, because of money, a disability, a language or an old phone, that is ours to fix.</li><li><b>Plants on the plate.</b> Every recipe is free of animal ingredients. We work, cheerfully, towards a world where nobody uses animals for food.</li><li><b>Together, and kindly.</b> Change starts with people who know each other. Nobody is shamed, ranked or pushed.</li><li><b>Free and private.</b> Every feature is free. No ads, no tracking, no selling of data, and never an account you must have.</li><li><b>Shared by all.</b> The open recipes and the code belong to everyone, never to one company. Anyone may use them and build on them.</li><li><b>Honest.</b> We say what we know, how sure we are, and what speaks against us. Evidence decides about health and safety, not votes.</li><li><b>Decided together.</b> One person, one vote. Money, followers and early membership give nobody extra say.</li></ol><p class="small">Changing what one of these means takes two thirds of the votes, twice, three months apart. That goes for the founder too. They are a proposal until the first users have had their say.</p></section>`, 'today'];
  },
  support() {
    const { gave } = store.get();
    return ['Support Peasful', `<a class="back" href="#today">Today</a><h1 tabindex="-1">Keep it free for everyone</h1><p>No ads, and nothing locked away. Everything in the app stays free, whether you give or not.</p>
      <section class="card"><h2>What gifts pay for</h2><p>In this order. You can say which one your gift is for.</p></section>${GOALS.map((g) => `<section class="card"><h2>${h(g.name)}</h2><p>${h(g.why)}</p><p class="small">${g.cost ? `Costs: ${g.src ? `<a href="${h(g.src)}" target="_blank" rel="noreferrer">${h(g.cost)}</a>` : h(g.cost)}` : "We don't know the cost yet. We ask for quotes first, and show them here."}</p><p><b>€${g.got} received</b></p></section>`).join('')}<section class="card"><p>We'll publish what comes in and where it goes.</p>${canGive ? `${gave ? '<p><b>Thank you for giving.</b> We won\'t ask again.</p>' : ''}<a class="main" href="${h(DONATE_URL)}" target="_blank" rel="noreferrer">Give ${AMOUNT} once</a><p>Your gift goes to <b translate="no">${h(RECEIVER)}</b>.</p>${gave ? '' : '<button class="link" data-act="gave">I already gave, don\'t ask again</button>'}<p class="small">After 30 days, the app may ask this once on the Today screen. If you say no, it waits at least 30 days. This opens another website, with its own privacy rules. The app doesn't see what you give.</p>` : '<p><b>Giving isn\'t open yet.</b> We are setting up a page where everyone can see the income and spending.</p>'}</section>
      <a class="door" href="#open-book"><b>The open book</b><span>Who decides, what came in and went out, and what is not finished</span></a><a class="door" href="#friends"><b>Who stands behind us</b><span>Organisations that promised to help</span></a><section class="card"><h2>Help without money</h2><p>Cook a recipe and tell us what to improve, translate, check facts, or invite a friend.</p><p>Do you build with an AI agent? Whatever the brand, there is a list of tasks waiting.</p><a class="back" href="${h(SOURCE_URL)}/blob/main/HELP-WANTED.md" target="_blank" rel="noreferrer">See the tasks</a></section>
      <section class="card"><h2>Open to everyone</h2><p>Started by ${h(MAKER)}. The code is open source under the AGPL, and the recipes and texts are free to share under CC BY-SA 4.0, like Wikipedia. They belong to everyone, not to us.</p><a class="back" href="${h(SOURCE_URL)}" target="_blank" rel="noreferrer">See the code and the plans</a></section>`, 'today'];
  },
  friends() {
    return ['Who stands behind us', `<a class="back" href="#support">Support Peasful</a><h1 tabindex="-1">Who stands behind us</h1><p>Groups, institutes, companies and parties that promised to help. We say what each of them does, so you can judge for yourself.</p>
      ${FRIENDS.length ? Object.entries(FRIEND_KINDS).map(([k, l]) => { const list = FRIENDS.filter((f) => f.kind === k); return list.length ? `<h2>${l}</h2><div class="list">${list.map((f) => `<section class="card" translate="no"><h3><a href="${h(f.url)}" target="_blank" rel="noreferrer">${h(f.name)}</a></h3><p>${h(f.what)}</p><p class="small">${h(f.since)}</p></section>`).join('')}</div>` : ''; }).join('') : '<section class="card"><p><b>Nobody yet.</b> We only show names after a real promise, never as decoration.</p></section>'}
      <section class="card"><h2>What helpers get, and what not</h2><ul class="steps"><li>A thank-you on this page, with what they give</li><li>No say in the app, the recipes or the facts</li><li>No data about anyone, not even totals that others can't see</li><li>No ads and no better place in a list</li></ul><p class="small">We don't take money from companies that sell animal products, or from political parties. Parties can agree with our statement, whatever their colour.</p></section>
      <section class="card"><h2>Does your group want to help?</h2><p>Tell the person who showed you Peasful, or write to us through the project page.</p><a class="back" href="${h(SOURCE_URL)}" target="_blank" rel="noreferrer">See the code and the plans</a></section>`, 'today'];
  },
  privacy() {
    return ['Privacy', `<a class="back" href="#saving">Your data</a><h1 tabindex="-1">Privacy, in plain words</h1><a class="door" href="#who-sees"><b>Who can see what?</b><span>The whole list, private and public</span></a><a class="door" href="#privacy-statement"><b>Privacy statement</b><span>The official one, with your rights</span></a><section class="card"><h2>What we store about you</h2><p>Without an account: nothing. Your check-ins, notes, plans, region and pod are saved in this browser, on this device.</p><h2>If you make an account</h2><ul class="steps"><li>No email or phone number. You get a key that is made on your device, and you choose a code. We never see either of them.</li><li>Your data is locked on your device first. The server keeps a copy it can't read, and so does the shared progress of your pod.</li><li>The server knows when your account was made and roughly when you last used it, and when a copy changed.</li><li>What you post in the community is public, with the name you chose. Your votes and reports are stored with your account number. Others only see totals, but whoever runs the server could look them up.</li><li>Private messages are locked on your phone, and only your friend can open them. We see who writes to whom, and when. After 1, 7 or 30 days they are gone. Locked, they can stay in a backup for up to 31 more days.</li><li>What you ask the team is not locked, so that the team can answer. Only you and the team can read it. Closed questions go after 180 days.</li><li>What you share with friends is locked on your phone. Only friends can open it. The server does see who is friends with whom, and when something was posted.</li><li>Photos: your phone takes out where and when they were made. Everyone can see them.</li><li>If you choose messages on your phone, Apple, Google or Mozilla pass them on. They see that Peasful rings, not why. We keep the address of your phone's mailbox and your time zone for it.</li><li>Photos for friends leave our server after 30 days. Your friends' phones keep their own locked copy.</li><li>If you turn on the Fediverse, the public posts you choose go to other servers, with your name. We keep the address of who follows, likes or answers you there. Others may keep a copy, even if you remove the post.</li><li>Your shopping list, your week, your kitchen, your garden, your notes and what everyone at your table leaves out stay on this phone. With an account they are also in your locked copy, which we can't read.</li><li>What you add to the food guide is public, with your name. If you delete your account, the text stays and your name goes.</li><li>Public posts carry your signature: a mark that shows you wrote them.</li><li>The newsletter is separate from your account. If you sign up on our website, we keep your email address in a locked list until you leave it.</li><li>If you say you come to an event, the host and the other guests see your name.</li><li>You can download all of it, and delete your account at any time. Your posts, photos, votes and copies go with it. Backups of the server can keep them for up to 31 days.</li></ul><h2>What leaves your phone</h2><ul class="steps"><li>When you press Search in Eat out: the area you typed goes to OpenStreetMap services.</li><li>When you search or open a recipe in the free library, also from a friend's link: your search or the recipe name goes to Wikibooks, a sister of Wikipedia.</li><li>When you ask a cooking question: the message holds the dish, the step and your question, and goes to the person you choose.</li><li>When you share a pod update: the message you send holds nicknames, your goal, meal counts and which days are done.</li><li>When you send a challenge as a tip: the link holds the goal and the number of days.</li><li>When you set a table: the invitation holds what you filled in, and anyone with the link can read it. A request to join holds a name, group size and allergies, and goes to the host. Tables are deleted from the phone a week after the date.</li><li>When you open a recipe video: YouTube or Vimeo opens, with its own rules.</li><li>When you share a recipe: the message holds the recipe and the name you gave.</li><li>When you share your choice of what to build: the message holds your votes and idea.</li><li>When you offer to help in your country: the message holds what you filled in, and goes to the person you choose.</li><li>When you send a question or feedback about the help guide: it goes to the person you choose. What you type while searching stays here.</li><li>When you send a letter: it goes from your own email.</li></ul><h2>What the web host sees</h2><p>Like any website, the server sees your internet address when it sends you the app. We count it for a day in a scrambled form, to stop abuse, and don't write it down.</p><h2>What we don't use</h2><p>No cookies, ads, trackers, or outside fonts.</p><h2>Our goal</h2><p>We hope for a world where nobody uses animals for food. You're welcome here whether you share that or not.</p></section>`, 'today'];
  },
};

const when = (t) => { const [y, m, d] = t.date.split('-').map(Number); return `${new Intl.DateTimeFormat(locale(), { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d))}, ${h(t.time)}`; };
const SAFE = `<section class="card"><h2>Good to know</h2><ul class="steps"><li>Peasful doesn't check who people are. Names here are not verified.</li><li>New to each other? Meet in a public place first, or bring a friend.</li><li>Tell someone where you are. You can always leave, or say no.</li></ul></section>`;
function openTable(value) {
  const request = decodeRequest(value), invite = request ? null : decodeTable(value);
  const at = location.hash.startsWith('#guest-') || location.hash.startsWith('#dinner-');
  if (request) {
    const t = store.get().tables.find((x) => x.id === request.table && x.own);
    if (!t) toast('This request is for a table that is not on this phone.');
    else { store.update((s) => { s.tables = s.tables.map((x) => (x === t ? addRequest(t, request.guest) : x)); }); toast(`${request.guest.name} would like to join.`); }
    if (at) history.replaceState(null, '', t ? `#table-${t.id}` : '#tables');
    return t ? `table-${t.id}` : '';
  }
  if (!invite) { toast("That link doesn't look complete. Ask them to send it again."); if (at) history.replaceState(null, '', '#tables'); return ''; }
  const mine = store.get().tables.find((x) => x.id === invite.id);
  if (!mine) store.update((s) => { s.tables = [...s.tables, invite].slice(-50); });
  else if (!mine.own) store.update((s) => { s.tables = s.tables.map((x) => (x === mine ? invite : x)); });
  if (at) history.replaceState(null, '', `#table-${invite.id}`);
  return `table-${invite.id}`;
}
async function send(words, link, done) {
  const msg = tr(words);
  if (navigator.share) { try { await navigator.share(link ? { text: msg, url: link } : { text: msg }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  await copy(link ? `${msg} ${link}` : msg, done);
}
// Dirty hands can't tap a screen that went dark.
let awake = null;
async function stayAwake(on) { try { if (on && !awake) { awake = await navigator.wakeLock?.request('screen'); awake?.addEventListener('release', () => { awake = null; }); } else if (!on && awake) await awake.release(); } catch { /* not possible here */ } }
const NO_VOICE = 'There is no voice for this language on your device. You can add one in its settings, under accessibility or speech.';
const page = () => `${location.origin}${location.pathname}`;
const onTable = (v, fn) => { const [tid, gid] = v.split(':'); store.update((s) => { s.tables = s.tables.map((t) => (t.id === tid ? fn(t, gid) : t)); }); };
function route() {
  let hash = '';
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch { /* a damaged link opens Today */ }
  if (hash.startsWith('pod-')) { openCode(location.hash); return ['together']; }
  if (/^letters-[a-f0-9]{16}$/.test(hash)) return ['letters', hash.slice(8)];
  if (/^help-ask(-[a-z0-9-]*)?$/.test(hash)) return ['help-ask', hash.slice(9)];
  if (/^help-[a-z]+$/.test(hash)) { ui.faq = hash.slice(5); return ['help']; }
  if (/^pick-/.test(hash)) { plus.openPick(hash); history.replaceState(null, '', '#choose'); return ['choose']; }
  if (/^checks-[a-z]+$/.test(hash)) return ['checks', hash.slice(7)];
  if (/^list-[\w-]+$/.test(hash)) { kitchen.openList(hash); history.replaceState(null, '', '#got-list'); return ['got-list']; }
  if (hash.startsWith('books-')) return ['books', hash.slice(6)];
  if (hash.startsWith('grow-')) return ['grow', hash.slice(5)];
  if (hash.startsWith('dish-')) { openDish(location.hash); return ui.dish ? ['dish'] : ['cookbook']; }
  if (hash.startsWith('dinner-') || hash.startsWith('guest-')) { const to = openTable(location.hash); return to ? ['table', to.slice(6)] : ['tables']; }
  if (hash.startsWith('table-')) return ['table', hash.slice(6)];
  if (hash.startsWith('free-') && cleanWiki(hash.slice(5))) return ['free-recipe', cleanWiki(hash.slice(5))];
  if (hash.startsWith('post-')) return ['post', hash.slice(5)];
  if (hash.startsWith('food-') && hash !== 'food-guide') return ['food', hash.slice(5)];
  if (hash.startsWith('sauce-')) return ['sauce', hash.slice(6)];
  if (/^wild-[a-z]+$/.test(hash)) return ['wild-plant', hash.slice(5)];
  if (/^wilddish-[a-z-]+$/.test(hash)) return ['wild-dish', hash.slice(9)];
  if (hash.startsWith('world-')) return ['world-dish', hash.slice(6)];
  if (hash.startsWith('tool-')) return ['tool', hash.slice(5)];
  if (hash.startsWith('say-')) return ['say', hash.slice(4)];
  if (hash.startsWith('lists-')) return ['lists', hash.slice(6)];
  if (hash === 'events') { ui.club.kind = 'event'; ui.club.list = null; ui.club.tag = ''; ui.club.error = ''; history.replaceState(null, '', '#community'); return ['community']; }
  if (hash === 'ideas') { ui.club.kind = 'idea'; ui.club.sort = 'top'; ui.club.list = null; ui.club.error = ''; history.replaceState(null, '', '#community'); return ['community']; }
  if (hash.startsWith('person-')) return ['person', hash.slice(7)];
  if (hash === 'for-animals') return ['letter', 'animals'];
  if (hash === 'letter-food') return ['letter'];
  if (/^plan-[a-z]+$/.test(hash)) return ['one-plan', hash.slice(5)];
  if (/^fit-[0-3][a-z]{0,7}$/.test(hash)) { ui.gotFit = decodeFit(hash); history.replaceState(null, '', '#fit'); return ['fit']; }
  if (/^write-(talk|event)$/.test(hash)) { ui.club.write = hash.slice(6); if (hash === 'write-talk') ui.club.aud = 'all'; history.replaceState(null, '', '#write'); return ['write']; }
  if (hash === 'my-country') return ['host_country'];
  if (hash.startsWith('guide-')) return ['answer', hash.slice(6)];
  if (hash.startsWith('try-')) { openIdea(hash); return ['buddy']; }
  if (hash.startsWith('first-')) return ['first', hash.slice(6)];
  if (hash === 'my-people') return ['my-people'];
  if (hash.startsWith('my-')) return ['dish', hash.slice(3)];
  if (hash.startsWith('version-')) return ['new-dish', '', hash.slice(8)];
  if (hash.startsWith('edit-')) return ['new-dish', hash.slice(5)];
  if (hash.startsWith('recipe-')) return ['recipe', hash.slice(7)];
  if ((!hash || hash === 'today') && !store.get().start) return ['welcome'];
  return [Object.hasOwn(views, hash) && hash !== 'recipe' && hash !== 'free-recipe' && hash !== 'first' && hash !== 'post' && hash !== 'person' && hash !== 'answer' && (hash !== 'steps' || ui.steps) && hash !== 'table' && (hash !== 'dish' || ui.dish) ? hash : 'today'];
}
let here = '';
function render(moved = false) {
  const [name, arg, more] = route(), key = `${name}/${arg ?? ''}/${more ?? ''}`, fresh = moved || key !== here;
  const el = document.activeElement, back = el?.id ? `#${CSS.escape(el.id)}` : el?.dataset?.act ? `[data-act="${el.dataset.act}"]${el.dataset.v === undefined ? '' : `[data-v="${CSS.escape(el.dataset.v)}"]`}` : '';
  const first = !here;
  here = key;
  const [title, html, tab] = views[name](arg, more);
  setLanguage(store.get().lang || 'en');
  document.title = `${tr(title)} | Peasful`;
  const said = live($('#view')), inside = $('#view').contains(el);
  $('#view').innerHTML = html + plus.foot(name, arg) + line(name); { const top = $('#view h1')?.closest('#view > *'); top?.insertAdjacentHTML('afterend', social.label(name, arg)); } if (fresh) plus.visit(name, arg);
  document.documentElement.dataset.look = store.get().look; fit.wear(document.documentElement); tick();
  translate($('#view')); translate($('nav')); stayAwake(name === 'steps' || (name === 'basket' && ui.shopMode));
  for (const a of document.querySelectorAll('nav a')) if (a.hash === `#${tab}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  if (fresh) { hush(); ui.reading = false; } else { const now = whatChanged(said, live($('#view'))); if (now) tell(now); }
  if (store.get().fit.read && ui.canSay) { const top = $('#view h1')?.closest('#view > *'), at = $('#view > .who') ?? top; at?.insertAdjacentHTML('afterend', `<button class="plain aloud" data-act="aloud" aria-pressed="${!!ui.reading}">${h(tr(ui.reading ? 'Stop reading' : 'Read this screen to me', false))}</button>`); }
  if (fresh) { scrollTo(0, 0); if (!first) $('h1')?.focus({ preventScroll: true }); } else if (inside) (back && $(`#view ${back}`) || $('#view h1'))?.focus({ preventScroll: true });
}
const speak = () => loadLanguage(store.get().lang || 'en').then((x) => { if (x) render(); }).catch(() => {}); // without a connection it stays English
let timer;
// Long enough to read, or until you close it. The words are in a place that screen readers follow.
function toast(msg) { const t = $('#toast'), words = tr(msg); t.hidden = false; $('#toast span').textContent = words; $('#toast button').hidden = !store.get().fit.stay; $('#toast button').textContent = tr('Close', false); clearTimeout(timer); if (!store.get().fit.stay) timer = setTimeout(() => { t.hidden = true; }, Math.max(4500, words.length * 90)); }
let telling; const tell = (words) => { const s = $('#say'); s.textContent = ''; clearTimeout(telling); telling = setTimeout(() => { s.textContent = words; }, 80); };
// A timer that is done stays on the screen until you say you saw it: not everyone hears it, and not everyone is looking.
let buzz; const ring = (name) => { const r = $('#ring'); $('#ring b').textContent = name; $('#ring p').textContent = tr('Time is up. Have a look at the pan.', false); $('#ring button').textContent = tr('OK, I saw it', false); r.hidden = false; let n = 0; clearInterval(buzz); const go1 = () => { navigator.vibrate?.([300, 150, 300]); if (++n >= 20) clearInterval(buzz); }; go1(); buzz = setInterval(go1, 3000); };

function tick() {
  for (const t of ui.timers ?? []) {
    const left = Math.max(0, Math.ceil((t.end - Date.now()) / 1000)), el = $(`[data-clock="${t.id}"]`);
    if (el) el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left) {
      ui.timers = ui.timers.filter((x) => x !== t); ring(t.name);
      try { const a = ui.sound; for (const at of [0, 0.4, 0.8]) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g).connect(a.destination); o.start(a.currentTime + at); o.stop(a.currentTime + at + 0.2); } } catch { /* no sound here */ }
      if (/^(steps|times|food)\//.test(here)) render();
    }
  }
}
setInterval(tick, 500);
// Times in a step, such as "Simmer for 15 to 20 minutes": the shortest one, so you look in time.
// So a phone that falls asleep or an app that closes doesn't lose your place.
const keepPlace = () => { const c = ui.steps; if (c?.ref) store.update((s) => { s.plus.going = { ref: c.ref, i: c.i, on: dayKey() }; }); };
const minutesIn = (step) => [...new Set([...step.matchAll(/(\d+)(?: to \d+| ?[-–] ?\d+)? ?(?:more )?min(?:ute)?s?\b/gi)].map((m) => Number(m[1])).filter((n) => n > 0 && n <= 240))].slice(0, 3);
const go = (name) => { if (location.hash === `#${name}`) render(true); else location.hash = name; };
async function copy(value, done) { try { await navigator.clipboard.writeText(value); toast(done); } catch { toast("Copying didn't work here. Select the text and copy it by hand."); } }

function openCode(value) {
  const theirs = decodePod(value), s = store.get();
  if (location.hash.startsWith('#pod-')) history.replaceState(null, '', '#together');
  if (!theirs) { toast("That code doesn't look complete. Ask your friend to send it again."); return; }
  if (s.pod?.id === theirs.id) { store.update((x) => { x.pod = mergePods(x.pod, theirs, x.me.id); }); toast('Your pod is up to date.'); } else ui.invite = theirs;
}
function openIdea(hash) {
  const idea = decodeIdea(hash);
  if (idea) Object.assign(ui.buddy, idea);
  history.replaceState(null, '', '#buddy');
  toast(!idea ? "That tip doesn't look complete. Ask them to send it again." : store.get().pod ? 'Nice idea. You can start it when this challenge is done.' : 'Someone sent you this idea. Change what you like.');
}
function download(name, type, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function loadFree(name) {
  ui.free = { ...ui.free, name, dish: null, error: '' };
  let dish = null, error = '';
  try { dish = await openRecipe(name); } catch (e) { error = ['unknown', 'unreadable'].includes(e.message) ? e.message : 'offline'; }
  if (ui.free.name !== name) return; // they already moved on
  Object.assign(ui.free, { dish, error });
  if (route()[0] === 'free-recipe') render();
}
// A starting point for someone's own version, with credit to the original.
function versionOf(id) {
  if (!id) return null;
  const d = store.get().dishes.find((x) => x.id === id) ?? (ui.dish?.id === id ? ui.dish : null), r = byId(id);
  if (d) return { ...d, from: text(`${d.name}${d.by ? ` by ${d.by}` : ''}${d.from ? `, inspired by ${d.from}` : ''}`, 120), ...(d.wiki ? { name: text(d.name, 60), from: d.from } : {}) };
  return r ? { name: r.name, serves: 2, min: r.min, items: r.items.map(([n, u, x]) => `${amount(n, u)} ${x}`.trim()), steps: r.steps, from: `${r.name} by Peasful` } : null;
}
function openDish(value) {
  ui.dish = decodeDish(value);
  if (location.hash.startsWith('#dish-')) history.replaceState(null, '', ui.dish ? '#dish' : '#cookbook');
  if (!ui.dish) toast("That recipe doesn't look complete. Ask your friend to send it again.");
}
const addMeals = (n) => store.update((s) => { const m = s.pod.members[s.me.id]; m.meals = Math.max(0, Math.min(9999, m.meals + n)); m.at = Date.now(); });
const step = (obj, key, by, max) => { obj[key] = Math.min(max, Math.max(1, obj[key] + Number(by))); };

const acts = {
  tonight: (v) => { ui.tonight = ui.tonight === v ? '' : v; ui.tonightAt = 0; }, 'tonight-next': () => { ui.tonightAt = (ui.tonightAt ?? 0) + 1; }, 'start-tonight': () => { store.update((s) => { s.start = 'recipes'; }); go('tonight'); },
  start: (v) => { store.update((s) => { s.start = v; }); go({ recipes: 'cook', try: 'challenges', people: 'buddy', learn: 'learn' }[v]); },
  tried: (v) => store.update((s) => { s.tried = flip(s.tried, v); }),
  'say-plant': () => {
    const items = sayPlant($('#ditems').value.split('\n'));
    $('#ditems').value = items.join('\n'); ui.draft = Object.fromEntries(new FormData($('[data-form=dish]'))); ui.hint = null; toast('Done. Have a look and press Save.');
  },
  'not-now': () => { store.update((s) => { s.askedOn = dayKey(); }); toast('No problem. Enjoy your food.'); },
  gave: () => { store.update((s) => { s.gave = true; }); toast('Thank you. We will not ask again.'); },
  eat: (v) => store.update((s) => { s.checkins[dayKey()] = v; }),
  fact: () => { ui.fact = (ui.fact + 1) % FACTS.length; },
  filter: (v) => { ui.filters = flip(ui.filters, v); },
  swap: (v) => { ui.swap = v; },
  save: (v) => store.update((s) => { s.saved = flip(s.saved, v); }),
  fewer: () => (route()[0] === 'dish' ? step(ui, 'eaters', -1, 50) : step(ui, 'people', -1, 12)), more: () => (route()[0] === 'dish' ? step(ui, 'eaters', 1, 50) : step(ui, 'people', 1, 12)),
  made: (v) => { const [id, a] = v.split(':'); store.update((s) => { if (s.made[id] === a) delete s.made[id]; else s.made[id] = a; }); },
  days: (v) => step(ui.form, 'days', v, 7), eaters: (v) => step(ui.form, 'people', v, 12),
  twice: () => { ui.form.twice = !ui.form.twice; },
  want: (v) => { ui.form.wants = flip(ui.form.wants, v); }, avoid: (v) => { ui.form.avoid = flip(ui.form.avoid, v); },
  make: () => { store.update((s) => { s.plan = makePlan({ ...ui.form, ...now() }); }); ui.people = ui.form.people; render(true); },
  other: (v) => { const old = store.get().plan, next = changeMeal(old, Number(v), now()); if (next === old) toast('No other dish fits. Try a new plan with fewer things left out.'); else store.update((s) => { s.plan = next; }); },
  'show-dish': (v) => { const f = $('[data-form=gallery]'); Object.assign(ui.gallery, { name: $('#gname', f).value, words: $('#gwords', f).value, out: flip(ui.gallery.out, v) }); },
  async 'share-card'(v) {
    const [kind, id] = v.split(':'), d = kind === 'recipe' ? byId(id) : store.get().dishes.find((x) => x.id === id);
    const blob = await shareCard({ title: d.name, small: `${d.min} min. ${tr('All plants. Who wants a taste?')}`, foot: 'Peasful' }), file = new File([blob], 'peasful.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    download('peasful.png', 'image/png', blob); toast('Picture saved. You can post it anywhere.');
  },
  'any-recipe': () => { const a = kitchen.avoid(), l = RECIPES.filter((r) => fits(r, a)); go(`recipe-${l[Math.floor(Math.random() * l.length)].id}`); }, 'place-been': (v) => store.update((s) => { const p = s.places.find((x) => x.id === v); if (p) p.been = !p.been; }),
  timer: (v) => { startTimer(Number(v), `${tr(ui.steps.name, false)}, ${ui.steps.i + 1}`); },
  read: () => { if (!sayAloud(tr(ui.steps.steps[ui.steps.i], false), locale())) toast(NO_VOICE); },
  aloud: () => { if (ui.reading) { hush(); ui.reading = false; return; } const text = [...$('#view').querySelectorAll('h1, h2, h3, p, li, dt, dd, label, summary, .door, .recipe')].filter((e) => !e.closest('.who, [hidden]') && !e.parentElement.closest('p, li, label, .door, .recipe') && e.offsetParent).map((e) => e.innerText.replace(/\n+/g, '. ').trim()).filter(Boolean).map((x) => (/[.!?:]$/.test(x) ? x : `${x}.`)).join('\n'); ui.reading = sayAloud(text, locale(), () => { ui.reading = false; render(); }); if (!ui.reading) toast(NO_VOICE); },
  print: () => { window.print(); },
  'dish-kind': (v) => { ui.dishKind = ui.dishKind === v ? '' : v; if (ui.dishKind) ui.filters = ui.filters.filter((x) => x !== 'season'); },
  'send-idea': (v) => { const [g, i] = v.split(':'); return send(pick(LISTS.find((x) => x.id === g).list[i], store.get().lang || 'en'), '', 'Copied. Paste it to someone.'); },
  'any-idea': (v) => { const g = LISTS.find((x) => x.id === v), t = store.get().tried, open = g.list.map((_, i) => i).filter((i) => !t.includes(`idea-${v}-${i}`)), from = open.length ? open : g.list.map((_, i) => i); ui.ideaPick = { ...ui.ideaPick, [v]: from[Math.floor(Math.random() * from.length)] }; },
  'send-question': () => send(pick(questionOf(dayKey()), store.get().lang || 'en'), '', 'Copied. Paste it to someone.'),
  look: (v) => { store.update((s) => { s.look = v; }); },
  have: (v) => { ui.have = flip(ui.have, v); }, 'have-none': () => { ui.have = []; },
  tick: (v) => store.update((s) => { s.plan.ticked = flip(s.plan.ticked, v); }),
  'copy-list': () => copy(listAsText(shoppingList(store.get().plan)), 'Shopping list copied.'),
  'new-plan': () => { store.update((s) => { s.plan = null; }); render(true); },
  ask: (v) => { ui.asks = flip(ui.asks, v); },
  'copy-letter': () => copy(ui.letter.body, 'Letter copied.'),
  mail: () => { location.href = `mailto:?subject=${encodeURIComponent(ui.letter.subject)}&body=${encodeURIComponent(ui.letter.body)}`; return true; },
  meal: () => { addMeals(1); toast('Nice one. Added to your pod.'); }, unmeal: () => addMeals(-1),
  share() {
    const pod = store.get().pod, c = pod.challenge, msg = !c ? `Eat more plants with me? This is our pod "${pod.name}".` : Object.keys(pod.members).length > 1 ? `My update for our challenge: ${pod.members[store.get().me.id].done.length} of ${c.days} days done.` : `Will you do this with me? ${goalText(c)}, ${c.days} days, from ${shortDate(c.start)}.`;
    return send(msg, `${page()}#pod-${encodePod(pod)}`, 'Message copied. Paste it to your friends.');
  },
  'share-dish': (v) => { const d = store.get().dishes.find((x) => x.id === v); return send(`Have you tried this yet? ${d.name}.`, `${page()}#dish-${encodeDish(d)}`, 'Recipe copied. Paste it to your friends.'); },
  art: () => { ui.art = (ui.art + 1) % ART.length; },
  'cook-along': (v) => {
    const at = v.indexOf(':'), kind = v.slice(0, at), id = v.slice(at + 1), all = store.get().dishes;
    const r = kind === 'recipe' ? byId(id) : null, d = kind === 'world' ? recipeOf(id, ui.people, store.get().lang || 'en') : r ? { name: r.name, steps: r.steps, items: r.items.map(([n, u, name]) => `${amount((n * ui.people) / 2, u)} ${name}`.trim()) }
      : kind === 'first' ? FIRST.find((x) => x.id === id) : kind === 'free' ? all.find((x) => x.wiki === id) ?? ui.free.dish : all.find((x) => x.id === id) ?? ui.dish;
    if (!d) return;
    // Small headings such as "Sauce:" join the step that follows.
    const steps = []; let head = '';
    for (const x of d.steps) if (x.endsWith(':') && x.length < 60) head = `${x} `; else { steps.push(head + x); head = ''; }
    const factor = kind === 'dish' && d.serves ? ui.eaters / d.serves : 1;
    ui.steps = { name: d.name, items: d.items.map((x) => scaleLine(x, factor)), steps, i: 0, back: location.hash.slice(1) || 'cook', ref: { recipe: v, world: COOKED.has(id) ? v : '', dish: all.some((x) => x.id === id) ? `my:${id}` : '' }[kind] ?? '' }; ui.question = ''; keepPlace(); go('steps');
  },
  step: (v) => {
    const c = ui.steps, to = c.i + Number(v);
    if (to >= c.steps.length) { const back = c.back; ui.steps = null; store.update((s) => { s.plus.going = null; }); toast('Easy peasy. You made that. Who gets a taste?'); go(back); return; }
    c.i = Math.max(0, to); keepPlace(); scrollTo(0, 0);
  },
  'free-again': (v) => { loadFree(v); },
  'keep-free': () => {
    const d = ui.free.dish;
    if (store.get().dishes.length >= LIMITS.dishes) { toast('Your cookbook is full. Remove a recipe first.'); return; }
    store.update((s) => { if (!s.dishes.some((x) => x.id === d.id)) s.dishes.push(d); }); toast('Kept. You can cook it offline too.');
  },
  'share-free': (v) => send(`Have you tried this yet? ${v}.`, `${page()}#free-${encodeURIComponent(v)}`, 'Recipe copied. Paste it to your friends.'),
  async install() { const p = ui.installer; ui.installer = null; await p?.prompt(); },
  'keep-dish': () => {
    const d = ui.dish, old = store.get().dishes.find((x) => x.id === d.id);
    if (old?.own) toast('This is your own recipe. It is already in your cookbook.');
    else if (!old && store.get().dishes.length >= LIMITS.dishes) { toast('Your cookbook is full. Remove a recipe first.'); return; }
    else { store.update((s) => { s.dishes = [...s.dishes.filter((x) => x.id !== d.id), d]; }); toast('Kept in your cookbook.'); }
    ui.dish = null; go('cookbook');
  },
  'no-dish': () => { ui.dish = null; go('cookbook'); },
  drop: (v) => { ui.drop = v; }, 'drop-no': () => { ui.drop = ''; },
  'drop-yes': (v) => { store.update((s) => { s.dishes = s.dishes.filter((x) => x.id !== v); }); ui.drop = ''; go('cookbook'); },
  pick: (v) => store.update((s) => { s.picks = flip(s.picks, v); }),
  async 'send-votes'() {
    const picks = IDEAS.filter(([k]) => store.get().picks.includes(k)).map(([, l]) => `- ${l}`).join('\n'), idea = ui.idea.trim();
    if (!picks && !idea) { toast('Give a vote or write an idea first.'); return; }
    const msg = `My votes for Peasful:\n${picks}${idea ? `\n\nMy idea: ${idea}` : ''}`;
    if (navigator.share) { try { await navigator.share({ text: msg }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    await copy(msg, 'Copied. Paste it into a message.');
  },
  'share-table': (v) => { const t = store.get().tables.find((x) => x.id === v); return send(`Come and eat with us: ${t.dish}, ${when(t)}, ${t.area}. Ask for a seat here:`, `${page()}#dinner-${encodeTable(t)}`, 'Invitation copied. Paste it wherever you like.'); },
  'guest-yes': (v) => { onTable(v, (t, id) => { const next = decide(t, id, true); if (next === t) toast('Not enough free seats for this group.'); return next; }); },
  'guest-no': (v) => onTable(v, (t, id) => decide(t, id, false)),
  tell: (v) => { const [tid, gid] = v.split(':'), t = store.get().tables.find((x) => x.id === tid), g = t.guests.find((x) => x.id === gid); return send(`Hi ${g.name}, you're welcome${g.n > 1 ? ` with your group of ${g.n}` : ''}! ${t.dish}, ${when(t)}. The address is: `, '', 'Copied. Add the address and send it to your guest.'); },
  'table-yes': (v) => { store.update((s) => { s.tables = s.tables.filter((t) => t.id !== v); }); ui.drop = ''; go('tables'); },
  fun: (v) => { const [g, i] = v.split(':'), x = FUN.find((a) => a.id === g).list[i]; Object.assign(ui.buddy, { kind: 'own', own: goalOf(x, store.get().lang || 'en'), days: x[0] }); if (store.get().pod) { toast('Nice idea. You can start it when this challenge is done.'); return; } go('buddy'); },
  'fun-any': () => { const g = FUN[Math.floor(Math.random() * FUN.length)]; return acts.fun(`${g.id}:${Math.floor(Math.random() * g.list.length)}`); },
  'fun-kind': (v) => { ui.funKind = v; },
  kind: (v) => { ui.buddy.kind = v; }, length: (v) => { ui.buddy.days = Number(v); },
  done: () => {
    const before = store.get().peas;
    store.update((s) => { const m = s.pod.members[s.me.id], n = m.done.length; m.done = toggleDay(m.done, dayOf(s.pod.challenge)); s.peas = Math.max(0, s.peas + m.done.length - n); m.at = Date.now(); });
    const { peas } = store.get(), r = peas > before ? justOpened(peas) : null;
    if (r) toast(`You opened something: ${r.name}.`);
  },
  'share-idea': async () => {
    const f = ui.buddy, own = text(f.own, 60);
    if (f.kind === 'own' && !own) { toast('Write down your goal first.'); return; }
    await send(`Something to try together: ${goalText({ kind: f.kind, own })}, ${f.days} days.`, `${page()}#${encodeIdea({ ...f, own })}`, 'Tip copied. Paste it wherever you like.');
  },
  calendar: (v) => { download('peasful-dinner.ics', 'text/calendar', calendarFile(store.get().tables.find((t) => t.id === v))); toast('Open the file to add it to your calendar.'); },
  helped: (v) => { const [id, a] = v.split(':'); store.update((s) => { if (s.helped[id] === a) delete s.helped[id]; else s.helped[id] = a; }); },
  'ask-person': (id) => { const q = GUIDE.find((g) => g.id === id)?.q ?? text(ui.guideText, 200); return send(`I have a question about eating more plants: ${q}`, '', 'Question copied. Paste it to someone you trust.'); },
  'send-helped': () => { const all = Object.entries(store.get().helped), list = (a) => all.filter(([, v]) => v === a).map(([id]) => GUIDE.find((g) => g.id === id)?.q).filter(Boolean).join(' / ') || '-'; return send(`Peasful help, my feedback.\nHelped: ${list('yes')}\nNot yet: ${list('no')}`, '', 'Feedback copied. Paste it to whoever invited you.'); },
  tag: (v) => { ui.tag = ui.tag === v ? '' : v; },
  'count-me': async () => { try { net.set(await net.call('POST', '/account/voice', { on: !net.me()?.voice })); } catch { toast('Something went wrong. Please try again.'); } },
  // Returns true: the form is only changed by hand, so what people typed stays.
  'add-tag': (v) => { const el = $('#dtags'); el.value = cleanTags(`${el.value},${v}`).join(', '); return true; },
  'free-too': () => { const v = ui.cookText.trim(); go('free'); acts['free-tag'](v); },
  'free-tag': (v) => { const d = new FormData(); d.set('q', v); return forms.free(d); },
  early: (v) => { store.update((s) => { s.early = [...new Set([...s.early, v])]; }); },
  'try-compost': () => { ui.buddy.kind = 'compost'; go('buddy'); },
  'copy-canteen': () => copy(ui.canteen, 'Message copied.'),
  help: () => send('I could use a hand with our challenge today. Do you have a tip, or shall we eat together?', '', 'Copied. Send it to your buddy.'),
  again: () => { store.update((s) => { s.pod = null; }); ui.buddy.start = ''; go('buddy'); },
  leave: () => { store.update((s) => { s.pod = null; }); render(true); }, 'no-join': () => { ui.invite = null; render(true); },
  voice: () => store.update((s) => { s.voice = !s.voice; }),
  feel: (v) => { const [f, l] = v.split(':'); store.update((s) => { const d = (s.feel[dayKey()] ??= {}); if (d[f] === l) delete d[f]; else d[f] = l; }); },
  b12: () => store.update((s) => { s.b12 = !s.b12; }),
  'drop-place': (v) => store.update((s) => { s.places = s.places.filter((p) => p.id !== v); }),
  wipe: () => { ui.wipe = true; }, 'wipe-no': () => { ui.wipe = false; },
  'wipe-yes': () => { net.forget(); store.wipe(); ui.wipe = false; ui.why = ''; ui.letter = null; toast('Everything is deleted.'); go('today'); },
};

const forms = {
  remind(d) {
    const { pod } = store.get(), c = pod.challenge, first = Math.max(0, dayOf(c)), at = new Date(`${c.start}T12:00:00Z`); at.setUTCDate(at.getUTCDate() + first);
    download('peasful-challenge.ics', 'text/calendar', reminderFile({ id: pod.id, title: tr(goalText(c)), start: at.toISOString().slice(0, 10), days: c.days - first, time: String(d.get('time')) })); toast('Open the file to add it to your calendar.');
  },
  gallery(d) {
    const g = Object.assign(ui.gallery, { name: text(d.get('name'), 60), words: text(d.get('words'), 600) }), dishes = store.get().dishes.filter((x) => x.own && !g.out.includes(x.id) && !animalWords(x.items).length);
    download('peasful-gallery.html', 'text/html', galleryPage({ name: g.name, words: g.words, dishes, lang: store.get().lang || 'en', labels: { need: tr('What you need'), make: tr('How to make it'), free: tr('Free to share under CC BY-SA 4.0, with my name.') } })); toast('Your gallery is saved. Open the file to see it.');
  },
  async area(d) {
    ui.area = text(d.get('area'), 80); ui.places = null; ui.placeNote = 'Looking around…'; render();
    try { ui.places = await findPlaces(ui.area); ui.placeNote = ui.places.length ? `${ui.places.length} places within 2.5 km` : 'Nobody has mapped vegan places here yet. You could add one on OpenStreetMap.'; } catch (e) { ui.placeNote = e.message === 'unknown-area' ? "We couldn't find that area. Try a town or postcode." : "The map service didn't answer. Check your connection and try again."; }
  },
  async country(d) {
    const v = (k, n) => text(d.get(k), n);
    if (!v('land', 60)) return;
    await send(`I'd like to help bring Peasful to ${v('land', 60)}.\nLanguages: ${v('langs', 100) || '-'}\nI would enjoy: ${v('help', 400) || '-'}`, '', 'Message copied. Paste it to whoever told you about Peasful.');
  },
  async question(d) {
    const q = text(d.get('q'), 300), c = ui.steps;
    if (!q) { toast('Write your question first.'); return; }
    await send(`Can you help me in the kitchen? I'm making ${c.name}. I'm at this step: "${c.steps[c.i]}" My question: ${q}`, '', 'Question copied. Paste it to someone who cooks.');
  },
  async free(d) {
    const search = text(d.get('q'), 60);
    ui.free = { ...ui.free, search, list: null, note: 'Looking in the library…' }; render();
    try { const list = await findRecipes(search); if (ui.free.search !== search) return; ui.free.list = list; ui.free.note = list.length ? `${list.length === 1 ? '1 recipe' : `${list.length} recipes`}` : 'Nothing found. Try one English word, like beans.'; } catch { ui.free.note = "Wikibooks didn't answer. Check your connection and try again."; }
  },
  place(d) { store.update((s) => { s.places.push({ id: newId(), name: text(d.get('name'), 60), note: text(d.get('note'), 160) }); }); },
  pod(d) { const name = text(d.get('me'), 24); if (!name || !text(d.get('name'), 40)) return; store.update((s) => { s.me.name = name; s.pod = createPod(d.get('name'), Number(d.get('goal')), s.me); }); render(true); },
  join(d) { const name = text(d.get('me'), 24); if (!name) return; store.update((s) => { s.me.name = name; s.pod = joinPod(ui.invite, s.me); s.start ||= 'people'; }); ui.invite = null; toast('Welcome. Send your friends an update so they see you.'); render(true); },
  paste(d) { openCode(String(d.get('code'))); render(!!ui.invite); },
  'paste-table'(d) { const to = openTable(String(d.get('code'))); if (to) go(to); },
  table(d) {
    const raw = Object.fromEntries(d), t = cleanTable({ ...raw, online: raw.online || raw.seats, own: true });
    if (!t || t.date < dayKey()) { ui.draft = raw; toast(t ? 'Pick a date that is still to come.' : 'Please fill in everything that is not optional.'); return; }
    if (animalWords([t.contains.replace(/[^,.]*(traces|spuren|sporen)[^,.]*/gi, '')]).length) { ui.draft = raw; toast('Open tables are fully plant-based. Please change the dish.'); return; }
    if (Number(raw.online) > t.seats) { ui.draft = raw; toast('You are giving away more seats than you have.'); return; }
    if (store.get().tables.length >= 50) { ui.draft = raw; toast('You have a lot of tables. Remove one first.'); return; }
    store.update((s) => { s.me.name ||= t.by; s.tables.push(t); }); ui.draft = null; go(`table-${t.id}`);
  },
  buddy(d) {
    const name = text(d.get('me'), 24), c = cleanChallenge({ kind: ui.buddy.kind, days: ui.buddy.days, start: d.get('start'), own: d.get('own') });
    if (!name || !c || dayOf(c) > 0) { toast(name && c ? 'Pick a date that is still to come.' : 'Please fill in your name and your goal.'); return; }
    store.update((s) => { s.me.name = name; s.pod = createPod(`${name}'s challenge`, 50, s.me, c); }); go('together');
  },
  async ask(d) {
    const id = route()[1], t = store.get().tables.find((x) => x.id === id), name = text(d.get('name'), 24);
    if (!t || !name) return;
    store.update((s) => { s.me.name ||= name; }); ui.asked = id;
    await send(`Hi ${t.by}, may I join you for ${t.dish}?`, `${page()}#guest-${encodeRequest(id, { id: store.get().me.id, name, n: Number(d.get('n')), diet: text(d.get('diet'), 120) })}`, 'Request copied. Send it to the host.');
  },
  'paste-dish'(d) { openDish(String(d.get('code'))); if (ui.dish) go('dish'); },
  dish(d) {
    const raw = Object.fromEntries(d), dish = cleanDish({ ...raw, own: true });
    if (!dish) { toast('Please add a name, ingredients and steps.'); ui.draft = raw; return; }
    if (String(raw.video ?? '').trim() && !cleanVideo(raw.video)) { ui.draft = raw; toast('Use a link to one YouTube or Vimeo video.'); return; }
    const odd = animalWords(dish.items), all = store.get().dishes;
    if (odd.length) { ui.hint = odd; ui.draft = raw; return; }
    if (!all.some((x) => x.id === dish.id) && all.length >= LIMITS.dishes) { ui.draft = raw; toast('Your cookbook is full. Remove a recipe first.'); return; }
    store.update((s) => { s.me.name ||= dish.by; const i = s.dishes.findIndex((x) => x.id === dish.id && x.own); if (i < 0) s.dishes.push(dish); else s.dishes[i] = dish; });
    ui.hint = null; ui.draft = null; toast('Saved in your cookbook.'); go(`my-${dish.id}`);
  },
  letter() { if (!(ui.topic === 'animals' ? ANIMAL_ASKS : ASKS).some(([k]) => ui.asks.includes(k))) { toast('Pick at least one thing to ask for.'); return; } ui.letter = writeLetter({ lang: ui.lang, why: ui.why, asks: ui.asks, name: store.get().me.name, topic: ui.topic }); render(); $('#body').focus(); },
  name(d) { store.update((s) => { s.me.name = text(d.get('name'), 24); const m = s.pod?.members[s.me.id]; if (m && s.me.name) { m.name = s.me.name; m.at = Date.now(); } }); toast('Saved.'); },
  async backup(d) {
    const file = new Blob([await lock(store.get(), d.get('pw'))], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = `peasful-backup-${dayKey()}.peasful`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Backup made. Keep the file somewhere safe.');
  },
  async restore(d) {
    try { store.replace(clean(await unlock(await d.get('file').text(), d.get('pw')))); toast('Welcome back. Everything is here.'); go('today'); } catch (e) { toast(e.message === 'wrong-password' ? "That password doesn't fit this file." : "That isn't a Peasful backup."); }
  },
};

const club = createCommunity({ net, store, h, press, text, ui, render, toast, go, send, page, calendar: (t) => { download('peasful-event.ics', 'text/calendar', calendarFile(t)); toast('Open the file to add it to your calendar.'); }, date: (ms) => shortDate(dayKey(new Date(ms))) });
const wiki = createWiki({ net, storage, h, press, ui, render, toast, go, lang: () => store.get().lang || 'en', locale, date: (ms) => shortDate(dayKey(new Date(ms))), say: trouble, speak: club.speak });
// Several timers at once, each with a name. They ring while the app is open. Without minutes, the timer with that number stops.
function startTimer(min, name) { if (!min) { ui.timers = (ui.timers ?? []).filter((t) => t.id !== name); return; } ui.timers = [...(ui.timers ?? []), { id: newId(), end: Date.now() + min * 60000, name }].slice(-6); ui.sound ??= new (window.AudioContext ?? window.webkitAudioContext)(); toast('The timer is running. Keep the app open.'); }
const clock = (inside = false) => { const l = (ui.timers ?? []).map((t, i) => `<div class="person"><p><span class="small" translate="no">${h(t.name)}</span><br><span class="big" ${i ? '' : 'id="clock"'} data-clock="${t.id}" role="timer"></span></p><button class="chip" data-act="stop-timer" data-v="${t.id}">Stop the timer</button></div>`).join(''); return l && (inside ? l : `<section class="deep">${l}</section>`); };
const HEATS = { oven: /\boven\b|\broast\b|\bbake\b/i, blend: /blend|purée|puree|food processor/i }, lastMade = (r) => store.get().kitchen.log.filter((x) => x.ref === `recipe:${r.id}`).map((x) => x.on).sort().at(-1) ?? '';
// A recipe fits when none of its ingredients is, or often holds, something to leave out. Names we don't know are read as words.
const fits = (r, avoid) => !r.has.some((x) => avoid.includes(x)) && r.items.every(([, , name]) => { const f = findFood(name); return !(f && blocked([f], avoid)) && !avoid.some((x) => LABEL_WORDS[x] && new RegExp(`(?<!\\p{L})(?:${LABEL_WORDS[x]})`, 'iu').test(name)); });
const TONIGHT = [['soup', 'A warm soup'], ['pasta', 'Pasta or noodles'], ['curry', 'A curry'], ['fast', 'Ready fast'], ['oven', 'Something from the oven'], ['sweet', 'Something sweet']];
const tonight = () => { const a = [...kitchen.avoid(), ...kitchen.nope()], k = ui.tonight; const all = [...rank({ wants: ['season'], avoid: a, ...now() }, () => 0), ...RECIPES.filter((r) => r.tags.includes('sweet'))].filter((r, i, l) => l.indexOf(r) === i); /* the same order all day, so the recipe doesn't change under your thumb */ const l = all.filter((r) => fits(r, a) && (k === 'fast' ? r.min <= 25 : k === 'oven' ? HEATS.oven.test(r.steps.join(' ')) : k ? r.tags.includes(k) : !r.tags.some((t) => ['breakfast', 'sweet', 'snack', 'side'].includes(t)))), by = l.length ? Number(dayKey().slice(8)) % Math.min(3, l.length) : 0; const own = [...l.slice(by), ...l.slice(0, by)].map((r) => ({ ref: `recipe:${r.id}`, card: recipeCard(r), items: `<ul class="items">${r.items.map(([n, u, name]) => `<li><b>${h(amount((n * ui.people) / 2, u))}</b> ${h(name)}</li>`).join('')}</ul>` }));
  const w = plus.all.filter((c) => plus.fits(c, a) && (k === 'fast' ? c.min <= 25 : k === 'oven' ? c.oven && c.kind !== 'w' : k ? c.kind === { soup: 's', pasta: 'n', curry: 'c', sweet: 'w' }[k] : 'scnrmo'.includes(c.kind))), at = w.length ? (Number(dayKey().slice(8)) * 7) % w.length : 0, far = [...w.slice(at), ...w.slice(0, at)].map((c) => ({ ref: `world:${c.id}`, card: plus.card(c), items: `<ul class="items" translate="no">${recipeOf(c.id, ui.people, store.get().lang || 'en').items.map((x) => `<li>${h(x)}</li>`).join('')}</ul>` }));
  return Array.from({ length: Math.max(own.length, far.length) }, (_, i) => [own[i], far[i]]).flat().filter(Boolean); };
const near = (r) => { const ids = (x) => new Set(x.items.map((i) => findFood(i[2])?.id).filter(Boolean)), a = ids(r), l = RECIPES.filter((x) => x !== r).map((x) => ({ x, n: [...ids(x)].filter((i) => a.has(i)).length + x.tags.filter((t) => r.tags.includes(t)).length * 2 })).sort((p, q) => q.n - p.n).slice(0, 3); return `<h2>More like this</h2><div class="list">${l.map(({ x }) => recipeCard(x)).join('')}</div>`; };
const kitchen = createKitchen({ h, press, ui, lang: () => store.get().lang || 'en', locale, tr, store, send, toast, go, download, page, month: () => now().month, amount, plan: () => { const a = [...kitchen.avoid(), ...kitchen.nope()]; return rank({ wants: [], avoid: a, ...now() }).filter((r) => fits(r, a)); } });
const plus = createPlus({ h, press, ui, lang: () => store.get().lang || 'en', locale, tr, store, send: (words, to) => send(words, to ? page(to.slice(1)) : undefined), toast, go, leave: () => [...kitchen.avoid(), ...kitchen.nope()], kitchen: () => kitchen, recipeCard, inSeason: (f) => seasonal(f, now().month, now().region), cook: (ref, i) => { acts['cook-along'](ref.replace(/^my:/, 'dish:')); if (ui.steps) ui.steps.i = Math.min(i, ui.steps.steps.length - 1); } });
ui.fitsRecipe = fits; ui.canSay = 'speechSynthesis' in window;
const linked = (words, to) => send(words, to ? page(to.slice(1)) : undefined);
const fit = createFit({ h, press, ui, store, send: (w, to) => send(tr(w, false), page(to.slice(1))), toast, go });
const plans = createPlans({ h, press, ui, store, send: linked, toast, go, lang: () => store.get().lang || 'en', locale, newId, today: () => dayKey(), share: (body) => { Object.assign(ui.club, { write: 'talk', aud: 'all', draft: { body } }); go('write'); } });
const wild = createWild({ h, ui, tr, lang: () => store.get().lang || 'en', locale, leave: () => [...kitchen.avoid(), ...kitchen.nope()], month: () => now().month });
const health = createHealth({ h, lang: () => store.get().lang || 'en', all: plus.all, fits: (c) => plus.fits(c), card: (c) => plus.card(c), month: () => now().month });
const helper = createHelper({ avoid: () => [...kitchen.avoid(), ...kitchen.nope()], order: () => store.get().kitchen.order, h, press, ui, lang: () => store.get().lang || 'en', locale, tr, store, send, copy, toast, go, startTimer, clock, month: () => now().month, region: () => now().region, planItems: () => (store.get().plan ? shoppingList(store.get().plan).flatMap((g) => g.items).filter((i) => !store.get().plan.ticked.includes(i.key)) : []) });
const guide = createFood({ helper: { ...helper, howTo: (id) => plus.howTo(id) }, leave: () => [...kitchen.avoid(), ...kitchen.nope()], region: () => now().region, wiki, h, press, ui, lang: () => store.get().lang || 'en', locale, tr, recipeCard, send, toast });
const social = createSocial({ net, store, h, press, tr, ui, render, toast, go, lang: () => store.get().lang || 'en', locale, copy, version: () => APP, club, date: (ms) => shortDate(dayKey(new Date(ms))) });
const loved = createLoved({ h, press, ui, locale, tr, recipeCard, lang: () => store.get().lang || 'en', world: plus.all, card: (c) => plus.card(c), leave: () => [...kitchen.avoid(), ...kitchen.nope()], fits, worldFits: (c) => plus.fits(c) });
for (const [to, from] of [[views, loved.views], [acts, loved.acts], [views, wild.views], [views, health.views], [views, createSources({ h }).views], [views, createLearned({ h, lang: () => store.get().lang || 'en' }).views], [views, fit.views], [acts, fit.acts], [views, plans.views], [acts, plans.acts], [forms, plans.forms], [views, social.views], [acts, social.acts], [forms, social.forms], [views, plus.views], [acts, plus.acts], [forms, plus.forms]]) Object.assign(to, from);
Object.assign(views, kitchen.views, helper.views, guide.views, wiki.views, club.views); Object.assign(acts, kitchen.acts, helper.acts, wiki.acts); Object.assign(forms, kitchen.forms, helper.forms); Object.assign(forms, wiki.forms); Object.assign(acts, guide.acts); Object.assign(acts, club.acts); Object.assign(forms, club.forms);

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || !acts[el.dataset.act]) return;
  const r = await acts[el.dataset.act](el.dataset.v);
  if (r !== true) render();
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const b = $('button', f), data = new FormData(f), name = f.dataset.form;
  b.disabled = true;
  try { await forms[name](data); } finally { b.disabled = false; if (name !== 'backup') render(); else f.reset(); }
});
document.addEventListener('keydown', (e) => { if (!here.startsWith('steps/') || !ui.steps || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const to = { ArrowRight: '1', PageDown: '1', ArrowLeft: '-1', PageUp: '-1' }[e.key]; if (to && !(to === '-1' && !ui.steps.i)) { e.preventDefault(); acts.step(to); render(); } });
document.addEventListener('input', (e) => {
  const writing = e.target.closest('[data-form=club-post]'); if (writing) club.keepDraft(new FormData(writing));
  const k = e.target.dataset.in;
  if (!k) return;
  if (k === 'buddyOwn') { ui.buddy.own = e.target.value; return; }
  if (k === 'buddyStart') { ui.buddy.start = e.target.value; return; }
  if (k === 'helpTopic') { social.topic(e.target.value); render(); $('#htopic')?.focus(); return; }
  if (social.input(k, e.target.value)) return;
  if (k === 'clubReply') { ui.club.draft.reply = e.target.value; return; }
  if (k === 'ulang') { store.update((s) => { s.lang = e.target.value; }); ui.lang = e.target.value; render(); speak(); return; }
  if (k === 'region') { store.update((s) => { s.region = e.target.value; }); render(); return; }
  if (k.startsWith('sum:')) { ui.sums = { ...ui.sums, [k.slice(4)]: e.target.value }; const id = e.target.id, at = e.target.selectionStart; render(); const el = $(`#${id}`); if (el?.tagName === 'INPUT') el.setSelectionRange(at, at); return; }
  if (k === 'body') ui.letter.body = e.target.value; else ui[k] = e.target.value;
  // Someone who looks for a dish wants to see it, in season or not.
  if (k === 'cookText' && ui.cookText) ui.filters = ui.filters.filter((x) => x !== 'season');
  if (['listLang', 'cookSort', 'readyAt', 'homeKind', 'buildColour', 'measureUnit'].includes(k)) { ui[k] = e.target.value; const id = e.target.id; render(); const el = $(`#${id}`), d = el?.closest('details'); if (d) d.open = true; el?.focus(); return; }
  if (k === 'ripeMonth') { ui.ripeMonth = Number(e.target.value); render(); $('#ripemonth')?.focus(); return; }
  if (k === 'swapText' || k === 'guideText' || k === 'cookText' || ['labelText', 'findText', 'timeText', 'measureFood', 'measureN', 'foodText', 'toolText', 'sauceText', 'rescueText', 'abroadText', 'mealText', 'dishText', 'worldText', 'insteadText'].includes(k)) { const at = e.target.selectionStart, id = e.target.id; render(); $(`#${id}`).setSelectionRange(at, at); }
});
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ui.installer = e; if (route()[0] === 'install') render(); });
document.addEventListener('click', (e) => { if (e.target.closest('#toast button')) $('#toast').hidden = true; if (e.target.closest('#ring button')) { $('#ring').hidden = true; clearInterval(buzz); } });
// For unsteady hands: the same button twice within a moment counts once.
let lastTap = { el: '', at: 0 };
document.addEventListener('click', (e) => { if (!store.get().fit.hands || !e.isTrusted || e.detail === 0) return; const b = e.target.closest('[data-act], button, .check'), key = b ? `${b.dataset?.act ?? b.textContent}|${b.dataset?.v ?? ''}` : ''; if (key && key === lastTap.el && Date.now() - lastTap.at < 600) { e.preventDefault(); e.stopImmediatePropagation(); } lastTap = { el: key, at: Date.now() }; }, true);
addEventListener('hashchange', () => { ui.hint = null; ui.draft = ui.nextDraft ?? null; ui.nextDraft = null; ui.drop = ''; ui.asked = ''; club.reset(); render(true); });
addEventListener('online', () => syncSoon(500));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { syncSoon(200); stayAwake(here.startsWith('steps/')); } });
setInterval(() => { if (!document.hidden) syncSoon(0); }, 120000); setInterval(() => { if (!document.hidden) social.look(); }, 12000);
if (net.on()) { syncSoon(0); net.load().then(() => render()).catch(() => {}); }
if (!store.get().start && !store.get().lang) store.update((s) => { s.lang = guessLanguage(navigator.languages); });
await loadLanguage(store.get().lang || 'en').catch(() => {});
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
