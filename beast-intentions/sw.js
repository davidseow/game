// Play offline: use the network when there is one, and keep a copy of every file for when there is not.
const CACHE = 'beast-intentions-v1';
const FILES = ['./', 'index.html', 'style.css', 'game.js', 'pixel.js', 'art-monsters.js', 'art-world.js', 'monsters.js', 'map.js', 'bounty.js', 'daily.js', 'charms.js', 'pals.js', 'grades.js', 'visitors.js', 'traits.js', 'rival.js', 'fishing.js', 'meals.js', 'backup.js', 'feats.js', 'sound.js', 'music.js', 'analytics.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
// All games share one origin, so only tidy up this game's own old caches.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('beast-intentions-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // no-cache: check with the server each time, so an update never mixes old and new files
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
