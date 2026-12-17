// Carga de los planes desde /data y armado de índices.

/** Agrega `items` a cada carrera y los índices `where` (materia → carreras) y `byId`. Pura. */
export function prepare({ subjects, careers, notes = [] }) {
  const where = {};
  for (const career of careers) {
    career.items = career.terms.flat();
    for (const item of career.items) (where[item.id] ??= []).push(career.id);
  }
  const byId = Object.fromEntries(careers.map((c) => [c.id, c]));
  return { subjects, careers, where, byId, notes };
}

async function getJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`No se pudo cargar ${path} (${response.status}).`);
  return response.json();
}

export async function loadData() {
  const [subjects, slugs, notes] = await Promise.all([
    getJSON("data/subjects.json"),
    getJSON("data/careers.json"),
    getJSON("data/notes.json"),
  ]);
  const careers = await Promise.all(slugs.map((slug) => getJSON(`data/careers/${slug}.json`)));
  return prepare({ subjects, careers, notes });
}

/** Vista restringida a las carreras elegidas (para comparar sólo algunas). */
export function subset(ctx, ids) {
  const set = new Set(ids);
  const careers = ctx.careers.filter((c) => set.has(c.id));
  const where = {};
  for (const [id, list] of Object.entries(ctx.where)) {
    const kept = list.filter((cid) => set.has(cid));
    if (kept.length) where[id] = kept;
  }
  return { ...ctx, careers, where };
}
