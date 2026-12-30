// Your own gallery: one web page, made on your phone, with the recipes you choose. It is yours. Keep it, send it or put it on any website.
// The same recipes are inside as plain data, so nobody needs Peasful to use them later.
const h = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const COLOURS = [['#D9622B', '#F6C9A8'], ['#3F7A3A', '#CFE3C2'], ['#D79A1E', '#F5E3A1'], ['#8E2F6C', '#E7C6DC'], ['#B23A2B', '#F3C4B8'], ['#2F6430', '#C5E86C']];
const seed = (s) => [...s].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7);

// A plate as a painting: the same recipe always gets the same picture, drawn from its own ingredients.
export function plateArt(dish) {
  let n = seed(dish.name + dish.items.join('')); const next = (max) => { n = (n * 1103515245 + 12345) >>> 0; return (n >>> 8) % max; };
  const [deep, soft] = COLOURS[next(COLOURS.length)], shapes = dish.items.slice(0, 14).map(() => { const a = (next(360) * Math.PI) / 180, r = next(58), c = COLOURS[next(COLOURS.length)][next(2)], x = (100 + Math.cos(a) * r).toFixed(1), y = (100 + Math.sin(a) * r).toFixed(1), size = 6 + next(16); return next(3) ? `<circle cx="${x}" cy="${y}" r="${size}" fill="${c}"/>` : `<ellipse cx="${x}" cy="${y}" rx="${size + 8}" ry="${(size / 2.4).toFixed(1)}" fill="${c}" transform="rotate(${next(180)} ${x} ${y})"/>`; });
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${h(dish.name)}"><rect width="200" height="200" fill="${soft}"/><circle cx="100" cy="100" r="88" fill="#fff"/><circle cx="100" cy="100" r="76" fill="${deep}"/>${shapes.join('')}</svg>`;
}
export function galleryPage({ name, words, dishes, labels = { need: 'What you need', make: 'How to make it', free: 'Free to share under CC BY-SA 4.0, with my name.' }, lang = 'en' }) {
  const data = { app: 'peasful', format: 'gallery-1', name, words, licence: 'CC BY-SA 4.0', recipes: dishes.map(({ name: n, serves, min, items, steps, from, tags }) => ({ name: n, serves, min, items, steps, from, tags })) };
  return `<!doctype html>
<html lang="${h(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${h(name)}</title>
<style>:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#EEF5E8;color:#16351F;font:1.0625rem/1.5 Georgia,serif}header,main,footer{max-width:1100px;margin:auto;padding:24px 20px}h1{font-size:clamp(2.2rem,8vw,4.5rem);line-height:1;margin:.6em 0 .2em}main{display:grid;gap:28px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));align-items:start}article svg{width:100%;height:auto;display:block;border-radius:6px}h2{margin:.6em 0 .1em;overflow-wrap:anywhere}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;text-decoration:underline}li{margin:.3em 0;overflow-wrap:anywhere}</style></head><body>
<header><h1>${h(name)}</h1><p>${h(words)}</p></header><main>
${dishes.map((d) => `<article>${plateArt(d)}<h2>${h(d.name)}</h2>${d.min ? `<p>${d.min} min, ${d.serves} ×</p>` : ''}<details><summary>${h(labels.need)}</summary><ul>${d.items.map((x) => `<li>${h(x)}</li>`).join('')}</ul></details><details><summary>${h(labels.make)}</summary><ol>${d.steps.map((x) => `<li>${h(x)}</li>`).join('')}</ol></details></article>`).join('\n')}
</main><footer><p>${h(labels.free)}</p></footer>
<script type="application/json" id="peasful">${JSON.stringify(data).replace(/</g, '\\u003c')}</script></body></html>`;
}
