// Valida los planes de data/. Corre en CI y localmente con `npm run validate`.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Devuelve { errors, warnings }. Los errores rompen el CI; las advertencias solo informan. */
export function validate({ subjects, careers }) {
  const errors = [];
  const warnings = [];
  const used = new Set();
  const careerIds = new Set();

  for (const [id, subject] of Object.entries(subjects)) {
    if (typeof subject.name !== "string" || !subject.name.trim())
      errors.push(`subjects: ${id} sin nombre`);
    if (!Number.isInteger(subject.credits) || subject.credits <= 0)
      errors.push(`subjects: ${id} con créditos inválidos`);
  }

  const names = new Map();
  for (const [id, subject] of Object.entries(subjects)) {
    const key = normalize(subject.name ?? "");
    if (names.has(key)) errors.push(`subjects: ${id} y ${names.get(key)} tienen el mismo nombre`);
    names.set(key, id);
  }

  for (const career of careers) {
    const c = career.id;
    for (const field of [
      "id",
      "name",
      "short",
      "area",
      "kind",
      "duration",
      "source",
      "validFrom",
    ]) {
      if (typeof career[field] !== "string" || !career[field])
        errors.push(`${c}: falta el campo "${field}"`);
    }
    if (careerIds.has(c)) errors.push(`${c}: id de carrera repetido`);
    careerIds.add(c);

    const termOf = new Map();
    const byId = new Map();
    career.terms.forEach((term, n) => {
      for (const item of term) {
        if (!subjects[item.id]) errors.push(`${c}: materia desconocida ${item.id}`);
        if (termOf.has(item.id)) errors.push(`${c}: ${item.id} aparece dos veces`);
        if (item.credits !== undefined && (!Number.isInteger(item.credits) || item.credits <= 0)) {
          errors.push(`${c}: ${item.id} con créditos inválidos`);
        }
        for (const alt of item.alternatives ?? []) {
          if (!subjects[alt] || alt === item.id)
            errors.push(`${c}: ${item.id} tiene una alternativa inválida (${alt})`);
        }
        termOf.set(item.id, n);
        byId.set(item.id, item);
        used.add(item.id);
      }
    });

    let total = 0;
    career.terms.forEach((term, n) => {
      for (const item of term) {
        total += item.credits ?? subjects[item.id]?.credits ?? 0;
        for (const req of item.requires) {
          if (req === item.id) errors.push(`${c}: ${item.id} se requiere a sí misma`);
          else if (!termOf.has(req))
            errors.push(`${c}: ${item.id} requiere ${req}, que no está en el plan`);
          else if (termOf.get(req) > n)
            errors.push(`${c}: ${item.id} requiere ${req}, que está en un cuatrimestre posterior`);
          else if (termOf.get(req) === n)
            warnings.push(`${c}: ${item.id} requiere ${req} en el mismo cuatrimestre (${n + 1})`);
        }
      }
    });
    if (total !== career.subjectCredits) {
      errors.push(
        `${c}: las materias suman ${total} créditos y el plan declara ${career.subjectCredits}`,
      );
    }

    const state = new Map();
    const visit = (id, path) => {
      if (state.get(id) === "done") return;
      if (state.get(id) === "busy") {
        errors.push(`${c}: ciclo de correlativas ${[...path, id].join(" → ")}`);
        return;
      }
      state.set(id, "busy");
      for (const req of byId.get(id)?.requires ?? []) visit(req, [...path, id]);
      state.set(id, "done");
    };
    for (const id of byId.keys()) visit(id, []);
  }

  for (const id of Object.keys(subjects)) {
    if (!used.has(id)) errors.push(`subjects: ${id} no se usa en ninguna carrera`);
  }
  return { errors, warnings };
}

export function loadFromDisk() {
  const read = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
  const slugs = read("data/careers.json");
  const files = readdirSync(join(root, "data/careers")).map((f) => f.replace(/\.json$/, ""));
  const extra = files.filter((f) => !slugs.includes(f));
  const missing = slugs.filter((s) => !files.includes(s));
  return {
    subjects: read("data/subjects.json"),
    careers: slugs.filter((s) => files.includes(s)).map((s) => read(`data/careers/${s}.json`)),
    indexProblems: [
      ...extra.map((f) => `data/careers.json no lista data/careers/${f}.json`),
      ...missing.map((f) => `data/careers.json lista ${f}, pero falta el archivo`),
    ],
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { indexProblems, ...data } = loadFromDisk();
  const { errors, warnings } = validate(data);
  errors.unshift(...indexProblems);
  for (const w of warnings) console.warn(`⚠ ${w}`);
  for (const e of errors) console.error(`✗ ${e}`);
  console.log(
    `${data.careers.length} carreras, ${Object.keys(data.subjects).length} materias: ${errors.length} errores, ${warnings.length} advertencias.`,
  );
  process.exit(errors.length ? 1 : 0);
}
