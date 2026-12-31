import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { clean, createStore, dayKey, empty, lowForTwoWeeks } from '../js/store.js';
import { createPod, decodePod, encodePod, joinPod, mergePods, podTotal } from '../js/pod.js';
import { animalWords, sayPlant, cleanDish, cleanVideo, decodeDish, encodeDish } from '../js/cookbook.js';
import { guessRegion, inSeason, suggest } from '../js/season.js';
import { addRequest, cleanTables, decide, decodeRequest, decodeTable, encodeRequest, encodeTable, cleanTable, free } from '../js/table.js';
import { cleanChallenge, dayOf, running, toggleDay } from '../js/challenge.js';
import { FRIENDS, FRIEND_KINDS } from '../js/friends.js';
import { FUN } from '../js/fun.js';
import { galleryPage } from '../js/gallery.js';
import { timeToAsk } from '../js/support.js';
import { scaleLine } from '../js/scale.js';
import { lock, unlock } from '../js/backup.js';
import { writeLetter } from '../js/letter.js';
import { findPlaces, readPlaces } from '../js/places.js';
import { CHALLENGES, FACTS, IDEAS, REGIONS, RECIPES, SWAPS } from '../js/content.js';
import { PANTRY, cookWith, amount, changeMeal, makePlan, shoppingList } from '../js/planner.js';

const me = { id: 'aaaaaaaa11111111', name: 'Mira' }, friend = { id: 'bbbbbbbb22222222', name: 'Jonas 🌱' };

