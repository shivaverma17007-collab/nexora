/* NEXORA Rebuild v2 — versioned PWA cache */
const CACHE = "nexora-modular-shell-v1-20261201";
const CORE = [
  "./",
  "./index.html",
  "./pages/shell-top.html",
  "./pages/shell-bottom.html",
  "./pages/features/personal-growth.html",
  "./pages/features/flow-wellbeing.html",
  "./pages/features/community-insights.html",
  "./scripts/bootstrap.js",
  "./manifest.json",
  "./assets/nexora.css",
  "./assets/nexora-core.css",
  "./assets/nexora-inline-extracted.css",
  "./assets/nexora-core.js",
  "./assets/nexora-tracking.js",
  "./assets/nexora-discipline.js",
  "./assets/nexora-study.js",
  "./assets/nexora-wellness.js",
  "./assets/nexora-flow.js",
  "./assets/nexora-hydration.js",
  "./assets/nexora-community.js",
  "./assets/nexora-insights.js",
  "./assets/nexora-account.js",
  "./assets/nexora-nova.js",
  "./assets/nexora-init.js",
  "./assets/nexora-polish.css",
  "./assets/nexora-polish.js",
  "./assets/nexora-redesign.css",
  "./assets/nexora-redesign.js",
  "./assets/nexora-evergreen.css",
  "./assets/nexora-evergreen.js",
  "./assets/nexora-inline-extracted.js",
  "./assets/nexora-welcome-art.svg",
  "./assets/nexora-quiz-v2.js",
  "./assets/tracker-study.svg",
  "./assets/tracker-fitness.svg",
  "./assets/tracker-hydration.svg",
  "./assets/tracker-mindfulness.svg",
  "./assets/tracker-sleep.svg",
  "./assets/tracker-reading.svg",
  "./assets/tracker-personal.svg",
  "./nexora-premium-logo.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./nexora-home-scene.jpg",
  "./nexora-home-scene.png",
  "./nexora-discipline-scene.png",
  "./nexora-study-scene.png",
  "./nexora-mindful-scene.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .catch(error => console.warn("NEXORA core cache could not be fully populated:", error))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("nexora-") && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const isDocument = request.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/");
  if (isDocument) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
