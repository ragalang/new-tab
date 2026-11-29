
const CACHE_NAME = "newtab-botbot";

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.add("./"))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
    if (event.request.mode !== "navigate") {
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match("./");

        const fresh = fetch(event.request, {
            cache: "no-cache"
        }).then(async response => {
            if (response.ok) {
                await cache.put("./", response.clone());
            }
            return response;
        }).catch(() => null);

        event.waitUntil(fresh);

        return cached || await fresh || Response.error();
    })());
});

