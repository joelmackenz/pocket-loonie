// Service worker: keeps a copy of the app's own files so it opens offline. No user data goes here.
// vite.config.js puts BUILD and FILES above this line at build time.
const CACHE = `pocket-loonie-${BUILD}`;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith('pocket-loonie-') && key !== CACHE).map((key) => caches.delete(key)))
    )
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((saved) => saved ?? fetch(event.request))
  );
});
