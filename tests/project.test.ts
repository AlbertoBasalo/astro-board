import { afterEach, beforeEach, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addPiece, build, createProject, findPiece, openProject, pieces } from "../src/project.ts";
import { loadTheme } from "../src/theme.ts";

let home: string;
beforeEach(() => { home = mkdtempSync(join(tmpdir(), "astroboard-")); });
afterEach(() => rmSync(home, { recursive: true, force: true }));

test("SC0001 crea un vídeo que se puede montar", () => {
  const dir = createProject(home, "video", "piloto");
  const result = build(openProject(dir), findPiece(openProject(dir), dir));
  expect(result.source).toBe("estimado");
  expect(existsSync(join(dir, ".astroboard/piloto/index.html"))).toBe(true);
});
test("SC0002 crea un curso y ordena sus piezas", () => {
  const dir = createProject(home, "curso", "curso-sdd"), project = openProject(dir);
  for (const name of ["1.10-fin", "1.2-openspec", "1.1-sdd"]) addPiece(project, name);
  expect(pieces(project)).toEqual(["1.1-sdd", "1.2-openspec", "1.10-fin"]);
  expect(() => findPiece(project, dir)).toThrow("Indica la pieza");
  expect(findPiece(project, join(dir, "1.1-sdd", "toma"))).toBe(join(dir, "1.1-sdd"));
});
test("SC0004 no sobrescribe un proyecto ni una pieza", () => {
  const project = openProject(createProject(home, "curso", "curso"));
  addPiece(project, "uno");
  expect(() => createProject(home, "video", "curso")).toThrow("Ya existe");
  expect(() => addPiece(project, "uno")).toThrow("Ya existe");
  expect(() => addPiece(project, "../fuera")).toThrow("solo admite");
});
test("SC0011 aplica el tema del proyecto", () => {
  const dir = createProject(home, "video", "marca");
  writeFileSync(join(dir, "tema.json"), '{"accent":"#123456"}');
  const { out } = build(openProject(dir), dir);
  expect(readFileSync(join(out, "compositions/escena-b1.html"), "utf8")).toContain("--accent:#123456");
  writeFileSync(join(dir, "tema.json"), '{"accent":"azul"}');
  expect(() => build(openProject(dir), dir)).toThrow('"accent" debe ser un color');
});
test("SC0015 usa la tipografía del cliente en los títulos", () => {
  const dir = createProject(home, "video", "cliente");
  const scene = () => build(openProject(dir), dir).files["compositions/escena-b1.html"];
  writeFileSync(join(dir, "tema.json"), '{"font":"Georgia"}');
  expect(scene()).toContain('--title:"Georgia"');
  expect(scene()).not.toContain("Audiowide");
  writeFileSync(join(dir, "tema.json"), '{"font":"Georgia","title":"Fira Code"}');
  expect(scene()).toContain('--title:"Fira Code"');
});
test("SC0015 sustituye los archivos de una familia que redefine el cliente", () => {
  const dir = createProject(home, "video", "familia");
  writeFileSync(join(dir, "inter.woff2"), "");
  writeFileSync(join(dir, "tema.json"), '{"fontFiles":[{"family":"Inter","file":"inter.woff2"}]}');
  const { fontFiles } = loadTheme(dir);
  expect(fontFiles.filter(({ family }) => family === "Inter").map(({ file }) => file)).toEqual([join(dir, "inter.woff2")]);
  expect(fontFiles.some(({ family }) => family === "Fira Code")).toBe(true);
});
test("SC0016 aplica la marca de Alberto con sus tipografías incluidas", () => {
  const dir = createProject(home, "video", "propio"), { out, files } = build(openProject(dir), dir);
  const scene = files["compositions/escena-b1.html"];
  for (const value of ["--bg:#070D19", "--accent:#34D399", '--title:"Audiowide"', '--mono:"Fira Code"']) expect(scene).toContain(value);
  const sources = [...scene.matchAll(/url\("(assets\/fonts\/[^"]+)"\)/g)];
  expect(sources).toHaveLength(7);
  for (const [, file] of sources) expect(existsSync(join(out, file))).toBe(true);
});
test("SC0013 limita el vídeo a los bloques pedidos", () => {
  const dir = createProject(home, "video", "corto");
  expect(() => build(openProject(dir), dir, { only: ["B9"] })).toThrow("No existe el bloque B9");
  expect(build(openProject(dir), dir, { only: ["B1"] }).segments).toHaveLength(1);
});
test("B1 no modifica los archivos del proyecto al montar", () => {
  const dir = createProject(home, "video", "fijo");
  const read = () => ["guion.md", "visuales.json", "proyecto.json"].map((f) => readFileSync(join(dir, f), "utf8"));
  const before = read();
  build(openProject(dir), dir);
  expect(read()).toEqual(before);
});
test("B2 monta siempre la misma composición", () => {
  const dir = createProject(home, "video", "igual");
  expect(build(openProject(dir), dir).files).toEqual(build(openProject(dir), dir).files);
});
test("S0001R2 lee archivos guardados en Windows con BOM y CRLF", () => {
  const dir = createProject(home, "video", "windows");
  const guion = readFileSync(join(dir, "guion.md"), "utf8");
  writeFileSync(join(dir, "tema.json"), '{"accent":"#123456"}');
  writeFileSync(join(dir, "guion.md"), guion.slice(guion.indexOf("## B1")));
  for (const file of ["proyecto.json", "visuales.json", "tema.json", "guion.md"])
    writeFileSync(join(dir, file), "\uFEFF" + readFileSync(join(dir, file), "utf8").replace(/\n/g, "\r\n"));
  const { files, segments } = build(openProject(dir), dir);
  expect(segments).toHaveLength(1);
  expect(files["compositions/escena-b1.html"]).toContain("--accent:#123456");
});
