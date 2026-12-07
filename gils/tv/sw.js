// Guarda la pantalla de promociones en la tele para que siga funcionando aunque se vaya el internet.
const VERSION = "gils-tv-v1";
const BASICO = ["./", "index.html", "promos.json", "qrcode.js", "img/madera.jpg", "../img/logo.png", "../fonts/Rye-Regular.ttf", "../fonts/Oswald.ttf"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASICO)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("gils-tv-") && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  const url = new URL(req.url);
  // La página y la lista de promociones: primero internet (para ver cambios), si no hay, lo guardado
  if (req.mode === "navigate" || url.pathname.endsWith("promos.json")) {
    e.respondWith(fetch(req).then((r) => { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(url.pathname.endsWith("promos.json") ? "promos.json" : req, copia)); return r; })
      .catch(() => caches.match(url.pathname.endsWith("promos.json") ? "promos.json" : req, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
    return;
  }
  // Fotos y videos: lo guardado primero (no gasta internet), y se guarda la primera vez que se usa
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(url.href.split("#")[0], { headers: {} }).then((r) => {
    if (r.ok && r.status === 200) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(req.url.split("?")[0], copia)); }
    return r;
  })));
});
