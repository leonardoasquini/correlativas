import { careerStats, creditsOf, doubleImpact, findItem, sharedBetween, status } from "../logic.js";
import { checkbox, esc, LABEL, statsCard } from "./ui.js";

export function simView(ctx, onlyShared) {
  // `ctx` ya viene restringido a las carreras elegidas (ver subset en data.js).
  const { subjects, careers, where, byId, store } = ctx;
  let html = `<div class="cards">${careers.map((c) => statsCard(c, careerStats(c, subjects, store))).join("")}</div>`;

  html += `<h3>Materias en común entre carreras</h3><div class="sc"><table style="min-width:520px"><tr><th></th>${careers.map((c) => `<th scope="col">${esc(c.short)}</th>`).join("")}</tr>`;
  for (const a of careers) {
    html += `<tr><th scope="row">${esc(a.name)}</th>`;
    for (const b of careers) {
      const shared = sharedBetween(a, b, where);
      const credits = shared.reduce((sum, id) => sum + creditsOf(subjects, findItem(a, id)), 0);
      html += `<td class="cell">${shared.length} mat · ${credits} cr</td>`;
    }
    html += "</tr>";
  }
  html += `</table></div><p class="note">La diagonal es el total de cada carrera.</p>`;

  html += `<h3 id="s2" class="qs">Disponibles hoy que suman en 2 o más carreras</h3>`;
  const impact = doubleImpact(careers, where, store);
  html += impact.length
    ? impact
        .map(
          (x) =>
            `<span class="chip">${esc(subjects[x.id].name)} · ${x.careers.map((id) => esc(byId[id].short)).join(", ")}</span>`,
        )
        .join("")
    : `<p class="note">Ninguna por ahora (marcá lo que ya aprobaste).</p>`;

  const ids = Object.keys(where)
    .filter((id) => !onlyShared || where[id].length > 1)
    .sort(
      (a, b) =>
        where[b].length - where[a].length || subjects[a].name.localeCompare(subjects[b].name),
    );

  html += `<h3 id="s3" class="qs">Matriz de materias</h3><p class="note"><label><input type="checkbox" id="sh" ${onlyShared ? "checked" : ""}> Solo materias compartidas por 2 o más carreras</label><br>Cada celda indica el cuatrimestre (C) del plan y su estado en esa carrera: verde aprobada, ámbar disponible, gris bloqueada.</p><div class="sc"><table><tr><th></th><th scope="col">Materia</th>${careers.map((c) => `<th scope="col">${esc(c.short)}</th>`).join("")}</tr>`;
  for (const id of ids) {
    html += `<tr><td>${checkbox(id, store.has(id), subjects[id].name)}</td><td>${esc(subjects[id].name)}</td>`;
    for (const c of careers) {
      if (!where[id].includes(c.id)) {
        html += `<td class="cell bl"><span aria-hidden="true">·</span><span class="sr">No está en esta carrera</span></td>`;
        continue;
      }
      const n = c.terms.findIndex((term) => term.some((i) => i.id === id)) + 1;
      const s = status(findItem(c, id), store);
      html += `<td class="cell ${s}">C${n}<span class="sr"> ${LABEL[s]}</span></td>`;
    }
    html += "</tr>";
  }
  return `${html}</table></div>`;
}

export function simPicker(ctx, selected) {
  const chips = ctx.careers
    .map((c) => {
      const on = selected.has(c.id);
      return `<button data-cmp="${c.id}" aria-pressed="${on}"${on ? ' class="on"' : ""}>${esc(c.short)}</button>`;
    })
    .join("");
  return `<div class="pick" role="group" aria-label="Carreras a comparar"><span class="note">Carreras a comparar:</span>${chips}<button data-cmpall="1">Todas</button><button data-cmpall="0">Ninguna</button></div>`;
}
