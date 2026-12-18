// Offline support for the web version. Bump VERSION whenever you ship changes, and keep its pbadventures- beginning:
// other games share this web address, so this one only ever clears its own old copies.
// The full-size photographs are cached the first time each puzzle is played.
// The family pictures look after themselves: collections.js keeps them, still scrambled, in pbadventures-family.
const VERSION = 'pbadventures-20261218070810';
const ASSETS = [
  './', 'index.html', 'credits.js', 'art.js', 'stops.js', 'mapdata.js', 'map.js', 'family.js', 'collections.js',
  'postcards.js', 'engine.js', 'core.js', 'ui.js', 'manifest.webmanifest', 'fonts/fonts.css',
  'fonts/fredoka-500.woff2', 'fonts/fredoka-600.woff2', 'fonts/nunito-400.woff2', 'fonts/nunito-600.woff2',
  'fonts/nunito-700.woff2', 'fonts/nunito-800.woff2', 'icons/icon.svg', 'icons/icon-180.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'photos/world/thumbs/albufeira.jpg',
  'photos/world/thumbs/ari.jpg', 'photos/world/thumbs/bangkok.jpg', 'photos/world/thumbs/batur-2.jpg',
  'photos/world/thumbs/cornwall.jpg', 'photos/world/thumbs/dhoni.jpg', 'photos/world/thumbs/etna.jpg',
  'photos/world/thumbs/florence.jpg', 'photos/world/thumbs/fuerteventura.jpg',
  'photos/world/thumbs/gran-canaria.jpg', 'photos/world/thumbs/hurghada.jpg', 'photos/world/thumbs/iceland.jpg',
  'photos/world/thumbs/jimbaran.jpg', 'photos/world/thumbs/kcynia.jpg', 'photos/world/thumbs/kings.jpg',
  'photos/world/thumbs/komodo.jpg', 'photos/world/thumbs/labuan-bajo.jpg', 'photos/world/thumbs/lombok.jpg',
  'photos/world/thumbs/maldives.jpg', 'photos/world/thumbs/melasti.jpg', 'photos/world/thumbs/milan.jpg',
  'photos/world/thumbs/milton-keynes.jpg', 'photos/world/thumbs/nusa-dua.jpg', 'photos/world/thumbs/paris.jpg',
  'photos/world/thumbs/penida.jpg', 'photos/world/thumbs/phi-phi.jpg', 'photos/world/thumbs/phuket.jpg',
  'photos/world/thumbs/pisa.jpg', 'photos/world/thumbs/samui.jpg', 'photos/world/thumbs/san-teodoro.jpg',
  'photos/world/thumbs/san-vito.jpg', 'photos/world/thumbs/sharks.jpg', 'photos/world/thumbs/snowdon.jpg',
  'photos/world/thumbs/tao.jpg', 'photos/world/thumbs/taormina.jpg', 'photos/world/thumbs/ubud.jpg',
  'photos/world/thumbs/yao-yai.jpg', 'photos/world/thumbs/zakopane.jpg',
];

// 'reload' skips the browser's own cache, so a new version never stores yesterday's files
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('pbadventures-') && k !== VERSION && k !== 'pbadventures-family').map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The game's code (page, scripts, styles) comes fresh from the network whenever there is one,
// so updates show up on the next load; the saved copy is only used offline.
// Pictures and fonts never change, so they come from the saved copy first.
const CODE = /(\/|\.html|\.js|\.css|\.webmanifest)$/;
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/photos/family/')) return;
  const code = req.mode === 'navigate' || CODE.test(url.pathname);
  event.respondWith(caches.open(VERSION).then(cache => {
    const fresh = fetch(code ? new Request(url.href, { cache: 'no-cache' }) : req)
      .then(res => { if (res.ok) cache.put(req, res.clone()); return res; });
    if (code) return fresh.catch(() => cache.match(req, { ignoreSearch: true }).then(hit => hit || cache.match('index.html')));
    return cache.match(req, { ignoreSearch: true }).then(hit => hit || fresh);
  }));
});
