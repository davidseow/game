// Play offline: use the network when there is one, and keep a copy of every file for when there is not.
const CACHE = 'udder-chaos-v2';
const FILES = ['./', 'index.html', 'style.css', 'game.js', 'analytics.js', 'core.js', 'cow.js', 'lines.js', 'photo.js', 'sound.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'sounds/bassoon-Ab2.mp3', 'sounds/bassoon-Ab3.mp3', 'sounds/bassoon-C2.mp3', 'sounds/bassoon-C3.mp3', 'sounds/bassoon-C4.mp3', 'sounds/bassoon-E2.mp3', 'sounds/bassoon-E3.mp3', 'sounds/bassoon-E4.mp3', 'sounds/bell.mp3', 'sounds/groan1.mp3', 'sounds/groan2.mp3', 'sounds/guitar-Ab2.mp3', 'sounds/guitar-Ab3.mp3', 'sounds/guitar-Ab4.mp3', 'sounds/guitar-C3.mp3', 'sounds/guitar-C4.mp3', 'sounds/guitar-E2.mp3', 'sounds/guitar-E3.mp3', 'sounds/guitar-E4.mp3', 'sounds/marimba-Ab4.mp3', 'sounds/marimba-Ab5.mp3', 'sounds/marimba-C4.mp3', 'sounds/marimba-C5.mp3', 'sounds/marimba-E4.mp3', 'sounds/marimba-E5.mp3', 'sounds/moo1.mp3', 'sounds/moo2.mp3', 'sounds/moo3.mp3', 'sounds/tuba-Ab2.mp3', 'sounds/tuba-C2.mp3', 'sounds/tuba-C3.mp3', 'sounds/tuba-E2.mp3'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
// All games share one origin, so only tidy up this game's own old caches.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('udder-chaos-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // no-cache: check with the server each time, so an update never mixes old and new files
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
