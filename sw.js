const CACHE_NAME = 'salon-citas-offline-v2';

self.addEventListener('install', (event) => {
  const indexUrl = new URL('index.html', self.registration.scope).href;
  const scopeUrl = self.registration.scope;
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll([scopeUrl, indexUrl]))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const indexUrl = new URL('index.html', self.registration.scope).href;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((res) => {
          if (res) return res;
          if (event.request.mode === 'navigate') {
            return caches.match(indexUrl);
          }
          return caches.match(self.registration.scope);
        })
      )
  );
});
