/* Offline worker for «قبل الكلمة»: installs every file of one release (assets/release.js), serves them cache-first,
 * and drops older releases once the new one is complete. Built by scripts/build-pwa.cjs. */
importScripts('assets/release.js');
const R = self.APP_RELEASE, CACHE = 'bw-' + R.version;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(R.files.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bw-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (url.pathname.endsWith('/') ? c.match('index.html') : null) || fetch(e.request)));
});
