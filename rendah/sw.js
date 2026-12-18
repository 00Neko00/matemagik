/* Service worker: app shell offline cache */
const CACHE = 'mmr-v91';
const SHELL = ['./', './index.html', './config.js', './js/i18n.js', './manifest.json', './css/style.css', './css/theme.css', './js/visuals.js', './js/engine.js', './js/curriculum.js', './js/stepvis.js', './js/tips.js', './js/kids.js', './js/sound.js', './js/stickers.js', './js/games.js', './js/games2.js', './js/sync.js', './js/avatar.js', './js/app.js', './js/piksel.js', './js/kancil.js', './js/landscape.js', './js/blackgate.js', './js/live.js', './js/duel.js', './js/rduel.js', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))  /* bypass the 10-min HTTP cache so a new version never stores old files */).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('matemagik-') || k.startsWith('mmr-')) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) {
    // fonts: cache-first; firebase etc: network only
    if (u.hostname.includes('fonts.g')) e.respondWith(caches.open(CACHE).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((res) => { c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // app files: instant from cache (a new version is fully pre-cached by the new service worker + refresh banner)
  if (e.request.mode !== 'navigate' && !u.pathname.endsWith('version.json')) {
    e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // page + version.json: network-first, fallback to cache offline
  e.respondWith(fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' })).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))));
});
