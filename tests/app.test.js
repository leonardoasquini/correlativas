// @vitest-environment jsdom
// Prueba de humo de la interfaz completa con jsdom: carga los datos reales y simula uso.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const tick = () => new Promise((r) => setTimeout(r, 0));
const click = async (selector) => {
  $(selector).click();
  await tick();
};
const subjects = JSON.parse(readFileSync("data/subjects.json", "utf8"));
const idOf = (name) => Object.keys(subjects).find((id) => subjects[id].name === name);
const row = (text) => [...$$("#v tr")].find((tr) => tr.textContent.includes(text));

beforeAll(async () => {
  document.body.innerHTML = readFileSync("app.html", "utf8").match(/<body>([\s\S]*)<\/body>/)[1];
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
  it("muestra las diez carreras más la comparación, y la primera por cuatrimestres", () => {
    expect($("#nav").querySelectorAll("button")).toHaveLength(11);
    expect($("#nav a").getAttribute("href")).toBe("carreras.html");
    expect($("#v").textContent).toContain("Cuatrimestre 1 · Año 1");
    expect($$("#v tr").length).toBeGreaterThan(30);
  });
  it("marcar una materia habilita las que dependen de ella", async () => {
    const before = $("#v").textContent.match(/(\d+) disponibles/)[1];
    $(`input[data-id="${idOf("Introducción a lógica y Problemas Computacionales")}"]`).click();
    await tick();
    expect(Number($("#v").textContent.match(/(\d+) disponibles/)[1])).toBe(Number(before) + 2);
    expect($("#v").textContent).toContain("1/31 materias");
  });
  it("comparte el progreso entre carreras de distintas áreas", async () => {
    const cul = idOf("Cultura y alfabetización digital en la universidad");
    $(`input[data-id="${cul}"]`).click();
    await tick();
    for (const tab of ["di", "el", "ma"]) {
      await click(`button[data-tab="${tab}"]`);
      expect($(`input[data-id="${cul}"]`).checked, tab).toBe(true);
    }
    const alg = idOf("Álgebra y Geometría Analítica");
    await click('button[data-tab="el"]');
    $(`input[data-id="${alg}"]`).click();
    await tick();
    await click('button[data-tab="me"]');
    expect($(`input[data-id="${alg}"]`).checked).toBe(true);
  });
  it("la Optativa de Ing. Eléctrica se acredita con una materia de otra carrera", async () => {
    await click('button[data-tab="el"]');
    expect(row("Optativa").textContent).not.toContain("Aprobada");
    await click('button[data-tab="em"]');
    $(`input[data-id="${idOf("Electromovilidad I")}"]`).click();
    await tick();
    await click('button[data-tab="el"]');
    expect(row("Optativa").textContent).toContain("Aprobada");
  });
  it("dibuja el mapa y resalta correlativas al seleccionar", async () => {
    await click('button[data-tab="ia"]');
    await click('button[data-v="map"]');
    expect($("#mp .nd")).not.toBeNull();
    expect($$("#ln path").length).toBeGreaterThan(10);
    await click(`button[data-sel="${idOf("Fundamentos de ciencias de datos")}"]`);
    expect($(".nd.sl")).not.toBeNull();
    expect($$(".nd.pre")).toHaveLength(3);
  });
  it("permite elegir qué carreras comparar", async () => {
    await click('button[data-tab="sim"]');
    expect($("#v").textContent).toContain("Materias en común entre carreras");
    await click('button[data-cmpall="0"]');
    expect($("#v").textContent).toContain("Elegí al menos dos carreras");
    await click('button[data-cmp="el"]');
    await click('button[data-cmp="me"]');
    expect($("#v").textContent).toContain("Matemática avanzada");
    expect($("#v").textContent).not.toContain("Cibercrimen");
  });
});
