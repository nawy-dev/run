/* Service worker للعبة: precache لكل ملفات البناء (قائمة وإصدار بيحقنهم build.mjs)، وبعدها اللعبة تشتغل بدون إنترنت. */
const VERSION = "__BUILD_VERSION__";
const CACHE = "nawy-run-" + VERSION;
const PRECACHE = /** @type {string[]} */ (__PRECACHE__);

self.addEventListener("install", event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("nawy-run-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === "navigate" ? caches.match("./index.html") : Response.error()));
    })
  );
});
