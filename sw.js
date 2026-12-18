// Service worker: la app funciona sin conexión y se actualiza sola.
// Estrategia: se responde desde la caché y se refresca en segundo plano (los cambios de los
// planes aparecen en la siguiente apertura). Si cambia la estructura de archivos, subí VERSION.
const VERSION = "v3";
const CACHE = `iti-unahur-correlativas-${VERSION}`;
const SHELL = [
  "./",
  "index.html",
  "carreras.html",
  "app.html",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "src/cover.js",
  "src/data.js",
  "src/home.js",
  "src/logic.js",
  "src/main.js",
  "src/state.js",
  "src/styles.css",
  "src/views/list.js",
  "src/views/map.js",
  "src/views/sim.js",
  "src/views/ui.js",
  "data/careers.json",
  "data/notes.json",
  "data/subjects.json",
  "data/careers/ciberseguridad.json",
  "data/careers/ia.json",
  "data/careers/informatica.json",
  "data/careers/ing-energia-electrica.json",
  "data/careers/ing-metalurgica.json",
  "data/careers/lic-diseno-industrial.json",
  "data/careers/lic-gestion-mantenimiento.json",
  "data/careers/tec-electromovilidad.json",
  "data/careers/tec-mantenimiento-hospitalario.json",
  "data/careers/videojuegos.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
