import { loadData } from "./data.js";
import { createStore } from "./state.js";
import { careerStats } from "./logic.js";
import { esc } from "./views/ui.js";

const $ = (selector) => document.querySelector(selector);
const AREAS = ["Informática y computación", "Ingeniería y energía", "Mantenimiento y diseño"];
let ctx;

function careerCard(career) {
  const stats = careerStats(career, ctx.subjects, ctx.store);
  const pct = Math.round((100 * stats.doneCr) / stats.totalCr);
  const inter = career.intermediate ? `<br>Título intermedio: ${esc(career.intermediate)}` : "";
  const est = career.termsEstimated ? " · cuatrimestres estimados" : "";
  return `<article class="card hc"><h3>${esc(career.name)}</h3><p class="note">${esc(career.kind)} · ${esc(career.duration)}${inter}</p><div class="bar" role="progressbar" aria-label="Avance en créditos" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><div class="note">${stats.done}/${stats.total} materias · ${stats.doneCr}/${stats.totalCr} créditos · ${stats.available} disponibles${est}</div><p class="acts"><a class="btn pri" href="app.html#${career.id}">Abrir tablero</a><a class="btn" href="${esc(career.source)}">Plan oficial</a></p></article>`;
}

function render() {
  const { careers, subjects, where, store } = ctx;
  const shared = Object.keys(where).filter((id) => where[id].length > 1);
  const approved = store.list().length;
  const topShared = shared
    .sort(
      (a, b) =>
        where[b].length - where[a].length || subjects[a].name.localeCompare(subjects[b].name),
    )
    .slice(0, 12);

  const areas = AREAS.map((area) => {
    const list = careers.filter((c) => c.area === area);
    return list.length
      ? `<h2>${esc(area)}</h2><div class="cards">${list.map(careerCard).join("")}</div>`
      : "";
  }).join("");

  $("#v").innerHTML =
    `<div class="stats"><div class="card stat"><b>${careers.length}</b><span class="note">carreras</span></div><div class="card stat"><b>${Object.keys(subjects).length}</b><span class="note">materias distintas</span></div><div class="card stat"><b>${shared.length}</b><span class="note">materias compartidas entre carreras</span></div><div class="card stat"><b>${approved}</b><span class="note">materias que marcaste como aprobadas</span></div></div>${areas}<h2>Cursar más de una carrera</h2><p>Una materia que aprobás cuenta en todas las carreras donde figura con el mismo nombre. En <b>Simultaneidad</b> elegís las carreras que te interesan y ves cuántas materias y créditos comparten, cuáles tenés disponibles hoy en más de una y una matriz con el cuatrimestre de cada materia.</p><p><a class="btn pri" href="app.html#sim">Comparar carreras</a></p><h2>Las materias que más se repiten</h2><ul>${topShared.map((id) => `<li>${esc(subjects[id].name)} <span class="note">· ${where[id].length} carreras</span></li>`).join("")}</ul><p class="note">Los planes de estudio pertenecen a la UNAHUR. La equivalencia entre materias se asume por nombre; confirmala con el instituto antes de planificar.</p>`;
}

async function init() {
  try {
    ctx = await loadData();
  } catch (error) {
    $("#v").innerHTML = `<p class="note">${esc(error.message)}</p>`;
    return;
  }
  ctx.store = createStore(new Set(Object.keys(ctx.subjects)));
  ctx.store.subscribe(render);
  render();
}

init();

if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
