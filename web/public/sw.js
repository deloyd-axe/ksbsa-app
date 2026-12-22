/* KSBSA app service worker — keeps media, fonts and bundles on the device.
   Navigations stay fresh (network first); hashed assets are cache-first and
   images/fonts revalidate in the background. API and Supabase calls are never
   intercepted, so live data is always current. */

const VERSION = 'ksbsa-shell-v1';
const STATIC_CACHE = `${VERSION}-static`;
const PAGE_CACHE = `${VERSION}-pages`;
const SCOPE = new URL(self.registration.scope).pathname;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            void caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(PAGE_CACHE);
          return (await cache.match(request)) || (await cache.match(`${SCOPE}index.html`)) || Response.error();
        }),
    );
    return;
  }

  const isStatic = /\/(assets|images|fonts|device)\//.test(url.pathname);
  if (!isStatic) return;

  const immutable = url.pathname.includes('/assets/');
  event.respondWith(
    caches.open(STATIC_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached && immutable) return cached;

      const refresh = fetch(request)
        .then((response) => {
          if (response && response.ok) void cache.put(request, response.clone());
          return response;
        })
        .catch(() => null);

      return cached || (await refresh) || Response.error();
    }),
  );
});