test('damaged saved data never breaks the app', () => {
  for (const bad of [null, 5, 'x', [], { checkins: { '2026-01-01': 'nope', x: 'all' }, saved: [1, null, 'ok'], places: [null, { name: '' }], pod: { id: '<b>' }, plan: { meals: [null] }, feel: { '2026-01-01': null } }]) {
    const s = clean(bad);
    assert.deepEqual(s.checkins, {}); assert.deepEqual(s.places, []); assert.equal(s.pod, null); assert.equal(s.plan, null);
  }
  const store = createStore({ getItem: () => '{broken', setItem() { throw new Error(); }, removeItem() {} });
  assert.equal(store.works(), false);
});
test('recipes travel between phones, whatever is in them', () => {
  const d = cleanDish({ name: 'Oma’s <b>erwtensoep', by: 'Mira', items: '500 g spliterwten\n\n 1 prei ', steps: ['Kook alles.'], serves: '4', min: 'x', own: true });
  assert.deepEqual([d.items, d.serves, d.min], [['500 g spliterwten', '1 prei'], 4, 30]);
  assert.deepEqual(decodeDish(`Try! https://x.org/#dish-${encodeDish(d)}`), { ...d, own: false });
  for (const bad of ['', '#dish-abc', `#dish-${'a'.repeat(30000)}`]) assert.equal(decodeDish(bad), null);
  assert.match(d.id, /^[a-f0-9]{16}$/, 'a new recipe gets its own id');
  assert.match(clean({}).me.id, /^[a-f0-9]{16}$/);
  assert.equal(cleanDish({ name: 'Only a name' }), null);
  const big = cleanDish({ name: 'n'.repeat(99), items: Array(99).fill('é'.repeat(99)), steps: Array(99).fill('é'.repeat(999)) });
  assert.ok(decodeDish(`#dish-${encodeDish(big)}`), 'the largest recipe still fits in a link');
  assert.equal(clean({ dishes: [d, d, null, 4] }).dishes.length, 1);
});
test('the one rule: animal products are caught, plant versions are not', () => {
  const fine = ['200 ml oat milk', 'vegan butter', '2 el pindakaas', 'havermelk', 'kokosmelk', 'soy yoghurt', 'Sojamilch', 'vegane Sahne', 'plantaardige room', 'peanut butter', 'eggplant', 'butternut squash', 'coconut cream', 'butter beans', 'egg-free noodles', 'pasta without egg', 'water at room temperature', 'lemon rind', 'vegan smoked bacon', 'cream of tartar', 'champignons', 'aubergine', 'eikenbladsla', 'Reis', 'vegane Hähnchenbrust'];
  for (const x of fine) assert.deepEqual(animalWords([x]), [], x);
  for (const [x, w] of [['200 ml milk', 'milk'], ['2 Eier', 'eier'], ['100 g kaas', 'kaas'], ['roomboter', 'roomboter'], ['1 Hähnchenbrust', 'hähnchenbrust'], ['Butter', 'butter'], ['oats and milk', 'milk'], ['rundergehakt', 'rundergehakt']]) assert.deepEqual(animalWords([x]), [w], x);
  for (const r of RECIPES) assert.deepEqual(animalWords(r.items.map((i) => i[2])), [], r.id);
  const fixed = sayPlant(['200 ml milk', '1 onion', 'butter and cheese']);
  assert.deepEqual(fixed, ['200 ml vegan milk', '1 onion', 'vegan butter and vegan cheese']); assert.deepEqual(animalWords(fixed), []);
});
test('newcomers get a welcome, people who already used the app do not', () => {
  assert.equal(clean({}).start, ''); assert.equal(clean({ checkins: { '2026-12-30': 'some' } }).start, 'try'); assert.equal(clean({ start: '<b>' }).start, '');
  const ids = CHALLENGES.flatMap((c) => c.steps.map((s) => s[0]));
  assert.equal(new Set(ids).size, ids.length); assert.deepEqual(clean({ tried: [ids[0], 'X!'] }).tried, [ids[0]]);
});
test('typed amounts scale, other numbers stay', () => {
  for (const [line, factor, want] of [['200 g lentils', 2, '400 g lentils'], ['400g rice', 0.5, '200g rice'], ['1½ onions', 2, '3 onions'], ['1/2 tsp salt', 3, '1½ tsp salt'], ['2-3 cloves garlic', 2, '4-6 cloves garlic'], ['1,5 l water', 2, '3 l water'], ['½ prei', 0.5, '¼ prei'], ['1 tin beans (400 g)', 2, '2 tin beans (400 g)'],
    ['5-spice powder', 2, '5-spice powder'], ['70% chocolate', 2, '70% chocolate'], ['00 flour', 2, '00 flour'], ['1/0 egg', 2, '1/0 egg'], ['salt', 2, 'salt'], ['200 g lentils', 1, '200 g lentils']]) assert.equal(scaleLine(line, factor), want, line);
});
test('earlier choices become plain votes', () => {
  assert.deepEqual(clean({ strategy: { photos: 8, sync: 1, '<b>': 1 } }).picks, ['photos', 'sync']); assert.deepEqual(clean({ votes: ['photos'] }).picks, ['photos']); assert.deepEqual(clean({ picks: ['a', 'a', 3] }).picks, ['a']);
});
test('seasons follow the place', () => {
  const pumpkin = RECIPES.find((r) => r.id === 'pumpkin-dal');
  assert.deepEqual(['nw', 'sh', 'other'].map((region) => inSeason(pumpkin, { month: 10, region })), [true, false, null]);
  assert.deepEqual(['Europe/Copenhagen', 'Europe/Rome', 'Pacific/Auckland', 'America/New_York', ''].map(guessRegion), ['nw', 'south', 'sh', 'other', 'other']);
  assert.equal(clean({ region: '<b>' }).region, '');
});
test('suggestions fit the person', () => {
  const when = { month: 1, region: 'nw' }, ask = (x) => suggest({ made: {}, saved: [], ...when, ...x });
  assert.equal(ask({}).length, 3);
  const [first] = ask({ made: { 'pumpkin-dal': 'yes' } });
  assert.match(first.why, /Because you like Pumpkin dal/);
  for (const avoid of [['soy'], ['gluten'], ['nuts']]) for (const t of ask({ avoid, made: { 'lentil-bolognese': 'yes', 'tofu-noodles': 'no' } })) {
    assert.ok(!t.r.has.includes(avoid[0])); assert.ok(!['lentil-bolognese', 'tofu-noodles'].includes(t.r.id)); assert.notEqual(inSeason(t.r, when), false);
  }
  assert.deepEqual(ask({ made: Object.fromEntries(RECIPES.map((r) => [r.id, 'yes'])) }), []);
});
const table = () => cleanTable({ dish: 'Snert', by: 'Mira', kind: 'home', date: '2026-12-31', time: '19:00', area: 'Nørrebro', seats: 5, online: 4, contains: 'celery', own: true });
test('an invitation never carries guests', () => {
  const t = addRequest(table(), { id: friend.id, name: 'Jonas', n: 2, diet: 'nut allergy', ok: false });
  const got = decodeTable(`Come! https://x.org/#dinner-${encodeTable(t)}`);
  assert.deepEqual([got.guests, got.own, got.dish], [[], false, 'Snert']);
  assert.ok(!atob(encodeTable(t).replaceAll('-', '+').replaceAll('_', '/')).includes('allergy'));
  for (const bad of ['', '#dinner-abc', `#dinner-${'a'.repeat(7000)}`]) assert.equal(decodeTable(bad), null);
  assert.equal(cleanTable({ ...table(), time: '25:00' }), null);
  assert.equal(cleanTable({ ...table(), contains: '' }), null, 'allergens are required');
});
test('the host decides, and seats never run over', () => {
  const ask = (id, n) => decodeRequest(`#guest-${encodeRequest(table().id, { id, name: 'G', n, diet: '', ok: true })}`).guest;
  let t = addRequest(addRequest(table(), ask(friend.id, 3)), ask('cccccccc33333333', 2));
  assert.ok(t.guests.every((g) => !g.ok), 'nobody can approve themselves');
  t = decide(t, friend.id, true); assert.equal(free(t), 1);
  assert.equal(decide(t, 'cccccccc33333333', true), t, 'a group of two does not fit in one seat');
  assert.equal(addRequest(t, ask(friend.id, 3)), t, 'opening the same request twice changes nothing');
  assert.equal(addRequest(t, ask(friend.id, 4)).guests.find((g) => g.id === friend.id).ok, false, 'a bigger group must ask again');
  assert.equal(decide(t, friend.id, false).guests.length, 1);
});
test('old tables and their guests disappear', () => {
  assert.equal(cleanTables([table()], '2027-01-07').length, 1);
  assert.equal(cleanTables([table()], '2027-01-08').length, 0);
});
test('video links are known sites without tracking', () => {
  for (const u of ['https://youtu.be/dQw4w9WgXcQ?si=track', 'https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=3', 'https://www.youtube.com/shorts/dQw4w9WgXcQ']) assert.equal(cleanVideo(u), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(cleanVideo('https://vimeo.com/12345'), 'https://vimeo.com/12345');
  for (const u of ['javascript:alert(1)', 'https://evil.org/watch?v=dQw4w9WgXcQ', 'https://youtube.com.evil.org/watch?v=dQw4w9WgXcQ', 'x', null]) assert.equal(cleanVideo(u), '');
});
test('the money question is rare, and no means no for 30 days', () => {
  const s = { ...empty(), since: '2027-01-01' };
  assert.equal(timeToAsk(s, true, '2027-01-30'), false); assert.equal(timeToAsk(s, true, '2027-01-31'), true);
  assert.equal(timeToAsk(s, false, '2027-01-31'), false, 'never without a payment page');
  const no = { ...s, askedOn: '2027-01-31' };
  assert.equal(timeToAsk(no, true, '2027-03-01'), false); assert.equal(timeToAsk(no, true, '2027-03-02'), true);
  assert.equal(timeToAsk({ ...s, gave: true }, true, '2028-01-01'), false);
  assert.equal(timeToAsk({ ...s, feel: { '2027-01-31': { Mood: 'Low' } } }, true, '2027-01-31'), false);
  assert.equal(clean({ since: '2999-01-01' }).since, dayKey()); assert.equal(clean({ askedOn: '2999-01-01' }).askedOn, ''); assert.equal(clean({ since: '2026-01-01' }).since, '2026-01-01');
});
test('a challenge travels to a friend, and both see each other', () => {
  const c = cleanChallenge({ kind: 'meal', days: 7, start: '2027-03-25' });
  assert.deepEqual([dayOf(c, '2027-03-24'), dayOf(c, '2027-03-25'), dayOf(c, '2027-03-31')], [-1, 0, 6], 'also across the change of clocks');
  assert.deepEqual([running(c, '2027-03-24'), running(c, '2027-03-31'), running(c, '2027-04-01')], [false, true, false]);
  const mine = createPod('x', 50, me, c); mine.members[me.id].done = toggleDay([], 0);
  const theirs = joinPod(decodePod(`#pod-${encodePod(mine)}`), friend);
  theirs.members[friend.id].done = [0, 1]; theirs.members[me.id].done = [0, 1, 2, 3]; theirs.members[me.id].at += 9;
  const merged = mergePods(mine, decodePod(encodePod(theirs)), me.id);
  assert.deepEqual([merged.members[me.id].done, merged.members[friend.id].done, merged.challenge], [[0], [0, 1], c], 'a friend cannot tick my days');
  assert.deepEqual(toggleDay([0, 1], 1), [0]);
  for (const bad of [null, { kind: 'x', days: 7, start: '2027-01-01' }, { kind: 'meal', days: 5000, start: '2027-01-01' }, { kind: 'own', own: ' ', days: 7, start: '2027-01-01' }, { kind: 'meal', days: 7, start: 'soon' }]) assert.equal(cleanChallenge(bad), null);
  assert.equal(clean({ pod: { id: 'aaaaaaaa', name: 'Old pod', goal: 20, members: {} } }).pod.challenge, null, 'pods from before still work');
});
test('two low weeks', () => {
  const now = new Date(2026, 0, 20), feel = {};
  for (let i = 0; i < 14; i++) feel[dayKey(new Date(2026, 0, 20 - i))] = { Mood: 'Low' };
  assert.equal(lowForTwoWeeks(feel, now), true);
  delete feel['2026-01-12'];
  assert.equal(lowForTwoWeeks(feel, now), false);
});
test('pods travel between phones and add up', () => {
  const mine = createPod('Sunday Soup Club', 50, me);
  let theirs = joinPod(decodePod(`Hi! https://x.org/#pod-${encodePod(mine)}`), friend);
  theirs.members[friend.id].meals = 4; theirs.members[me.id].meals = 999; theirs.members[me.id].at += 5;
  mine.members[me.id].meals = 3;
  const merged = mergePods(mine, decodePod(encodePod(theirs)), me.id);
  assert.equal(merged.members[me.id].meals, 3, 'a friend cannot change my number');
  assert.equal(merged.members[friend.id].name, 'Jonas 🌱');
  assert.equal(podTotal(merged), 7);
  for (const bad of ['', 'hello', '#pod-abc', `#pod-${'a'.repeat(9000)}`]) assert.equal(decodePod(bad), null);
});
test('a clock in the future cannot freeze a friend', () => {
  const p = createPod('A', 5, me);
  p.members[friend.id] = { name: 'J', meals: 1, at: Date.now() * 2 };
  assert.ok(decodePod(encodePod(p)).members[friend.id].at <= Date.now());
});
test('backups open only with the right password', async () => {
  const s = empty(); s.me.name = 'Zoë';
  const file = await lock(s, 'a long password');
  assert.ok(!file.includes('Zoë'));
  assert.deepEqual(await unlock(file, 'a long password'), s);
  await assert.rejects(unlock(file, 'another password'), /wrong-password/);
  await assert.rejects(unlock('{}', 'x'), /not-a-backup/);
});
test('letters hold the person’s words and only what they ask for', () => {
  const l = writeLetter({ lang: 'de', why: ' Mein Einkauf wird teuer. ', asks: ['veg'], name: 'Mira' });
  assert.match(l.body, /Mein Einkauf wird teuer\./); assert.match(l.body, /Mehrwertsteuer/); assert.doesNotMatch(l.body, /Fleisch/); assert.match(l.body, /Mira$/);
});
test('plans keep allergies out, for every choice', () => {
  for (let month = 1; month <= 12; month++) for (const avoid of [['nuts'], ['soy'], ['gluten'], ['nuts', 'soy', 'gluten']]) for (let days = 1; days <= 7; days++) {
    const p = makePlan({ days, people: 4, wants: ['pasta', 'tofu'], avoid, twice: days % 2 === 0, month, region: 'nw' });
    assert.equal(p.meals.reduce((n, m) => n + m.days, 0), days);
    for (const m of [...p.meals, ...changeMeal(p, 0, { month, region: 'nw' }).meals]) assert.ok(!RECIPES.find((r) => r.id === m.id).has.some((x) => avoid.includes(x)));
  }
});
test('shopping list adds up the same thing once', () => {
  const list = shoppingList({ people: 4, meals: [{ id: 'lentil-soup', days: 1 }, { id: 'pumpkin-dal', days: 2 }] }).flatMap((g) => g.items);
  assert.ok(list.some((i) => i.label === '900 g red lentils'), JSON.stringify(list)); // 300 + 600
  assert.ok(list.some((i) => i.label === '6 onions'));
  assert.equal(new Set(list.map((i) => i.key)).size, list.length);
  assert.equal(amount(1, 'tin'), '1 tin'); assert.equal(amount(0, ''), '');
});
test('content is complete and honest', () => {
  for (const [region, { months }] of Object.entries(REGIONS)) for (let month = 1; month <= 12; month++) {
    assert.ok(!months || months[month - 1].length >= 4);
    assert.ok(RECIPES.filter((r) => inSeason(r, { month, region }) !== false).length >= 6, `${region} ${month}`);
  }
  for (const r of RECIPES) for (const n of r.needs) assert.ok(REGIONS.nw.months.flat().includes(n), n);
  const animal = /\b(milk|butter|cheese|cream|egg|eggs|honey|chicken|beef|pork|fish|yoghurt)\b/i, fine = /(soy|oat|coconut) (milk|cream)|chocolate without milk|peanut butter|without egg/gi;
  for (const r of RECIPES) {
    const all = [...r.items.map((i) => i[2]), ...r.steps].join(' ');
    assert.doesNotMatch(r.items.map((i) => i[2]).join(' ').replace(fine, ''), animal, r.id);
    assert.equal(/pasta|noodles|barley|oats|flour|couscous|sandwich bread|breadcrumbs/.test(all) , r.has.includes('gluten'), `${r.id} gluten`);
    assert.equal(/tofu|soy|chocolate/.test(all), r.has.includes('soy'), `${r.id} soy`);
    assert.equal(/walnut|peanut|cashew/.test(all), r.has.includes('nuts'), `${r.id} nuts`);
  }
  for (const s of SWAPS) if (s.recipe) assert.ok(RECIPES.some((r) => r.id === s.recipe));
  for (const f of FACTS) assert.ok(f.u.startsWith('https://') && f.s && f.k);
});
test('places: map data is read safely', async () => {
  const json = { elements: [{ type: 'node', id: 1, lat: 52.501, lon: 13.4, tags: { name: 'Küfa', social_facility: 'soup_kitchen' } }, { type: 'way', id: 2, center: { lat: 52.5, lon: 13.4 }, tags: { name: 'Green', 'diet:vegan': 'only', check_date: '2026-11-02' } }, { type: 'node', id: 3, tags: { name: 'No spot' } }, { type: 'node', id: 4, lat: 1, lon: 1 }] };
  const list = readPlaces(json, 52.5, 13.4);
  assert.deepEqual(list.map((p) => [p.name, p.kind, p.metres]), [['Green', 'vegan', 0], ['Küfa', 'kitchen', 111]]);
  assert.deepEqual(readPlaces(null, 0, 0), []);
  await assert.rejects(findPlaces('nowhere', async () => ({ ok: true, json: async () => [] })), /unknown-area/);
});
test('every app file is available offline', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of readdirSync(new URL('../js/', import.meta.url))) assert.ok(sw.includes(`'${f.replace('.js', '')}'`), f);
});

