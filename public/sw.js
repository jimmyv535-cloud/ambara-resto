self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Handler dasar untuk memenuhi syarat PWA installable
  event.respondWith(fetch(event.request));
});