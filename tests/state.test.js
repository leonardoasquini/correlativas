import { describe, expect, it } from "vitest";
import { createStore } from "../src/state.js";

const known = new Set(["A", "B", "C"]);
const memory = (initial = {}) => {
  const data = { ...initial };
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => (data[k] = v), data };
};

describe("store de progreso", () => {
  it("marca, desmarca y persiste", () => {
    const storage = memory();
    const store = createStore(known, storage);
    store.toggle("A");
    expect(store.has("A")).toBe(true);
    expect(JSON.parse(storage.data["unahur-correlativas:v1"])).toEqual(["A"]);
    store.toggle("A");
    expect(store.has("A")).toBe(false);
  });
  it("restaura lo guardado e ignora ids desconocidos", () => {
    const storage = memory({ "unahur-correlativas:v1": '["A","ZZZ"]' });
    expect(createStore(known, storage).list()).toEqual(["A"]);
  });
  it("tolera datos corruptos o falta de almacenamiento", () => {
    expect(createStore(known, memory({ "unahur-correlativas:v1": "{roto" })).list()).toEqual([]);
    expect(() => createStore(known, undefined).toggle("A")).not.toThrow();
  });
  it("avisa a los suscriptores", () => {
    const store = createStore(known, memory());
    let calls = 0;
    const off = store.subscribe(() => (calls += 1));
    store.toggle("A");
    store.clear();
    off();
    store.toggle("B");
    expect(calls).toBe(2);
  });
  it("exporta e importa el progreso", () => {
    const a = createStore(known, memory());
    a.toggle("B");
    a.toggle("C");
    const b = createStore(known, memory());
    expect(b.importJSON(a.exportJSON())).toEqual({ loaded: 2, ignored: 0 });
    expect(b.list().sort()).toEqual(["B", "C"]);
  });
  it("rechaza archivos inválidos y descarta materias inexistentes", () => {
    const store = createStore(known, memory());
    expect(() => store.importJSON("no es json")).toThrow(/JSON válido/);
    expect(() => store.importJSON('{"hola":1}')).toThrow(/exportado por esta app/);
    expect(store.importJSON('{"app":"unahur-correlativas","approved":["A","X"]}')).toEqual({
      loaded: 1,
      ignored: 1,
    });
  });
});
