import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const text = (file) =>
  readFileSync(file, "utf8")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
const LEGEND =
  "Marcá las materias que ya aprobaste, mirá cuáles podés cursar hoy y qué te habilita cada una, en cada carrera del instituto. Si estás pensando en cursar más de una carrera a la vez, el tablero valida tus materias aprobadas entre todas ellas.";

describe("portada y menú de carreras", () => {
  const cover = readFileSync("index.html", "utf8");
  it("la portada tiene título, leyenda y accesos al menú y a la comparación", () => {
    expect(cover).toContain("<h1>Correlativas y simultaneidad de carreras</h1>");
    expect(text("index.html")).toContain(LEGEND);
    expect(cover).toContain('href="carreras.html"');
    expect(cover).toContain('href="app.html#sim"');
  });
  it("la portada es estática: no carga datos ni el tablero", () => {
    expect(cover).not.toContain("home.js");
    expect(cover).not.toContain("main.js");
    expect(cover).not.toContain('id="v"');
  });
  it("el menú de carreras vuelve a la portada y carga las tarjetas", () => {
    const menu = readFileSync("carreras.html", "utf8");
    expect(menu).toContain('href="index.html"');
    expect(menu).toContain("home.js");
    expect(menu).toContain('id="v"');
  });
});
