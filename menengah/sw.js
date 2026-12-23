/* Service worker: works offline after the first visit (browser + installed web app) */
const CACHE = 'mmm-v1.0.49';
const SHELL = ["./", "./index.html", "./config.js", "./manifest.json", "./css/style.css", "./js/i18n.js", "./js/core.js", "../rendah/js/piksel.js", "../rendah/js/kancil.js", "../rendah/js/landscape.js", "./js/f1.js", "./js/f2.js", "./js/f3.js", "./js/f4.js", "./js/f5.js", "./js/spm.js", "./js/spm2.js", "./js/trials.js", "./js/realworld.js", "./js/cards.js", "./js/visual.js", "./js/labs.js", "./js/sound.js", "./js/games.js", "./js/sync.js", "./js/avatar.js", "./js/app.js", "./js/mduel.js", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))  /* bypass the 10-min HTTP cache so a new version never stores old files */).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mmm-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) {
    // Google Fonts: cache-first. Firebase etc: network only.
    if (u.hostname.includes('fonts.g')) e.respondWith(caches.open(CACHE).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((res) => { c.put(e.request, res.clone()); return res; }))));
    return;
  }
  if (u.pathname.endsWith('version.json') || u.pathname.endsWith('.apk')) return; // always live; never cache the 4 MB APK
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
