/* Service worker: app shell offline cache */
const CACHE = 'mmr-v93';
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
  if (u.pathname.endsWith('.apk') || u.pathname.endsWith('version.json')) return; // always live
  if (e.request.cache === 'no-store' || u.searchParams.has('v')) return; // version checks always go to the network
  // app files: instant from the saved copy, refreshed in the background (fast pages). A new site version is noticed by
  // the page's version check (config.js?v=…, never cached), which clears the saved copy and reloads once.
  if (e.request.mode !== 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => {
      const net = fetch(new Request(e.request, { cache: 'no-cache' })).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })));
    return;
  }
  // the page itself: network first (it is small), the saved copy if the network is slow (> 2.5 s) or offline
  e.respondWith(caches.open(CACHE).then((c) => {
    const net = fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; });
    const slow = new Promise((ok) => setTimeout(ok, 2500)).then(() => c.match(e.request, { ignoreSearch: true })).then((r) => r || net);
    return Promise.race([net.catch(() => c.match(e.request, { ignoreSearch: true }).then((r) => r || c.match('./index.html'))), slow]);
  }));
});
