const CACHE = "scriptura-v5";
const ARQUIVOS = ["./", "index.html", "style.css", "plano.js", "app.js", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("scriptura-") && n != CACHE).map(n => caches.delete(n))))));

self.addEventListener("fetch", e => {
    if (e.request.method != "GET" || !e.request.url.startsWith(self.location.origin)) return;
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)) } return r }).catch(() => caches.match(e.request)));
});