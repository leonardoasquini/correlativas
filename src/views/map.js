import { careerStats, relations, status } from "../logic.js";
import { checkbox, esc, GLYPH, LABEL, statsCard, termLabel } from "./ui.js";

export function mapView(ctx, career, sel) {
  const { subjects, store } = ctx;
  const rel = sel ? relations(career, sel) : null;
  let html = `<div class="cards">${statsCard(career, careerStats(career, subjects, store))}</div>`;
  html += `<div class="mp" id="mp" role="region" aria-label="Mapa de correlatividades" tabindex="0"><svg id="ln" aria-hidden="true"></svg><div class="cols">`;

  career.terms.forEach((term, n) => {
    html += `<div class="col"><h4>${termLabel(n)}</h4>`;
    for (const item of term) {
      const s = status(item, store);
      const name = subjects[item.id].name;
      const rol =
        item.id === sel
          ? " sl"
          : rel?.requires.has(item.id)
            ? " pre"
            : rel?.unlocks.has(item.id)
              ? " nx"
              : "";
      html += `<div class="nd ${s}${rol}" data-n="${item.id}">${checkbox(item.id, store.has(item.id), name)}<button type="button" class="nm" data-sel="${item.id}" aria-pressed="${item.id === sel}">${esc(name)}<span class="sr"> (${LABEL[s]})</span></button><span class="gl" aria-hidden="true">${GLYPH[s]}</span></div>`;
    }
    html += "</div>";
  });

  return `${html}</div></div><p class="note">Tocá una materia para ver sus correlativas (azul) y lo que habilita (naranja). La casilla la marca como aprobada. Verde: aprobada · ámbar: disponible · sin color: bloqueada.</p>`;
}

/** Dibuja las flechas entre cajas. Requiere layout real (se llama después de insertar el HTML). */
export function drawLines(container, career, sel) {
  const svg = container.querySelector("#ln");
  const box = container.getBoundingClientRect();
  svg.setAttribute("width", container.scrollWidth);
  svg.setAttribute("height", container.scrollHeight);
  let paths = "";

  for (const item of career.items) {
    const to = container.querySelector(`[data-n="${item.id}"]`).getBoundingClientRect();
    for (const id of item.requires) {
      const fromEl = container.querySelector(`[data-n="${id}"]`);
      if (!fromEl) continue;
      const from = fromEl.getBoundingClientRect();
      const sameColumn = from.left > to.left - 10;
      const x1 = (sameColumn ? from.left : from.right) - box.left + container.scrollLeft;
      const y1 = from.top + from.height / 2 - box.top;
      const x2 = to.left - box.left + container.scrollLeft;
      const y2 = to.top + to.height / 2 - box.top;
      const d = sameColumn ? 18 : Math.max(24, (x2 - x1) / 2);
      const hl = sel && (item.id === sel || id === sel) ? "hl" : "";
      paths += `<path class="${hl}" d="M${x1} ${y1}C${x1 + (sameColumn ? -d : d)} ${y1} ${x2 - d} ${y2} ${x2} ${y2}"/>`;
    }
  }
  svg.innerHTML = paths;
}
