const CACHE_NAME = 'kids-ar-v24';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.png',
  './assets/img/app-icon-192.png',
  './assets/img/app-icon-512.png',
  './assets/img/bg-demo.jpg',
  './assets/img/mascot-happy.png',
  './assets/img/mascot-idle.png',
  './assets/img/mascot-thinking.png',
  './assets/img/boss-monster.png',
  './assets/img/treasure-closed.png',
  './assets/img/treasure-open.png',
  './assets/img/card-apple.png',
  './assets/img/card-cat.png',
  './assets/img/card-sun.png',
  './assets/img/card-car.png',
  './assets/img/card-house.png',
  './assets/img/card-star.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy).catch(() => {}));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
