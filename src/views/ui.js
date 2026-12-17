import { termLabel } from "../logic.js";

export { termLabel };

export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

export const LABEL = { ok: "Aprobada", av: "Disponible", bl: "Bloqueada" };
export const GLYPH = { ok: "✓", av: "●", bl: "○" };

export const checkbox = (id, checked, name) =>
  `<input type="checkbox" data-id="${esc(id)}" ${checked ? "checked" : ""} aria-label="${esc(name)}: aprobada">`;

export function statsCard(career, stats) {
  const pct = Math.round((100 * stats.doneCr) / stats.totalCr);
  const estimated = career.termsEstimated ? " · cuatrimestres estimados" : "";
  return `<div class="card"><b>${esc(career.name)}</b><div class="bar" role="progressbar" aria-label="Avance en créditos" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><div class="note">${stats.done}/${stats.total} materias · ${stats.doneCr}/${stats.totalCr} créditos · ${stats.available} disponibles${estimated}</div></div>`;
}

export function careerInfo(career) {
  const parts = [`${career.kind} · ${career.duration}`];
  if (career.intermediate) parts.push(`Título intermedio: ${career.intermediate}`);
  if (career.termsEstimated) parts.push("Cuatrimestres estimados (el plan los agrupa por año)");
  const source = career.normativa ? `${career.normativa}. ` : "";
  return `<p class="note">${parts.map(esc).join(" · ")}. ${esc(source)}<a href="${esc(career.source)}">Página oficial</a></p>`;
}
