import { loadData, subset } from "./data.js";
import { createStore } from "./state.js";
import { listView } from "./views/list.js";
import { mapView, drawLines } from "./views/map.js";
import { simPicker, simView } from "./views/sim.js";
import { esc, termLabel } from "./views/ui.js";

const $ = (selector) => document.querySelector(selector);
const ui = {
  tab: "",
  view: "list",
  sel: null,
  onlyShared: true,
  confirmReset: false,
  cmp: new Set(),
};
let ctx;
let installPrompt = null;
let msgTimer;

// Se registra en el nivel superior: el evento puede dispararse antes de terminar de cargar.
addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  if (ctx) render();
});
addEventListener("appinstalled", () => {
  installPrompt = null;
  if (ctx) render();
});

function say(text) {
  $("#msg").textContent = text;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => ($("#msg").textContent = ""), 8000);
}

const smooth = () =>
  globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

function toolbar() {
  if (ui.tab === "sim") {
    return `<button data-go="top">Resumen</button><button data-go="s2">Disponibles hoy</button><button data-go="s3">Matriz</button>`;
  }
  const on = (view) =>
    ui.view === view ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"';
  const jumps =
    ui.view === "list"
      ? ctx.byId[ui.tab].terms
          .map((_, n) => `<button data-go="q${n + 1}" title="${termLabel(n)}">C${n + 1}</button>`)
          .join("")
      : "";
  return `<button data-v="list"${on("list")}>Lista</button><button data-v="map"${on("map")}>Mapa</button>${jumps}`;
}

function footer() {
  const notes = ctx.notes.map((note) => `<li>${esc(note)}</li>`).join("");
  const install = installPrompt ? `<button data-act="install">Instalar app</button>` : "";
  const reset = ui.confirmReset
    ? "¿Seguro? Tocá de nuevo para borrar todo"
    : "Borrar todas las marcas";
  return `<h3>Observaciones sobre los planes publicados</h3><ul class="note">${notes}</ul><p class="acts"><button data-act="export">Exportar progreso</button><button data-act="import">Importar progreso</button>${install}<button data-act="reset">${reset}</button></p>`;
}

function focusSelector() {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  for (const key of ["id", "sel", "tab", "v", "go", "act", "cmp", "cmpall"]) {
    if (el.dataset?.[key]) return `[data-${key}="${el.dataset[key]}"]`;
  }
  return null;
}

function render() {
  const keep = focusSelector();
  const oldMap = $("#mp");
  const scrollX = oldMap ? oldMap.scrollLeft : 0;

  $("#nav").innerHTML =
    `<a class="btn" href="carreras.html">Carreras</a>` +
    ctx.careers
      .map((c) => {
        const current = ui.tab === c.id;
        return `<button data-tab="${c.id}"${current ? ' class="on" aria-current="page"' : ""}>${esc(c.short)}</button>`;
      })
      .join("") +
    `<button data-tab="sim"${ui.tab === "sim" ? ' class="on" aria-current="page"' : ""}>Simultaneidad</button>`;
  $("#tb").innerHTML = toolbar();

  const career = ctx.byId[ui.tab];
  $("#v").innerHTML = !career
    ? simPicker(ctx, ui.cmp) +
      (ui.cmp.size < 2
        ? `<p class="note">Elegí al menos dos carreras para compararlas.</p>`
        : simView(subset(ctx, [...ui.cmp]), ui.onlyShared))
    : ui.view === "map"
      ? mapView(ctx, career, ui.sel)
      : listView(ctx, career);
  $("#f").innerHTML = footer();

  const map = $("#mp");
  if (map) {
    map.scrollLeft = scrollX;
    drawLines(map, career, ui.sel);
  }
  if (keep) $(keep)?.focus({ preventScroll: true });
}

function download() {
  const blob = new Blob([ctx.store.exportJSON()], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "progreso-unahur-correlativas.json";
  link.click();
  URL.revokeObjectURL(link.href);
  say("Progreso exportado.");
}

async function importFile(file) {
  try {
    const { loaded, ignored } = ctx.store.importJSON(await file.text());
    say(
      `Progreso importado: ${loaded} materias${ignored ? ` (${ignored} ignoradas por no existir en los planes)` : ""}.`,
    );
  } catch (error) {
    say(error.message);
  }
}

function onButton(button) {
  const { tab, v, go, act, cmp, cmpall } = button.dataset;
  if (tab) {
    ui.tab = tab;
    ui.sel = null;
    ui.confirmReset = false;
    history.replaceState(null, "", `#${tab}`);
    scrollTo(0, 0);
  } else if (cmp) {
    if (ui.cmp.has(cmp)) ui.cmp.delete(cmp);
    else ui.cmp.add(cmp);
  } else if (cmpall) {
    ui.cmp = new Set(cmpall === "1" ? ctx.careers.map((c) => c.id) : []);
  } else if (v) {
    ui.view = v;
  } else if (go) {
    if (go === "top") scrollTo({ top: 0, behavior: smooth() });
    else document.getElementById(go)?.scrollIntoView({ behavior: smooth() });
    return;
  } else if (act === "export") {
    return download();
  } else if (act === "import") {
    return $("#imp").click();
  } else if (act === "install") {
    installPrompt?.prompt();
    installPrompt = null;
  } else if (act === "reset") {
    if (ui.confirmReset) {
      ctx.store.clear();
      ui.confirmReset = false;
      return;
    }
    ui.confirmReset = true;
  } else {
    return;
  }
  render();
}

document.addEventListener("click", (event) => {
  const target = event.target;
  const node = target.closest(".nd");
  if (node && target.tagName !== "INPUT") {
    ui.sel = ui.sel === node.dataset.n ? null : node.dataset.n;
    return render();
  }
  const button = target.closest("button");
  if (button) return onButton(button);
  const box = target.closest(".ls tr")?.querySelector("input");
  if (box && target !== box) box.click();
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.id === "imp") {
    if (target.files[0]) importFile(target.files[0]);
    target.value = "";
  } else if (target.id === "sh") {
    ui.onlyShared = target.checked;
    render();
  } else if (target.dataset.id) {
    ctx.store.toggle(target.dataset.id);
  }
});

async function init() {
  try {
    ctx = await loadData();
  } catch (error) {
    $("#v").innerHTML =
      `<p class="note">${esc(error.message)} Si abriste el archivo directamente desde el disco, serví la carpeta con un servidor local (por ejemplo <code>npm start</code>).</p>`;
    return;
  }
  ctx.store = createStore(new Set(Object.keys(ctx.subjects)));
  ctx.store.subscribe(render);
  ui.cmp = new Set(ctx.careers.map((c) => c.id));
  ui.tab = ctx.careers[0].id;
  applyHash();
  addEventListener("hashchange", () => {
    applyHash();
    render();
  });
  render();
}

/** Permite entrar directo a una carrera (app.html#ci) o a la comparación (app.html#sim). */
function applyHash() {
  const id = location.hash.slice(1);
  if (id === "sim" || ctx.byId[id]) {
    ui.tab = id;
    ui.sel = null;
  }
}

init();

if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
