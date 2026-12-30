// What grows when and where, and personal suggestions. All worked out on the phone.
import { RECIPES, REGIONS } from './content.js';

const SOUTH = /^Europe\/(Madrid|Lisbon|Rome|Athens|Malta|Vatican|San_Marino|Andorra|Gibraltar|Podgorica|Tirane)$/;
const DOWN = /^(Australia\/(Sydney|Melbourne|Hobart|Adelaide|Perth|Canberra)|Pacific\/Auckland|Africa\/Johannesburg)$/;
// A first guess from the clock setting. People can always change it.
export function guessRegion(zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') {
  return SOUTH.test(zone) ? 'south' : DOWN.test(zone) ? 'sh' : zone.startsWith('Europe/') ? 'nw' : 'other';
}

export const growing = ({ month, region }) => REGIONS[region]?.months?.[month - 1] ?? null;

// true, false, or null when we don't know what grows there.
export function inSeason(r, when) {
  if (!r.needs.length) return true;
  const now = growing(when);
  return now ? r.needs.every((x) => now.includes(x)) : null;
}

const TASTE = { pulses: 'beans or lentils', pasta: 'pasta or noodles', curry: 'warm spices', soup: 'soups and stews', tofu: 'tofu', breakfast: 'breakfast', bake: 'baking', sweet: 'something sweet', grill: 'something for the grill', snack: 'snacks' };

// Up to three suggestions, each with an honest reason. No hidden scores.
export function suggest({ made, saved, avoid = [], ...when }) {
  const liked = RECIPES.filter((r) => made[r.id] === 'yes' || (saved.includes(r.id) && made[r.id] !== 'no'));
  const open = RECIPES.filter((r) => !made[r.id] && !saved.includes(r.id) && inSeason(r, when) !== false && !r.has.some((x) => avoid.includes(x)));
  const out = [], add = (r, why) => { if (r && !out.some((x) => x.r === r)) out.push({ r, why }); };
  let best = null;
  for (const l of liked) for (const r of open) {
    const same = r.tags.filter((t) => l.tags.includes(t));
    if (same.length && same.length > (best?.same.length ?? 0)) best = { r, l, same };
  }
  if (best) add(best.r, `Because you like ${best.l.name}: also ${TASTE[best.same[0]]}`);
  add(open.find((r) => r.needs.length && r.cost === 1 && inSeason(r, when) && !out.some((x) => x.r === r)), 'In season now, and low cost');
  add(open.find((r) => r.tags.includes('pulses') && !out.some((x) => x.r === r)), 'Beans or lentils: filling, cheap and full of fibre');
  add(open.find((r) => r.min <= 30 && !out.some((x) => x.r === r)), 'Something new, ready in 30 minutes or less');
  return out.slice(0, 3);
}
