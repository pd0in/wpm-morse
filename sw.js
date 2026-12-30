// WPM Morse Decoder works offline: online always the newest version (a copy is kept), offline the copy.
const CACHE = 'cwoor-v23';
const SHELL = ['./', 'index.html', 'css/app.css', 'css/thema.css', 'js/thema.js', 'js/opmaak.js', 'js/cw-woorden.js', 'js/cw-signal-led.js', 'js/app.js', 'js/taal.js', 'js/aanmelden.js', 'js/teller.js', 'privacy.html', 'js/cw-decoder.js', 'js/cw-decoder-tables.js', 'js/cw-viterbi.js', 'js/cw-context.js', 'js/cw-front.js',
  'js/cw-signal.js', 'js/cw-engine-choice.js', 'js/cw-worklet.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
// The neural decoder (17 MB) has its own cache, filled at the first Luister and then used without asking the network, so
// an app update does not download it again. New files in deepcw/: change this name.
const ENGINE = 'cwoor-engine-nieuw-27dec2026-b';
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== ENGINE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.includes('/deepcw/')) {
    e.respondWith(caches.open(ENGINE).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (r.ok) e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); // no room on the phone: just not kept
      return r;
    }))));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
