// CerviGuard service worker — installable PWA + offline fallback.
// Strategy: NETWORK-FIRST. Always fetch the latest file when online (so code
// updates show immediately); fall back to the cache only when offline.
// Note: the MediaPipe AI models load from a CDN, so the FIRST run needs internet.
const CACHE = "cerviguard-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./validate.html",
  "./manifest.webmanifest",
  "./qrcode.min.js",
  "./logo.png",
  "./logo-dark.png",
  "./posture-guide.jpg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;          // let CDN / camera go to network
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));   // refresh cache
        return res;
      })
      .catch(() => caches.match(e.request))             // offline -> cached copy
  );
});
