// Lets the game open without internet after the first visit.
const APP = 'zaatar-app-2', SOUNDS = 'zaatar-sounds-2';
const CORE = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/audio.js', 'js/ui.js', 'js/camel.js', 'js/strokes.js', 'js/letters.js', 'js/games.js', 'js/words.js', 'js/players.js', 'js/main.js', 'fonts/NotoNaskhArabic-Bold.ttf', 'fonts/NotoKufiArabic-Bold.ttf', 'manifest.webmanifest', 'img/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('zaatar-') && k !== APP && k !== SOUNDS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const still = /\/(audio|fonts)\//.test(u.pathname), name = u.pathname.includes('/audio/') ? SOUNDS : APP;
  const net = () => fetch(e.request).then(r => { if (r.status === 200) { const copy = r.clone(); caches.open(name).then(c => c.put(e.request, copy)); } return r; });
  // sounds and fonts: saved copy first. Everything else: newest first, saved copy when offline.
  e.respondWith(still ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
