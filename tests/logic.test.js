import { describe, expect, it } from "vitest";
import { prepare, subset } from "../src/data.js";
import {
  careerStats,
  creditsOf,
  doubleImpact,
  relations,
  sharedBetween,
  status,
  termLabel,
} from "../src/logic.js";

const subjects = {
  A: { name: "A", credits: 5 },
  B: { name: "B", credits: 6 },
  C: { name: "C", credits: 7 },
  D: { name: "D", credits: 4 },
};
const ctx = prepare({
  subjects,
  careers: [
    {
      id: "x",
      short: "X",
      terms: [
        [
          { id: "A", requires: [] },
          { id: "D", requires: [] },
        ],
        [
          { id: "B", requires: ["A"] },
          { id: "C", requires: ["A", "B"], credits: 9 },
        ],
      ],
    },
    { id: "y", short: "Y", terms: [[{ id: "A", requires: [] }], [{ id: "B", requires: ["A"] }]] },
  ],
});
const [x, y] = ctx.careers;

describe("status", () => {
  it("marca aprobada, disponible y bloqueada", () => {
    expect(status(x.items[0], new Set(["A"]))).toBe("ok");
    expect(status(x.items[2], new Set(["A"]))).toBe("av");
    expect(status(x.items[2], new Set())).toBe("bl");
  });
  it("exige todas las correlativas", () => {
    const c = x.items.find((i) => i.id === "C");
    expect(status(c, new Set(["A"]))).toBe("bl");
    expect(status(c, new Set(["A", "B"]))).toBe("av");
  });
});

describe("créditos y estadísticas", () => {
  it("usa el crédito propio de la carrera cuando existe", () => {
    expect(
      creditsOf(
        subjects,
        x.items.find((i) => i.id === "C"),
      ),
    ).toBe(9);
    expect(creditsOf(subjects, y.items[0])).toBe(5);
  });
  it("calcula avance", () => {
    expect(careerStats(x, subjects, new Set(["A"]))).toEqual({
      done: 1,
      total: 4,
      doneCr: 5,
      totalCr: 24,
      available: 2,
    });
  });
});

describe("simultaneidad", () => {
  it("indexa materias por carrera", () => {
    expect(ctx.where.A).toEqual(["x", "y"]);
    expect(ctx.where.D).toEqual(["x"]);
  });
  it("encuentra materias compartidas", () => {
    expect(sharedBetween(x, y, ctx.where).sort()).toEqual(["A", "B"]);
  });
  it("detecta materias disponibles en varias carreras", () => {
    expect(doubleImpact(ctx.careers, ctx.where, new Set()).map((e) => e.id)).toEqual(["A"]);
    const result = doubleImpact(ctx.careers, ctx.where, new Set(["A"]));
    expect(result).toEqual([{ id: "B", careers: ["x", "y"] }]);
  });
});

describe("relaciones y rótulos", () => {
  it("devuelve correlativas y materias que habilita", () => {
    const r = relations(x, "A");
    expect([...r.requires]).toEqual([]);
    expect([...r.unlocks].sort()).toEqual(["B", "C"]);
    expect([...relations(x, "C").requires].sort()).toEqual(["A", "B"]);
  });
  it("rotula cuatrimestre y año", () => {
    expect(termLabel(0)).toBe("Cuatrimestre 1 · Año 1");
    expect(termLabel(3)).toBe("Cuatrimestre 4 · Año 2");
    expect(termLabel(8)).toBe("Cuatrimestre 9 · Año 5");
  });
});

describe("alternativas entre carreras", () => {
  it("una materia se acredita aprobando otra de otra carrera", () => {
    const item = { id: "C", requires: ["A", "B"], alternatives: ["D"] };
    expect(status(item, new Set())).toBe("bl");
    expect(status(item, new Set(["D"]))).toBe("ok");
  });
});

describe("subconjunto de carreras", () => {
  it("restringe carreras y materias a las elegidas", () => {
    const only = subset(ctx, ["y"]);
    expect(only.careers.map((c) => c.id)).toEqual(["y"]);
    expect(only.where).toEqual({ A: ["y"], B: ["y"] });
    expect(doubleImpact(only.careers, only.where, new Set())).toEqual([]);
  });
});
