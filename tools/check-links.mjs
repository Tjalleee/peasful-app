// Checks that every outside link in the app still exists and still goes where we think.
// Run with: npm run check-links. GitHub runs it every week.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findRecipes, openRecipe } from '../js/library.js';

const SKIP = ['nominatim.openstreetmap.org', 'overpass-api.de', 'en.wikibooks.org', 'www.youtube.com', 'vimeo.com']; // services, or built from a code
const site = (u) => new URL(u).hostname.replace(/^www\./, '');

export function linksIn(source) {
  return [...new Set(source.match(/https?:\/\/[^\s'"`<>)|]+/g) ?? [])].filter((u) => !u.includes('${') && !SKIP.includes(new URL(u).hostname));
}
// ok, unsure (the site refuses robots, a person should look) or broken.
export function judge(url, status, finalUrl) {
  if (!url.startsWith('https://')) return ['broken', 'not a secure link'];
  if ([401, 403, 405, 429].includes(status) || status >= 500) return ['unsure', `answered ${status}`];
  if (status > 200 && status < 300) return ['unsure', `answered ${status}`];
  if (status !== 200) return ['broken', status ? `answered ${status}` : 'no answer'];
  if (!finalUrl.startsWith('https://')) return ['broken', 'ends on a page that is not secure'];
  if (site(url) === 'doi.org') return ['ok', '']; // made to send you on to the publisher
  if (site(finalUrl) !== site(url)) return ['broken', `now goes to another site: ${site(finalUrl)}`];
  if (new URL(url).pathname.length > 1 && new URL(finalUrl).pathname === '/') return ['broken', 'the page is gone, it goes to the front page'];
  return ['ok', ''];
}
// On GitHub, problems also show up as notes that everyone can read.
const say = (state, line) => { console.log(`${state.padEnd(7)} ${line}`); if (process.env.GITHUB_ACTIONS) console.log(`::${{ ok: 'notice', unsure: 'warning', broken: 'error' }[state]}::${line}`); };
const AGENT = { 'user-agent': 'PeasfulLinkCheck/1.0 (+https://github.com/Tjalleee/peasful-app)' };
// Wikimedia asks scripts to say who they are. A browser does that by itself.
const polite = (url, options) => fetch(url, { ...options, headers: AGENT });
async function visit(url) {
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: AGENT });
      await res.body?.cancel();
      return judge(url, res.status, res.url);
    } catch { /* try once more */ }
  }
  return ['unsure', 'no answer'];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = new URL('../js/', import.meta.url);
  const all = [...new Set(readdirSync(folder).filter((f) => f.endsWith('.js') && !f.startsWith('recipes-')).flatMap((f) => linksIn(readFileSync(new URL(f, folder), 'utf8'))))].sort();
  let broken = 0;
  try {
    const list = await findRecipes('', polite), beans = await findRecipes('beans', polite), one = await openRecipe('Red Lentil Soup', polite);
    if (list.length < 100 || !beans.length || beans.length >= list.length) throw new Error(`only ${list.length} recipes, ${beans.length} with beans`);
    say('ok', `free library: ${list.length} recipes, ${beans.length} with beans, "${one.name}" opens with ${one.steps.length} steps`);
  } catch (e) { broken++; say('broken', `free library (${e.message})`); }
  for (const url of all) { const [state, why] = await visit(url); if (state === 'broken') broken++; say(state, `${url}${why ? `  (${why})` : ''}`); }
  console.log(`\n${all.length} links checked, ${broken} broken.`);
  process.exitCode = broken ? 1 : 0;
}
