import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name).replaceAll("\\", "/")],
  );

describe("app instalable", () => {
  const sw = readFileSync("sw.js", "utf8");
  const shell = JSON.parse(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1].replace(/,\s*\]/, "]"));
  it("precachea todos los archivos de src/ y data/ (si falta uno, no funciona sin conexión)", () => {
    for (const file of [...walk("src"), ...walk("data")]) expect(shell, file).toContain(file);
  });
  it("precachea archivos que existen", () => {
    const existing = new Set([
      "./",
      "index.html",
      "app.html",
      "carreras.html",
      "manifest.webmanifest",
      ...walk("icons"),
      ...walk("src"),
      ...walk("data"),
    ]);
    for (const file of shell) expect(existing.has(file), file).toBe(true);
  });
  it("el manifiesto apunta a íconos existentes", () => {
    const manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
    const icons = new Set(walk("icons"));
    for (const icon of manifest.icons) expect(icons.has(icon.src), icon.src).toBe(true);
  });
});
