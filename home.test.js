// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeAll(async () => {
  document.body.innerHTML = readFileSync("carreras.html", "utf8").match(
    /<body>([\s\S]*)<\/body>/,
  )[1];
  globalThis.fetch = async (path) => ({
    ok: true,
    json: async () => JSON.parse(readFileSync(path, "utf8")),
  });
  await import("../src/home.js");
  for (let i = 0; i < 20 && !$("#v").children.length; i++) await tick();
});

describe("página de presentación", () => {
  it("muestra una tarjeta por carrera, agrupadas por área", () => {
    expect($$(".hc")).toHaveLength(10);
    expect([...$$("#v h2")].map((h) => h.textContent)).toEqual(
      expect.arrayContaining([
        "Informática y computación",
        "Ingeniería y energía",
        "Mantenimiento y diseño",
      ]),
    );
  });
  it("enlaza el tablero de cada carrera y la comparación", () => {
    const links = [...$$("a.btn.pri")].map((a) => a.getAttribute("href"));
    for (const id of ["ci", "inf", "vj", "ia", "el", "me", "em", "ma", "ho", "di", "sim"]) {
      expect(links).toContain(`app.html#${id}`);
    }
  });
  it("resume las materias que se repiten entre carreras", () => {
    expect($("#v").textContent).toContain("Cultura y alfabetización digital en la universidad");
    expect($$(".stat")).toHaveLength(4);
  });
});
