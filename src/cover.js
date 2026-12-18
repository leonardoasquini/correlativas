// La portada es estática; solo registra el service worker para que la app sea instalable.
if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
