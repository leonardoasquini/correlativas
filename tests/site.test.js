// Simula el armado del sitio de GitHub Pages: lo que no se copia en el flujo no existe en línea.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(".github/workflows/pages.yml", "utf8");
const copied = workflow.match(/cp -r (.+) _site\//)[1].split(/\s+/);
const published = (file) => copied.some((entry) => file === entry || file.startsWith(`${entry}/`));
const pages = readdirSync(".").filter((file) => file.endsWith(".html"));
const localRefs = (html) =>
  [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
    .map((match) => match[1].split("#")[0])
    .filter((ref) => ref && !/^(https?:|mailto:)/.test(ref));

describe("sitio publicado", () => {
  it("el flujo publica todas las páginas HTML del proyecto", () => {
    for (const page of pages) expect(published(page), page).toBe(true);
  });
  it("todo lo que las páginas referencian existe y se publica", () => {
    for (const page of pages) {
      for (const ref of localRefs(readFileSync(page, "utf8"))) {
        expect(existsSync(ref), `${page} → ${ref} no existe`).toBe(true);
        expect(published(ref), `${page} → ${ref} no se publica`).toBe(true);
      }
    }
  });
  it("los enlaces entre páginas desde el código apuntan a páginas publicadas", () => {
    for (const file of ["src/home.js", "src/main.js"]) {
      const links = [...readFileSync(file, "utf8").matchAll(/"?([\w-]+\.html)#?/g)].map(
        (m) => m[1],
      );
      for (const link of links) expect(published(link), `${file} → ${link}`).toBe(true);
    }
  });
  it("no hay rutas absolutas que rompan en una subruta de GitHub Pages", () => {
    for (const file of ["src/data.js", "src/home.js", "src/main.js", "index.html", "app.html"]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(
        /(?:fetch|href|src)\s*=?\s*\(?["']\/(?!\/)/,
      );
    }
  });
  it("el service worker precachea solo archivos que se publican", () => {
    const shell = JSON.parse(
      readFileSync("sw.js", "utf8")
        .match(/const SHELL = (\[[\s\S]*?\]);/)[1]
        .replace(/,\s*\]/, "]"),
    );
    for (const file of shell.filter((f) => f !== "./")) expect(published(file), file).toBe(true);
  });
});
