// Study Tracker service worker.
// - App shell and pages: network first, falling back to the last copy (then /offline).
// - Data for Today, Calendar and the timer: network first, cached for offline use.
// - Next.js build assets: cache first (their names change with every build).
// - Opened PDF pages and images: cache first, keeping the most recent ones.
// Writes are never cached here; the app queues them in IndexedDB instead.

const VERSION = "v2";
const SHELL = `shell-${VERSION}`;
const PAGES = `pages-${VERSION}`;
const DATA = `data-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const FILES = `files-${VERSION}`;
const MAX_FILE_ENTRIES = 300;
const MAX_PAGE_ENTRIES = 60;

const PRECACHE = ["/offline", "/manifest.webmanifest", "/icon.svg", "/icons/icon-192.png", "/icons/icon-512.png"];
const OFFLINE_PAGES = ["/", "/timer", "/calendar"];
const DATA_PATHS = [/^\/api\/timer$/, /^\/api\/calendar$/, /^\/api\/stats\/today$/, /^\/api\/settings$/, /^\/api\/plans$/, /^\/api\/tests$/];
const FILE_PATHS = [/^\/api\/files\/[^/]+\/content$/, /^\/api\/files\/[^/]+\/pages\/\d+$/];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      // Warm the cache with the pages that should work offline.
      .then(() => caches.open(PAGES))
      .then((c) => Promise.all(OFFLINE_PAGES.map((p) => fetch(p, { credentials: "include" }).then((r) => r.ok && !r.redirected && c.put(p, r)).catch(() => {})))),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function networkFirst(request, cacheName, key = request, fallback) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache.put(key, response.clone());
    return response;
  } catch {
    const cached = await cache.match(key);
    if (cached) return cached;
    if (fallback) return (await caches.match(fallback)) ?? Response.error();
    return new Response(JSON.stringify({ error: "You are offline" }), { status: 503, headers: { "Content-Type": "application/json" } });
  }
}

async function cacheFirst(request, cacheName, max) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) {
    // Re-insert so it counts as recently used.
    await cache.delete(request);
    await cache.put(request, cached.clone());
    return cached;
  }
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    if (max) await trim(cacheName, max);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (path.startsWith("/api/mcp") || path.startsWith("/api/auth") || path.startsWith("/oauth") || path === "/sw.js") return;

  if (path.startsWith("/_next/static/") || path.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request, ASSETS));
    return;
  }
  if (FILE_PATHS.some((r) => r.test(path))) {
    event.respondWith(cacheFirst(request, FILES, MAX_FILE_ENTRIES));
    return;
  }
  if (DATA_PATHS.some((r) => r.test(path))) {
    event.respondWith(networkFirst(request, DATA));
    return;
  }
  if (request.mode === "navigate") {
    // Pages are cached by path, so an offline reload of a visited page works.
    event.respondWith(
      networkFirst(request, PAGES, path, "/offline").then((r) => {
        void trim(PAGES, MAX_PAGE_ENTRIES);
        return r;
      }),
    );
  }
});

// Clicking a timer notification focuses the app.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const client = list.find((c) => "focus" in c);
      return client ? client.focus() : self.clients.openWindow("/timer");
    }),
  );
});
