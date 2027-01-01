// The app is written in English. This turns the screen into Dutch or German after it is drawn, so the code stays readable.
// Keys are the English words. "#" stands for a number, "{}" for anything else, and <0>…</0> for a link or bold part inside a sentence.
import { nl, de } from './languages.js';

export const NAMES = { en: 'English', nl: 'Nederlands', de: 'Deutsch', es: 'Español', fr: 'Français' };
// Spanish and French load only when someone wants them, so the app stays small for everyone else.
const LATER = { es: () => import('./text-es.js'), fr: () => import('./text-fr.js') };
export const readBook = (s) => Object.fromEntries(s.trim().split(/\n\n+/).map((b) => b.split('\n')));
export async function loadLanguage(code) { if (!LATER[code] || BOOKS[code]) return false; BOOKS[code] = readBook((await LATER[code]()).default); return true; }
// The first time, the app speaks the language of the phone, if it can.
export const guessLanguage = (list = []) => list.map((x) => String(x).slice(0, 2).toLowerCase()).find((x) => Object.hasOwn(NAMES, x)) ?? 'en';
const BOOKS = { nl, de }, INLINE = new Set(['B', 'A', 'BR', 'SPAN', 'BUTTON']);
let lang = 'en', exact = new Map(), loose = [];
export const locale = () => ({ en: 'en-GB', nl: 'nl-NL', de: 'de-DE', es: 'es-ES', fr: 'fr-FR' })[lang];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function setLanguage(next) {
  if (LATER[next] && !BOOKS[next]) next = 'en'; // still on its way
  if (next === lang) return;
  lang = Object.hasOwn(NAMES, next) ? next : 'en'; exact = new Map(); loose = [];
  for (const [k, v] of Object.entries(BOOKS[lang] ?? {})) {
    // The names of things may be part of a longer line, such as "One pot". They are looked up one by one.
    if (/#|\{\}/.test(k)) loose.push([new RegExp(`^${k.split(/(#|\{\})/).map((p) => (p === '#' ? '([\\d.,]+)' : p === '{}' ? '([^]+?)' : esc(p))).join('')}$`), v, k.replace(/#|\{\}/g, '').length]); else exact.set(k, v);
  }
  loose.sort((a, b) => b[2] - a[2]);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}
export function find(key) {
  if (exact.has(key)) return exact.get(key);
  if (key.includes(', ')) { const parts = key.split(', ').map((x) => exact.get(x)); if (parts.every(Boolean)) return parts.join(', '); }
  for (const [re, v] of loose) { const m = re.exec(key); if (m) { let i = 1; return v.replace(/\{(\d?)\}|#(\d?)/g, (_, a, b) => { const at = Number(a || b) || i++, x = m[at] ?? ''; return (x.length < key.length && find(x)) || x; }); } }
  return null;
}
// A row with its own languages: English, Dutch, German, and sometimes more by name. What is missing is looked up, or stays English.
const AT = { en: 0, nl: 1, de: 2 };
export const inLang = (row, code) => row[code] ?? (Object.hasOwn(AT, code) ? row[AT[code]] : (code === lang ? find(row[0]) ?? (/^[a-z]/.test(row[0]) ? null : find(row[0][0].toLowerCase() + row[0].slice(1))) : null) ?? row[0]);
export const missing = new Set();
export function tr(text, note = true) {
  if (lang === 'en') return text;
  const found = find(String(text).replace(/\s+/g, ' ').trim());
  if (note && found === null && /\p{L}{2}/u.test(text)) missing.add(text.trim());
  return found ?? text;
}
const skip = (el) => el.closest('[translate=no],[data-own]') || ['TEXTAREA', 'SCRIPT', 'svg'].includes(el.tagName);

export function translate(root) {
  if (lang === 'en' && !root.dataset.lang) return;
  if (root.tagName === 'NAV') { // the menu stays on screen, so it remembers its English words
    for (const a of root.querySelectorAll('a')) { a.dataset.en ??= a.textContent; a.textContent = tr(a.dataset.en); }
    root.dataset.en ??= root.getAttribute('aria-label'); root.setAttribute('aria-label', tr(root.dataset.en)); root.dataset.lang = '1'; return;
  }
  for (const el of root.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) if (el.hasAttribute(a) && !el.closest('[translate=no]')) el.setAttribute(a, tr(el.getAttribute(a)));
  const walk = (el) => {
    if (skip(el)) return;
    const nodes = [...el.childNodes], words = nodes.some((n) => n.nodeType === 3 && /\p{L}/u.test(n.data)), kids = nodes.filter((n) => n.nodeType === 1);
    if (!words) { kids.forEach(walk); return; }
    // A sentence with only small parts in it is one unit, so word order can change.
    if (kids.every((k) => INLINE.has(k.tagName))) {
      let i = 0; const key = nodes.map((n) => (n.nodeType === 3 ? n.data : `<${i}>${n.getAttribute('translate') === 'no' ? '{}' : n.textContent}</${i++}>`)).join('').replace(/\s+/g, ' ').trim();
      const said = find(key.replaceAll('{}', '\u2063'));
      if (said !== null) {
        if (!kids.length) { el.textContent = said; return; }
        const out = []; let rest = said, m;
        while ((m = /<(\d)>([^]*?)<\/\1>/.exec(rest))) { if (m.index) out.push(rest.slice(0, m.index)); const k = kids[m[1]]; if (k) { if (k.getAttribute('translate') !== 'no') k.textContent = m[2]; out.push(k); } rest = rest.slice(m.index + m[0].length); }
        if (rest) out.push(rest);
        el.replaceChildren(...out); return;
      }
      if (kids.length && lang !== 'en') missing.add(key);
    }
    for (const n of nodes) {
      if (n.nodeType === 1) { walk(n); continue; }
      if (n.nodeType !== 3 || !/\p{L}/u.test(n.data)) continue;
      const t = n.data.replace(/\s+/g, ' '), said = tr(t.trim(), !kids.length);
      if (said !== t.trim()) n.data = `${t.startsWith(' ') ? ' ' : ''}${said}${t.endsWith(' ') ? ' ' : ''}`;
    }
  };
  walk(root);
}
