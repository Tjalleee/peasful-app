import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FLAGS, QUICK, cleanFit, decodeFit, encodeFit, pickVoice, pieces, whatChanged } from '../js/fit.js';
import { HOW, LIST, WHERE, cleanPlans } from '../js/plans.js';
import { clean } from '../js/store.js';
import { openDb } from '../server/db.mjs';
import { ACCESS, createApi } from '../server/api.mjs';

test('reading aloud never uses a voice that sends your words away', () => {
  const v = (lang, localService) => ({ lang, localService }); assert.equal(pickVoice([v('nl-NL', false)], 'nl-NL'), null); assert.equal(pickVoice([v('nl-NL', false), v('nl_BE', true)], 'nl-NL').lang, 'nl_BE'); assert.equal(pickVoice([v('en-GB', true)], 'nl-NL'), null);
  for (const f of ['app', 'food', 'plus', 'helper', 'social']) assert.ok(!/speechSynthesis\.speak|new SpeechSynthesisUtterance/.test(readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')), `${f} must use sayAloud`);
  const p = pieces(`${'word '.repeat(90)}. Second one! Third`); assert.ok(p.every((x) => x.length <= 200)); assert.equal(p.join(' ').replace(/\s+/g, ' '), `${'word '.repeat(90)}. Second one! Third`.replace(/\s+/g, ' '));
});
test('settings travel in a link, and only settings', () => {
  const f = cleanFit({ size: 2, contrast: true, read: true }); assert.deepEqual(decodeFit(`#${encodeFit(f)}`), f); for (const bad of ['#fit-9', '#fit-1xyz', '#fit-', '']) assert.equal(decodeFit(bad), null, bad);
  assert.equal(clean({ big: true, airy: true }).fit.size, 1); assert.equal(clean({ big: true, airy: true }).fit.airy, true); assert.equal(clean({ big: true, fit: { size: 0 } }).fit.size, 0); assert.deepEqual(clean({ fit: f }).fit, f); assert.equal(cleanFit({ size: 99 }).size, 0);
  assert.equal(new Set(FLAGS.map(([c]) => c)).size, FLAGS.length); for (const [, , set] of QUICK) for (const k of Object.keys(set)) assert.ok(k === 'size' || FLAGS.some(([, x]) => x === k), k);
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8'); for (const k of ['contrast', 'airy', 'hands', 'simple', 'calm']) assert.ok(css.includes(`html.${k}`), k);
});
test('a screen reader hears only what is new', () => { assert.equal(whatChanged(['12 plans', 'Step 1'], ['9 plans', 'Step 1']), '9 plans'); assert.equal(whatChanged(['a'], ['a']), ''); assert.equal(whatChanged(['Hello.'], ['Hello. There']), 'There'); assert.equal(whatChanged([], ['', 'x']), 'x'); });
test('every plan is whole, honest and leads somewhere', () => {
  assert.equal(new Set(LIST.map((p) => p.id)).size, LIST.length);
  for (const p of LIST) { assert.ok(WHERE.some(([k]) => k === p.where), p.id); for (const c of p.how) assert.ok(HOW.some(([k]) => k === c) || 'ol'.includes(c), `${p.id} ${c}`); assert.ok([1, 2, 3].includes(p.sure)); if (p.sure > 1) assert.match(p.src, /^https:\/\//, `${p.id} needs a source`); assert.ok(p.steps.length >= 3 && p.steps.length <= 7);
    for (const r of [p.name, p.why, p.proof, p.sign, ...p.steps]) assert.ok(r.length === 3 && r.every((x) => x.trim()) && r.es.trim() && r.fr.trim(), p.id); }
  for (const [k] of HOW) assert.ok(LIST.some((p) => p.how.includes(k)), k); assert.ok(LIST.filter((p) => p.how.includes('h') && p.how.includes('w')).length >= 5, 'enough for someone who stays at home and does not phone');
});
test('plans and what changed are checked before they are kept', () => {
  const id = 'a'.repeat(16), good = { on: { menu: [0, 2] }, log: [{ id, on: '2027-01-02', plan: 'menu', text: 'Soup' }] }; assert.deepEqual(clean({ plans: good }).plans, good); assert.deepEqual(cleanPlans({ on: { menu: [2, 2, 99, 'x'], nope: [1] }, log: [{ id: 'x', on: 'y', text: 5 }, { id, on: '2027-01-02', plan: '<b>', text: ' ' }] }), { on: { menu: [2] }, log: [] }); assert.deepEqual(clean({}).plans, { on: {}, log: [] });
});
test('a host can say who can get in, and only in words we know', () => {
  let time = Date.UTC(2027, 0, 10, 12); const db = openDb(), api = createApi(db, { now: () => time }), ask = (u, m, p, body) => api.handle({ method: m, path: p, body, token: u?.token ?? '' }), token = '1'.padStart(64, '0'), { id } = ask(null, 'POST', '/account', { token }), u = { token, id }; ask(u, 'POST', '/account/name', { name: 'Mira', agreed: true }); db.run('UPDATE users SET created = 0');
  const post = (access) => ask(u, 'POST', '/posts', { kind: 'event', title: 'Soup', body: '', area: 'Library', town: 'Utrecht', public: true, data: { what: 'eat', date: '2027-02-01', time: '19:00', seats: 10, contains: 'celery', access } }); assert.deepEqual(post(['sign', 'level', '<b>', 'sign']).data.access, ['level', 'sign']); assert.equal(post(undefined).data.access, undefined); assert.ok(ACCESS.length > 5);
});
