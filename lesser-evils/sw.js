// Play offline: use the network when there is one, and keep a copy of every file for when there is not.
const CACHE = 'lesser-evils-v1';
const FILES = ['./', 'index.html', 'style.css', 'game.js', 'analytics.js', 'data.js', 'stats.js', 'level.js', 'world.js', 'foes.js', 'models.js', 'scenery.js', 'view.js', 'sound.js', 'icons.js', 'pixel.ttf', 'lib/three.module.min.js', 'lib/three.core.min.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
// All games share one origin, so only tidy up this game's own old caches.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lesser-evils-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // no-cache: check with the server each time, so an update never mixes old and new files
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
