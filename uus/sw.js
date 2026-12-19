/* Paigaldamiseks vajalik. Midagi ei salvestata vahemällu: iga fail küsitakse serverist üle, nii et alati tuleb uusim versioon. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(new Request(e.request, { cache: 'no-cache' })).catch(() => fetch(e.request)));
});
