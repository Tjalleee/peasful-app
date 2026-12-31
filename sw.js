// Keeps the app working offline. Change VERSION with every release.
const VERSION = 'peasful-0.39.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['app', 'store', 'pod', 'backup', 'places', 'letter', 'content', 'planner', 'cookbook', 'scale', 'config', 'season', 'table', 'support', 'challenge', 'library', 'learn', 'rewards', 'invite', 'guide', 'links', 'install', 'merge', 'net', 'community', 'words', 'languages', 'text-app', 'text-people', 'text-new', 'text-kitchen', 'text-es', 'text-fr', 'ideas', 'ideas-more', 'food', 'food-data', 'more-data', 'shelf-data', 'facts', 'facts-data', 'links-data', 'meals-data', 'helper', 'kitchen', 'kitchen-data', 'kitchen-view', 'gallery', 'picture', 'friends', 'fun', 'circle', 'goals', 'signed', 'keep', 'wiki', 'cook-data', 'world-cook', 'checks-data', 'plus', 'plus-data', 'social', 'social-data', 'who', 'fit', 'plans', 'plans-data', 'wild', 'wild-data', 'health', 'loved', 'loved-data', 'sources', 'learned'].map((f) => `js/${f}.js`),
  ...['bricolage-grotesque-latin-600', 'bricolage-grotesque-latin-700', 'figtree-latin-400', 'figtree-latin-600'].map((f) => `fonts/${f}-normal.woff2`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('peasful-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit ?? fetch(e.request)));
});
// The message is empty on purpose, so nobody in between can read what it is about.
self.addEventListener('push', (e) => e.waitUntil(self.registration.showNotification('Peasful', { body: { nl: 'Er is iets nieuws op tafel.', de: 'Es gibt etwas Neues auf dem Tisch.', es: 'Hay algo nuevo en la mesa.', fr: 'Il y a du nouveau sur la table.' }[(self.navigator.language ?? '').slice(0, 2)] ?? 'There is something new on the table.', icon: 'icons/icon-192.png', tag: 'peasful', silent: true })));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((all) => (all[0] ? all[0].focus().then((c) => c.navigate('./#news')) : self.clients.openWindow('./#news')))); });
