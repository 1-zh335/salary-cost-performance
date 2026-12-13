self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await self.caches.keys();
      await Promise.all(keys.map((k) => self.caches.delete(k)));
    } catch {}
    let clients = [];
    try {
      clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    } catch {}
    try {
      await self.registration.unregister();
    } catch {}
    await Promise.all(clients.map((client) => {
      try {
        const u = new URL(client.url);
        if (!u.searchParams.has('_sw')) {
          u.searchParams.set('_sw', String(Date.now()));
          return client.navigate(u.toString());
        }
      } catch {}
      return Promise.resolve();
    }));
  })());
});
