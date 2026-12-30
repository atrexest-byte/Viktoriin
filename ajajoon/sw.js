/* Internetiga tuleb alati uusim versioon serverist, ilma internetita avaneb viimati nähtud versioon (üksi saab siis ikka mängida). */
const HOID = 'ajajoon-failid-1';
const FAILID = ['./', 'app.css', 'mang.js', 'yhendus.js', 'kokku.js', 'teegid/qrcode.min.js', 'teegid/firebase-app-compat.js', 'teegid/firebase-database-compat.js',
  'fondid/figtree.woff2', 'fondid/figtree-ext.woff2', 'fondid/bowlby.woff2', 'fondid/bowlby-ext.woff2', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(HOID).then(c => c.addAll(FAILID.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ajajoon-failid-') && n !== HOID).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(HOID);
    try {
      const v = await fetch(new Request(e.request, { cache: 'no-cache' }));
      if (v.ok && v.type === 'basic') e.waitUntil(c.put(u.origin + u.pathname, v.clone()));
      return v;
    } catch (x) {
      return (await c.match(u.origin + u.pathname)) || (e.request.mode === 'navigate' && (await c.match('./'))) || Response.error();
    }
  })());
});