test('cooking with what you have: complete matches come first, allergies stay out', () => {
  const [best] = cookWith(['lentil', 'carrot', 'onion']); assert.equal(best.r.id, 'lentil-soup'); assert.deepEqual(best.missing, []);
  assert.deepEqual(cookWith([]), []); assert.ok(cookWith(['tofu'], ['soy']).every((x) => !x.r.has.includes('soy')));
  assert.equal(new Set(PANTRY).size, PANTRY.length); for (const x of PANTRY) assert.ok(cookWith([x]).length, x);
});

test('a gallery is one safe page, with the recipes inside for other apps', () => {
  const page = galleryPage({ name: '<script>x</script>', words: 'a & b', dishes: [{ name: 'Dal </script><img src=x onerror=alert(1)>', serves: 2, min: 30, items: ['lentils'], steps: ['Cook'], tags: [] }] });
  assert.ok(!page.includes('<img')); assert.equal((page.match(/<\/script>/g) ?? []).length, 1); assert.equal(JSON.parse(/id="peasful">(.*)<\/script>/s.exec(page)[1]).recipes[0].items[0], 'lentils');
});
test('names of helpers are real: no examples, and always a link', () => { for (const f of FRIENDS) { assert.ok(FRIEND_KINDS[f.kind] && f.name && f.what); assert.match(f.url, /^https:\/\//); assert.doesNotMatch(f.url, /example/); } });

test('every fun challenge fits in an invitation, in all three languages', () => {
  const seen = new Set(); for (const g of FUN) for (const x of g.list) for (const goal of x.slice(1)) { assert.deepEqual(cleanChallenge({ kind: 'own', own: goal, days: x[0], start: '2027-01-01' })?.own, goal); assert.ok(!seen.has(goal), goal); seen.add(goal); assert.deepEqual(animalWords([goal]), []); }
  assert.ok(FUN.flatMap((g) => g.list).length >= 100);
});

test('every list of ideas is complete, in three languages, and asks for nothing from an animal', async () => {
  const { LISTS, questionOf, say } = await import('../js/ideas.js'), seen = new Set(); assert.ok(LISTS.flatMap((g) => g.list).length >= 118);
  for (const g of LISTS) { assert.ok(g.name.length === 3 && g.what.length === 3); for (const row of g.list) { assert.equal(row.length, 3); for (const x of row) assert.ok(x.trim() && !x.includes('  '), x); assert.ok(!seen.has(row[0]), row[0]); seen.add(row[0]); } }
  assert.notEqual(questionOf('2026-12-30'), questionOf('2026-12-31')); assert.equal(say(questionOf('2026-12-30'), 'xx'), questionOf('2026-12-30')[0]);
});
test('sweet things and breakfast never end up in the dinner plan', () => {
  for (let i = 0; i < 60; i++) for (const m of makePlan({ days: 7, people: 2, wants: [], avoid: [], twice: false, month: 6, region: 'nw' }).meals) assert.ok(!RECIPES.find((r) => r.id === m.id).tags.some((t) => ['breakfast', 'sweet', 'snack', 'bake', 'side'].includes(t)));
});
test('a reminder rings once a day for as long as the challenge lasts', async () => {
  const { reminderFile } = await import('../js/invite.js'), f = reminderFile({ id: 'x1', title: 'Soup, together; yes', start: '2027-01-02', days: 7, time: '17:30' });
  assert.match(f, /DTSTART:20270102T173000\r\n/); assert.match(f, /RRULE:FREQ=DAILY;COUNT=7/); assert.match(f, /SUMMARY:Soup\\, together\\; yes/);
});

test('no part of the app takes over a screen, button or form of another part', async () => {
  const { readFileSync } = await import('node:fs'), src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), block = (name) => { const a = src.indexOf(`const ${name} = {`), b = src.indexOf('\n};', a); return src.slice(a, b); };
  const keys = (name) => new Set([...block(name).matchAll(/^  (?:async )?(?:'([\w-]+)'|([\w-]+))(?=\(|:)/gm)].map((m) => m[1] ?? m[2]).concat([...block(name).matchAll(/[,}] '?([\w-]+)'?: (?:async )?\(/g)].map((m) => m[1])));
  const none = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : none), apply: () => none }), seen = { views: keys('views'), acts: keys('acts'), forms: keys('forms') };
  assert.ok(seen.views.has('dish') && seen.views.has('cookbook') && seen.acts.has('share-dish') && seen.forms.has('dish'));
  for (const [file, make] of [['food', 'createFood'], ['helper', 'createHelper'], ['wiki', 'createWiki'], ['kitchen-view', 'createKitchen'], ['plus', 'createPlus'], ['wild', 'createWild'], ['health', 'createHealth'], ['loved', 'createLoved'], ['sources', 'createSources'], ['learned', 'createLearned'], ['social', 'createSocial'], ['community', 'createCommunity'], ['fit', 'createFit'], ['plans', 'createPlans']]) { const made = (await import(`../js/${file}.js`))[make](file === 'food' ? { helper: { HOLD: {} } } : { storage: { getItem: () => null }, net: {}, ui: {}, store: none }); for (const kind of ['views', 'acts', 'forms']) for (const k of Object.keys(made[kind] ?? {})) { assert.ok(!seen[kind].has(k), `${file} takes over ${kind} "${k}"`); seen[kind].add(k); } }
});
