/* Limpieza Basalto — service worker v0.6.0
 * Guarda la app en el celular para que abra sin internet.
 * Las llamadas al servidor (script.google.com) nunca se guardan: siempre van a la red.
 */
const CACHE = "limpieza-basalto-v0.6.0";
const ARCHIVOS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  // Primero la copia guardada (abre sin internet); en segundo plano se actualiza si hay red.
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardada = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return guardada || (await red) || c.match("./index.html");
  }));
});
