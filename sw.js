/* MedAxis PWA service worker — cache-first, offline ready */
const CACHE = "medaxis-v7-qinghe";
const ASSETS = [
  "./",
  "./index.html",
  "./medaxis.html",
  "./qinghe-theme.css",
  "./qinghe-symptoms.css",
  "./qinghe-chat-device.css",
  "./qinghe-navigation.css",
  "./qinghe-analysis.css",
  "./qinghe-records.js",
  "./qinghe-analysis.js",
  "./qinghe-symptoms.js",
  "./qinghe-chat-device.js",
  "./qinghe-navigation.js",
  "./qinghe-avatar.svg",
  "./qinghe-mascot.svg",
  "./qinghe-neck-device.svg",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./favicon-64.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache-first: instant load, works offline. Falls back to network, then to the
   app shell for navigations so deep links open the app when offline. */
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      if (hit) return hit;
      return fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          return res;
        })
        .catch(() => {
          if (e.request.mode === "navigate") return caches.match("./index.html");
          return new Response("", { status: 504, statusText: "Offline" });
        });
    })
  );
});
