/* Grove service worker: keeps the app working offline.
   Same-origin GET only. Nothing is sent anywhere; Find online links are
   cross-origin navigations and are never touched by this worker. */
const CACHE = 'grove-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(['./', './index.html', './manifest.webmanifest', './icon.png']);
      // The first visit loads before this worker takes control, so runtime
      // caching misses it. Read the built page and precache every file it
      // names (hashed JS/CSS), plus the fonts those CSS files name.
      const html = await (await fetch('./index.html')).text();
      const refs = [...html.matchAll(/(?:src|href)="\.?\/?([^"]+\.(?:js|css))"/g)].map((m) => './' + m[1].replace(/^\.\//, ''));
      await cache.addAll(refs);
      for (const ref of refs.filter((r) => r.endsWith('.css'))) {
        const css = await (await fetch(ref)).text();
        const fonts = [...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => new URL(m[1].replace(/["']/g, ''), new URL(ref, self.location.href)).href);
        await Promise.all(fonts.map((f) => cache.add(f).catch(() => {})));
      }
    }),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never intercept Find online

  if (req.mode === 'navigate') {
    // Network first for the page, cached shell when offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreVary: true })),
    );
    return;
  }

  // Cache first for assets (they are content-hashed), fill the cache as we go.
  event.respondWith(
    // ignoreVary: module scripts send an Origin header that precache requests
    // don't, so a Vary: Origin response would never match without this.
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
