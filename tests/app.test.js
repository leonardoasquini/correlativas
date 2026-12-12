// @vitest-environment jsdom
// Prueba de humo de la interfaz completa con jsdom: carga los datos reales y simula uso.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const $ = (s) => document.querySelector(s);
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeAll(async () => {
  const html = readFileSync("index.html", "utf8");
  document.body.innerHTML = html.match(/<body>([\s\S]*)<\/body>/)[1];
  window.scrollTo = () => {};
  globalThis.scrollTo = () => {};
  globalThis.fetch = async (path) => ({
    ok: true,
    json: async () => JSON.parse(readFileSync(path, "utf8")),
  });
  await import("../src/main.js");
  for (let i = 0; i < 20 && !$("#v").children.length; i++) await tick();
});

describe("interfaz", () => {
  it("muestra la primera carrera por cuatrimestres", () => {
    expect($("#nav").querySelectorAll("button")).toHaveLength(5);
    expect($("#v").textContent).toContain("Cuatrimestre 1 · Año 1");
    expect($("#v").querySelectorAll("tr").length).toBeGreaterThan(30);
  });
  it("marcar una materia habilita las que dependen de ella", async () => {
    const before = $("#v").textContent.match(/(\d+) disponibles/)[1];
    $('input[data-id="ISC"]').click();
    await tick();
    expect($('input[data-id="ISC"]').checked).toBe(true);
    expect(Number($("#v").textContent.match(/(\d+) disponibles/)[1])).toBe(Number(before) + 1);
    expect($("#v").textContent).toContain("1/31 materias");
  });
  it("comparte el progreso entre carreras", async () => {
    $('button[data-tab="vj"]').click();
    await tick();
    $('input[data-id="MI1"]').click();
    await tick();
    expect($("#v").textContent).toContain("1/31 materias");
    $('button[data-tab="ci"]').click();
    await tick();
    expect($("#v").textContent).toContain("2/31 materias");
    $('button[data-tab="sim"]').click();
    await tick();
    expect($("#v").textContent).toContain("Materias en común entre carreras");
    expect($("#v").querySelectorAll("tr").length).toBeGreaterThan(5);
  });
  it("dibuja el mapa y resalta correlativas al seleccionar", async () => {
    $('button[data-tab="ia"]').click();
    await tick();
    $('button[data-v="map"]').click();
    await tick();
    expect($("#mp .nd")).not.toBeNull();
    expect($("#ln").querySelectorAll("path").length).toBeGreaterThan(10);
    $('button[data-sel="FCD"]').click();
    await tick();
    expect($(".nd.sl")).not.toBeNull();
    expect($$(".nd.pre").length).toBe(3);
  });
});

function $$(s) {
  return document.querySelectorAll(s);
}
