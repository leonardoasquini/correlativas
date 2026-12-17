// Lógica pura (sin DOM): estados de materias, estadísticas y cruces entre carreras.

export const STATUS = Object.freeze({ DONE: "ok", AVAILABLE: "av", BLOCKED: "bl" });

export const findItem = (career, id) => career.items.find((item) => item.id === id);
export const creditsOf = (subjects, item) => item.credits ?? subjects[item.id].credits;
export const termLabel = (index) => `Cuatrimestre ${index + 1} · Año ${(index >> 1) + 1}`;

/** `approved` es cualquier objeto con `has(id)` (un Set o el store de progreso). */
export const isDone = (item, approved) =>
  approved.has(item.id) || (item.alternatives ?? []).some((id) => approved.has(id));

export function status(item, approved) {
  if (isDone(item, approved)) return STATUS.DONE;
  return item.requires.every((id) => approved.has(id)) ? STATUS.AVAILABLE : STATUS.BLOCKED;
}

export function careerStats(career, subjects, approved) {
  const stats = { done: 0, total: career.items.length, doneCr: 0, totalCr: 0, available: 0 };
  for (const item of career.items) {
    const credits = creditsOf(subjects, item);
    stats.totalCr += credits;
    const s = status(item, approved);
    if (s === STATUS.DONE) {
      stats.done += 1;
      stats.doneCr += credits;
    } else if (s === STATUS.AVAILABLE) {
      stats.available += 1;
    }
  }
  return stats;
}

/** Ids de materias presentes en ambas carreras. */
export function sharedBetween(a, b, where) {
  return Object.keys(where).filter((id) => where[id].includes(a.id) && where[id].includes(b.id));
}

/** Materias no aprobadas que hoy están disponibles en 2 o más carreras. */
export function doubleImpact(careers, where, approved) {
  const byId = Object.fromEntries(careers.map((c) => [c.id, c]));
  return Object.keys(where)
    .filter((id) => !approved.has(id))
    .map((id) => ({
      id,
      careers: where[id].filter(
        (cid) => byId[cid] && status(findItem(byId[cid], id), approved) === STATUS.AVAILABLE,
      ),
    }))
    .filter((entry) => entry.careers.length > 1)
    .sort((a, b) => b.careers.length - a.careers.length);
}

/** Correlativas directas de una materia y materias que habilita, dentro de una carrera. */
export function relations(career, id) {
  const item = findItem(career, id);
  return {
    requires: new Set(item ? item.requires : []),
    unlocks: new Set(career.items.filter((i) => i.requires.includes(id)).map((i) => i.id)),
  };
}
