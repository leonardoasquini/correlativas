// Progreso del usuario: materias aprobadas, guardadas solo en este navegador.

const KEY = "unahur-correlativas:v1";
const APP = "unahur-correlativas";

function safeStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createStore(knownIds, storage = safeStorage()) {
  let approved = new Set();
  const listeners = new Set();

  try {
    const saved = JSON.parse(storage?.getItem(KEY) ?? "[]");
    approved = new Set(saved.filter((id) => knownIds.has(id)));
  } catch {
    // Sin almacenamiento o datos corruptos: se empieza en blanco.
  }

  const persist = () => {
    try {
      storage?.setItem(KEY, JSON.stringify([...approved]));
    } catch {
      // Almacenamiento lleno o bloqueado: la sesión sigue funcionando en memoria.
    }
    listeners.forEach((listener) => listener());
  };

  return {
    has: (id) => approved.has(id),
    list: () => [...approved],
    toggle(id) {
      if (approved.has(id)) approved.delete(id);
      else approved.add(id);
      persist();
    },
    clear() {
      approved.clear();
      persist();
    },
    exportJSON: () =>
      JSON.stringify({ app: APP, version: 1, approved: [...approved].sort() }, null, 2),
    importJSON(text) {
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("El archivo no es un JSON válido.");
      }
      if (data?.app !== APP || !Array.isArray(data.approved)) {
        throw new Error("El archivo no es un progreso exportado por esta app.");
      }
      const valid = data.approved.filter((id) => knownIds.has(id));
      approved = new Set(valid);
      persist();
      return { loaded: valid.length, ignored: data.approved.length - valid.length };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
