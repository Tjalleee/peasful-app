// Photos from friends, kept on this phone. The server lets go of them after 30 days, so everyone looks after their own copy.
// They stay locked here too: the key is with the rest of your data. If the browser has no room, the app simply works without.
const MOST = 600;
let opened = null;
const open = () => opened ??= new Promise((ok, bad) => {
  if (!('indexedDB' in globalThis)) { bad(new Error('none')); return; }
  const r = indexedDB.open('peasful.photos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('at', 'at');
  r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error);
});
const work = async (how, fn) => { const t = (await open()).transaction('photos', how), out = fn(t.objectStore('photos')); return new Promise((ok, bad) => { t.oncomplete = () => ok(out?.result); t.onerror = t.onabort = () => bad(t.error); }); };

export const photoKept = (id) => work('readonly', (s) => s.get(id)).then((x) => x?.data ?? '', () => '');
export async function keepPhoto(id, data, at = Date.now()) {
  try {
    await work('readwrite', (s) => s.put({ id, data, at }));
    // The oldest go first when there are too many.
    const many = await work('readonly', (s) => s.count());
    if (many > MOST) await work('readwrite', (s) => { let left = many - MOST; s.index('at').openCursor().onsuccess = (e) => { const c = e.target.result; if (c && left-- > 0) { c.delete(); c.continue(); } }; });
  } catch { /* no room: the server still has it for a while */ }
}
export const forgetPhotos = () => work('readwrite', (s) => s.clear()).catch(() => {});
