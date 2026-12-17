import { describe, expect, it } from "vitest";
import { loadFromDisk, validate } from "../scripts/validate-data.mjs";

const base = () => ({
  subjects: { A: { name: "A", credits: 5 }, B: { name: "B", credits: 5 } },
  careers: [
    {
      id: "x",
      name: "X",
      short: "X",
      area: "A",
      kind: "K",
      duration: "1 año",
      source: "https://example.org",
      validFrom: "2026-2C",
      subjectCredits: 10,
      terms: [[{ id: "A", requires: [] }], [{ id: "B", requires: ["A"] }]],
    },
  ],
});

describe("planes reales", () => {
  it("no tienen errores", () => {
    const { indexProblems, ...data } = loadFromDisk();
    expect(indexProblems).toEqual([]);
    expect(validate(data).errors).toEqual([]);
  });
});

describe("validate", () => {
  it("acepta datos correctos", () => {
    expect(validate(base()).errors).toEqual([]);
  });
  it("detecta correlativas inexistentes, posteriores y ciclos", () => {
    const d = base();
    d.careers[0].terms[0][0].requires = ["B"];
    d.careers[0].terms[1][0].requires = ["A", "Z"];
    const { errors } = validate(d);
    expect(errors.some((e) => e.includes("posterior"))).toBe(true);
    expect(errors.some((e) => e.includes("Z"))).toBe(true);
  });
  it("detecta ciclos dentro del mismo cuatrimestre", () => {
    const d = base();
    d.careers[0].terms = [
      [
        { id: "A", requires: ["B"] },
        { id: "B", requires: ["A"] },
      ],
    ];
    expect(validate(d).errors.some((e) => e.includes("ciclo"))).toBe(true);
  });
  it("detecta totales de créditos que no cierran y materias huérfanas", () => {
    const d = base();
    d.careers[0].subjectCredits = 99;
    d.subjects.C = { name: "C", credits: 3 };
    const { errors } = validate(d);
    expect(errors.some((e) => e.includes("suman"))).toBe(true);
    expect(errors.some((e) => e.includes("no se usa"))).toBe(true);
  });
  it("avisa de correlativas en el mismo cuatrimestre sin romper", () => {
    const d = base();
    d.careers[0].terms = [
      [
        { id: "A", requires: [] },
        { id: "B", requires: ["A"] },
      ],
    ];
    const { errors, warnings } = validate(d);
    expect(errors).toEqual([]);
    expect(warnings).toHaveLength(1);
  });
});
