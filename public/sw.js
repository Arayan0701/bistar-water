
const CACHE_NAME = "bistar-water-v2";

const ESSENTIAL_ASSETS = [
  "/",
  "/images/products/Bistar-game.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      try {
        await cache.addAll(ESSENTIAL_ASSETS);
      } catch (error) {
        console.warn("Some offline assets could not be cached:", error);
      }
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter((key) => key.startsWith("bistar-water-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Navigation: Network first, cached homepage only as offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok && url.pathname === "/") {
            const cache = await caches.open(CACHE_NAME);
            await cache.put("/", response.clone());
          }

          return response;
        } catch {
          const cached = await caches.match("/");

          if (cached) return cached;

          return new Response(
            "You are offline. Please reconnect to continue.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain",
              },
            }
          );
        }
      })()
    );

    return;
  }

  // Never cache API requests or Next.js development resources
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/")
  ) {
    return;
  }

  // Network first for images and public assets
  if (
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/fonts/")
  ) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          const cached = await caches.match(request);

          if (cached) return cached;

          return new Response("", { status: 503 });
        }
      })()
    );
  }
});
