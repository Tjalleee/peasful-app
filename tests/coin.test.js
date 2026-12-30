import test from 'node:test';
import assert from 'node:assert/strict';
import { accept, cleanPurse, confirmDeed, decodeAsk, decodeProof, emptyPurse, encodeAsk, encodeProof, isGenuine, makeKey, newAsk, pubOf, WEEK_MAX } from '../js/coin.js';
import { clean, dayKey } from '../js/store.js';

const purseFor = async () => ({ ...emptyPurse(), key: await makeKey() });
const earn = async (purse, friend, ask) => accept({ ...purse, asks: [...purse.asks, ask] }, decodeProof(`x #proof-${encodeProof(await confirmDeed(decodeAsk(`#deed-${encodeAsk(ask, purse.key, 'Mira')}`), friend, 'Sam'))}`));

test('a coin needs a real yes from someone else', async () => {
  const mira = await purseFor(), sam = await makeKey(), ask = newAsk('cooked'), got = await earn(mira, sam, ask);
  assert.equal(got.coins.length, 1); assert.equal(got.asks.length, 0); assert.equal(got.coins[0].by, 'Sam');
  assert.deepEqual(clean({ purse: got }).purse, got, 'survives saving');
  await assert.rejects(confirmDeed({ ...ask, to: pubOf(mira.key) }, mira.key, 'Mira'), /self/);
  await assert.rejects(confirmDeed({ ...ask, date: '2999-01-01', to: pubOf(mira.key) }, sam, 'Sam'), /future/);
});
test('changed, copied and stolen coins are refused', async () => {
  const mira = await purseFor(), sam = await makeKey(), ask = newAsk('taught'), waiting = { ...mira, asks: [ask] };
  const proof = await confirmDeed({ ...ask, to: pubOf(mira.key) }, sam, 'Sam');
  assert.ok(await isGenuine(proof));
  for (const change of [{ deed: 'garden' }, { date: '2020-01-01' }, { from: pubOf(await makeKey()) }, { to: pubOf(await makeKey()) }]) assert.equal(await isGenuine({ ...proof, ...change }), false, Object.keys(change)[0]);
  await assert.rejects(accept({ ...waiting, asks: [{ ...ask, deed: 'garden' }] }, { ...proof, deed: 'garden' }), /fake/);
  await assert.rejects(accept(mira, proof), /other/, 'nobody asked for it');
  await assert.rejects(accept({ ...waiting, key: await makeKey() }, proof), /other/, 'meant for someone else');
  await assert.rejects(accept(await accept(waiting, proof), proof), /twice/);
});
test('coins are slow to earn', async () => {
  const sam = await makeKey(); let p = await earn(await purseFor(), sam, newAsk('cooked'));
  await assert.rejects(earn(p, sam, newAsk('garden')), /same-person/);
  p = await earn(p, sam, newAsk('garden', dayKey(new Date(Date.now() - 8 * 864e5))));
  for (let i = 1; i < WEEK_MAX; i++) p = await earn(p, await makeKey(), newAsk('compost'));
  await assert.rejects(earn(p, await makeKey(), newAsk('kitchen')), /week-full/);
});
test('damaged coin data never breaks the app', () => {
  for (const x of [null, [], 'x', { key: { d: 1 } }, { key: null, coins: [1] }]) assert.deepEqual(cleanPurse(x), emptyPurse());
  for (const x of ['', '#deed-', '#deed-!!', '#deed-e30', '#proof-e30', undefined]) { assert.equal(decodeAsk(x), null); assert.equal(decodeProof(x), null); }
  assert.equal(newAsk('constructor'), null); assert.equal(newAsk('cooked', 'soon'), null);
});
