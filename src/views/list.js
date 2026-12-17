import { careerStats, creditsOf, status } from "../logic.js";
import { careerInfo, checkbox, esc, LABEL, statsCard, termLabel } from "./ui.js";

export function listView(ctx, career) {
  const { subjects, where, byId, store } = ctx;
  let html = `<div class="cards">${statsCard(career, careerStats(career, subjects, store))}</div>${careerInfo(career)}`;

  career.terms.forEach((term, n) => {
    html += `<h3 class="qs" id="q${n + 1}">${termLabel(n)}</h3><div class="sc"><table class="ls"><caption class="sr">${termLabel(n)}</caption><tr><th></th><th scope="col">Materia</th><th scope="col">Correlativas</th><th scope="col">Cr.</th><th scope="col">Estado</th></tr>`;
    for (const item of term) {
      const s = status(item, store);
      const name = subjects[item.id].name;
      const others = where[item.id]
        .filter((id) => id !== career.id)
        .map((id) => `<span class="t" title="También en">${esc(byId[id].short)}</span>`)
        .join("");
      const requires = item.requires.length
        ? item.requires
            .map(
              (id) =>
                `<span class="p ${store.has(id) ? "ok" : "no"}">${esc(subjects[id].name)}</span>`,
            )
            .join("")
        : "—";
      const alt = item.alternatives
        ? `<div class="note">También se acredita aprobando: ${item.alternatives.map((id) => esc(subjects[id].name)).join(", ")}</div>`
        : "";
      html += `<tr class="${s}"><td>${checkbox(item.id, store.has(item.id), name)}</td><td>${esc(name)}${others}${alt}</td><td>${requires}</td><td>${creditsOf(subjects, item)}</td><td><span class="b ${s}">${LABEL[s]}</span></td></tr>`;
    }
    html += "</table></div>";
  });
  return html;
}
