const CACHE_NAME = "lingua-cache-v3.4.0";
const ALLOWED_FONT_ORIGINS = new Set([
  "https://fonts.googleapis.com",
  "https://fonts.gstatic.com"
]);
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./config.js",
  "./manifest.webmanifest",
  "./data/themes.js",
  "./data/vocab-en.js",
  "./data/vocab-it.js",
  "./data/vocab-es.js",
  "./data/idioms.js",
  "./data/lessons.js",
  "./data/lessons-extra.js",
  "./data/scenarios.js",
  "./data/conjugation.js",
  "./js/main.js",
  "./js/data.js",
  "./js/router.js",
  "./js/core/dates.js",
  "./js/core/srs.js",
  "./js/core/match.js",
  "./js/core/csv.js",
  "./js/core/pronunciation.js",
  "./js/core/practice.js",
  "./js/core/difficulty.js",
  "./js/core/ai-report.js",
  "./js/core/merge.js",
  "./js/core/progress.js",
  "./js/services/storage.js",
  "./js/services/speech.js",
  "./js/services/ai.js",
  "./js/services/supabase.js",
  "./js/services/pwa.js",
  "./js/ui/dom.js",
  "./js/ui/theme.js",
  "./js/views/dashboard.js",
  "./js/views/path.js",
  "./js/views/cards.js",
  "./js/views/lessons.js",
  "./js/views/chat.js",
  "./js/views/practice.js",
  "./js/views/lexicon.js",
  "./js/views/stats.js",
  "./js/views/settings.js",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("lingua-cache-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Network-first with cache fallback: avoids serving mismatched HTML/JS after an update,
// while still working completely offline.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  // Never cache authenticated requests (Supabase Auth/REST, AI APIs, etc.)
  if (request.headers.has("authorization") || request.headers.has("apikey") || request.headers.has("x-goog-api-key")) {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (!ALLOWED_FONT_ORIGINS.has(url.origin)) return;
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        fetch(request)
          .then((response) => {
            if (response && response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => cache.match(request))
      )
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cached = await cache.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          return cache.match("./index.html");
        }
        return new Response("Contenu indisponible hors-ligne.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })
  );
});
