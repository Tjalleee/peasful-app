// Opens vegan recipes from the Wikibooks Cookbook inside the app, so the app itself stays small.
// Recipes: Wikibooks contributors, CC BY-SA 4.0. Nothing is fetched until the person asks.
// We read the page source and keep plain text only. No HTML, scripts or pictures come along.
import { cleanDish, cleanWiki, LIMITS } from './cookbook.js';

const API = 'https://en.wikibooks.org/w/api.php';
const IN = 'Category:Vegan recipes';

async function ask(params, get) {
  let res;
  try { res = await get(`${API}?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', ...params })}`, { signal: AbortSignal.timeout(20000), credentials: 'omit' }); } catch { throw new Error('offline'); }
  if (!res.ok) throw new Error('offline');
  const json = await res.json();
  if (json?.error) throw new Error('offline');
  return json?.query ?? {};
}

// Letters and numbers only, so nobody can search outside the vegan category by accident.
const words = (v) => (String(v ?? '').slice(0, 60).match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => w.toLowerCase()).join(' ');

export async function findRecipes(search = '', get = fetch) {
  const q = await ask({ list: 'search', srsearch: `incategory:"Vegan recipes" ${words(search)}`.trim(), srnamespace: '102', srlimit: '500', srprop: '', srinfo: '' }, get);
  const names = (Array.isArray(q.search) ? q.search : []).map((x) => cleanWiki(String(x?.title ?? '').replace(/^Cookbook:/, ''))).filter(Boolean);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'en'));
}

export async function openRecipe(name, get = fetch) {
  const title = cleanWiki(name);
  if (!title) throw new Error('unknown');
  const q = await ask({ titles: `Cookbook:${title}`, redirects: '1', prop: 'revisions|categories', rvprop: 'content', rvslots: 'main', clcategories: IN }, get);
  const page = q.pages?.[0];
  // The link may point anywhere in the cookbook. Only pages marked vegan open here.
  if (!page || page.missing || !page.categories?.some((c) => c.title === IN)) throw new Error('unknown');
  const dish = readRecipe(String(page.title).replace(/^Cookbook:/, ''), page.revisions?.[0]?.slots?.main?.content, page.pageid);
  if (!dish) throw new Error('unreadable');
  return dish;
}

// {{convert|½|in|cm}} and {{convert|1|-|2|cm}} hold amounts, so keep the number and its first unit.
function convert(inner) {
  const out = [];
  for (const part of inner.split('|').slice(1).map((x) => x.trim())) {
    out.push(part);
    if (!/^([\d.,/½¼¾⅓⅔⅛+\s]+|-|–|to|and|or|by|x|×)$/.test(part)) break;
  }
  return out.join(' ');
}
const ENTITIES = { nbsp: ' ', amp: '&', deg: '°', ndash: '–', mdash: '–', frac12: '½', frac14: '¼', frac34: '¾', times: '×', quot: '"' };

export function plainText(source) {
  let s = String(source ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '').replace(/<gallery[\s\S]*?<\/gallery>/gi, '');
  // Templates and links can sit inside each other, so work from the inside out.
  for (let i = 0; i < 8; i++) {
    const next = s.replace(/\{\{([^{}]*)\}\}/g, (_, t) => (/^\s*convert\s*\|/i.test(t) ? convert(t) : /^\s*lang\s*\|/i.test(t) ? t.split('|').pop() : ''))
      .replace(/\[\[([^[\]]*)\]\]/g, (_, t) => (/^\s*(file|image|category)\s*:/i.test(t) ? '' : t.split('|').pop().replace(/^:?(cookbook|w):/i, '')));
    if (next === s) break;
    s = next;
  }
  return s.replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, '$1').replace(/\[?https?:\/\/[^\s\]]+\]?/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[a-z][^<>]*>/gi, '')
    .replace(/&(\w+);/g, (all, e) => ENTITIES[e] ?? all).replace(/'{2,}/g, '').replace(/__[A-Z]+__/g, '');
}

// Lists and loose lines. A small heading becomes "Sauce:" so people see what belongs together.
function linesOf(body) {
  const out = [];
  for (const raw of body.split('\n')) {
    const head = /^={3,}\s*(.+?)\s*={3,}\s*$/.exec(raw), line = (head ? `${head[1].replace(/:$/, '')}:` : raw.replace(/^[#*:;\s]+/, '')).replace(/\s+/g, ' ').trim();
    if (line) out.push(line);
  }
  return out.filter((x, i) => !x.endsWith(':') || i < out.length - 1);
}

export function readRecipe(name, source, pageId) {
  const s = String(source ?? ''), summary = (key) => plainText(new RegExp(`\\|\\s*${key}\\s*=([^\\n]*?)(?=\\||\\}\\}|\\n)`, 'i').exec(s)?.[1] ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
  // Amounts in a table lose their meaning as plain text. Better to send people to the page.
  if (/^\s*\{\|/m.test(s)) return null;
  const parts = plainText(s).split(/^==(?!=)\s*(.+?)\s*==\s*$/m), section = (test) => { for (let i = 1; i < parts.length; i += 2) if (test.test(parts[i])) return linesOf(parts[i + 1]); return []; };
  const items = section(/^ingredients?\b/i), steps = section(/^(procedure|method|directions|instructions)\b/i), warn = section(/^warnings?\b/i);
  const how = steps.length ? steps : section(/^preparation\b/i);
  // Never cut a recipe off halfway: a missing step is worse than no recipe.
  if (!items.length || !how.length || items.length > LIMITS.items || how.length > LIMITS.steps || items.some((x) => x.length > LIMITS.item) || how.some((x) => x.length > LIMITS.step)) return null;
  const serves = summary('servings') || summary('yield'), time = summary('time');
  return cleanDish({
    id: `wiki${String(pageId ?? 0).padStart(8, '0')}`, name: String(name).replace(/\s*\(recipe\)$/i, ''), wiki: name, items, steps: how,
    info: [serves && (/^[\d\s–-]+$/.test(serves) ? `Serves ${serves}` : `Makes ${serves}`), time].filter(Boolean).join('. '), warn: warn.join(' '), from: `${name}, Wikibooks Cookbook, CC BY-SA 4.0`,
  });
}
