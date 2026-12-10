/* The MateMagik app moved to /rendah/. This retires the old service worker that
   controlled the whole site, so the new home page and the apps load fresh. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => /^matemagik-v/.test(k)).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach((c) => { try { c.navigate(c.url); } catch (x) { /* */ } });
  })());
});
