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
const branded = (name: string, visual: object, theme?: object) => {
  const dir = createProject(home, "video", name);
  writeFileSync(join(dir, "visuales.json"), JSON.stringify({ B1: visual }));
  if (theme) writeFileSync(join(dir, "tema.json"), JSON.stringify(theme));
  return dir;
};
const NAMEPLATE = { template: "rotulo", data: { name: "Ana & Co", detail: "Formación", cue: "Escribe aquí" } };
test("SC0017 muestra el rótulo con el logo y lo retira a los cinco segundos", () => {
  const dir = branded("rotulo", NAMEPLATE), { out, files, segments } = build(openProject(dir), dir);
  const scene = files["compositions/escena-b1.html"], from = segments[0].timing.times[0];
  expect(scene).toContain("Ana &amp; Co");
  expect(scene).toContain('src="assets/logo.svg"');
  expect(existsSync(join(out, "assets/logo.svg"))).toBe(true);
  expect(scene).toContain(`tl.to("#escena-b1-card",{opacity:0,duration:.3},${(from + 5).toFixed(3)})`);
});
test("SC0018 el cierre sustituye al título", () => {
  const dir = branded("cierre", { template: "cierre", data: { text: "aicode.academy", cue: "vas a decir", lines: [{ text: "Fin", cue: "Escribe" }] } });
  const scene = build(openProject(dir), dir).files["compositions/escena-b1.html"];
  expect(scene.indexOf('tl.to("#escena-b1-box",{opacity:0')).toBeGreaterThan(scene.indexOf('tl.fromTo("#escena-b1-l0"'));
  expect(scene).toContain('tl.fromTo("#escena-b1-end"');
});
test("SC0019 no muestra el logo de Alberto en la marca de un cliente", () => {
  const dir = branded("ajeno", NAMEPLATE, { accent: "#123456" }), { out, files } = build(openProject(dir), dir);
  expect(files["compositions/escena-b1.html"]).not.toContain("<img");
  expect(existsSync(join(out, "assets/logo.svg"))).toBe(false);
});
test("SC0019 usa el logo del cliente y avisa si falta", () => {
  const dir = branded("suyo", NAMEPLATE, { logo: "marca.png" });
  expect(() => build(openProject(dir), dir)).toThrow("no existe el logo");
  writeFileSync(join(dir, "marca.png"), "x");
  const { out } = build(openProject(dir), dir);
  expect(readFileSync(join(out, "assets/logo.png"), "utf8")).toBe("x");
});
const step = (text: string, cue: string) => ({ template: "titulo", data: { lines: [{ text, cue }] } });
test("SC0020 un visual sustituye al anterior al decir su frase y cambia el plano", () => {
  const dir = branded("lista", [step("Uno", "Escribe aquí"), { ...step("Dos", "vas a decir"), cue: "lo que vas", layout: "recuadro" }] as any);
  const { files, segments: [{ timing, from, to }] } = build(openProject(dir), dir), at = timing.times[2] - from;
  const host = (id: string) => files["index.html"].match(new RegExp(`<div id="${id}".*?data-start="(.*?)" data-duration="(.*?)"`))!.slice(1).map(Number);
  expect(host("escena-b1")[1]).toBeCloseTo(at, 2);
  expect(host("escena-b1-2")[0]).toBeCloseTo(at, 2);
  expect(host("escena-b1-2")[1]).toBeCloseTo(to - from - at, 2);
  expect(files["index.html"]).toContain(`ease:"power3.inOut"},${(at - 0.3).toFixed(3)})`);
});
test("SC0021 avisa si falta una frase de entrada o está desordenada", () => {
  const run = (name: string, ...list: object[]) => { const dir = branded(name, list); return () => build(openProject(dir), dir); };
  const one = step("Uno", "Escribe aquí"), two = step("Dos", "vas a decir");
  expect(run("sin-cue", one, two)).toThrow('B1: falta la "cue" del visual 2');
  expect(run("primero", { ...one, cue: "Escribe" })).toThrow("B1: el primer visual empieza con el bloque");
  expect(run("orden", one, { ...two, cue: "vas a" }, { ...two, cue: "lo que" })).toThrow('la "cue" del visual 3 debe ir después');
});
test("SC0022 avisa si un elemento usa una frase de otro visual", () => {
  const dir = branded("fuera", [step("Uno", "vas a decir"), { ...step("Dos", "vas a decir"), cue: "lo que vas" }]);
  expect(() => build(openProject(dir), dir)).toThrow('B1: la frase "vas a decir" se dice cuando se ve otro visual');
});
const sceneOf = (name: string, template: string, data: object) => {
  const dir = branded(name, { template, data }), { files, segments: [{ timing, from }] } = build(openProject(dir), dir);
  return { scene: files["compositions/escena-b1.html"], time: (word: number) => (timing.times[word] - from).toFixed(3) };
};
test("SC0023 el ciclo une cada paso con el anterior y vuelve al primero", () => {
  const { scene, time } = sceneOf("ciclo", "ciclo", { steps: [{ text: "Pido", cue: "Escribe" }, { text: "Miro", cue: "aquí" }, { text: "Corrijo", cue: "que vas" }], again: "decir" });
  expect(scene).toContain(`tl.fromTo("#escena-b1-arc0",{opacity:0},{opacity:1,duration:.35},${time(1)})`);
  expect(scene).toContain(`tl.fromTo("#escena-b1-arc2",{opacity:0},{opacity:1,duration:.35},${time(6)})`);
  expect(scene).toContain(`tl.to("#escena-b1-on0",{opacity:1,duration:.25},${time(6)})`);
});
test("SC0024 cada elemento de la lista entra al nombrarlo", () => {
  const { scene, time } = sceneOf("lista-b", "lista", { items: [{ text: "Uno", cue: "Escribe" }, { text: "<Dos>", cue: "decir" }] });
  expect(scene).toContain("&lt;Dos&gt;");
  expect(scene).toMatch(new RegExp(`#escena-b1-i1".*,${time(6)}\\);`));
});
test("SC0025 el árbol distingue carpetas y archivos y su nivel", () => {
  const { scene } = sceneOf("arbol", "arbol", { items: [{ text: "specs/", cue: "Escribe" }, { text: "reservas.md", cue: "aquí", depth: 1, strong: true }] });
  const [folder, file] = [...scene.matchAll(/class="(i[^"]*)" id="escena-b1-i\d" style="margin-left:(\d+)px"><svg[^>]*><path d="(M\d+)/g)].map((m) => m.slice(1));
  expect(folder).toEqual(["i", "0", "M20"]);
  expect(file).toEqual(["i st", "68", "M15"]);
});
test("SC0026 el contador avisa al pasar el límite", () => {
  const data = { text: "Vendidos", from: 8, to: 12, limit: 10, limitText: "Plazas: 10", cue: "aquí" };
  const { scene, time } = sceneOf("contador", "contador", data), start = Number(time(1)) + 0.45;
  expect(scene).toContain('{textContent:8},{textContent:12,duration:2.000');
  const over = Number(scene.match(/-alert",\{opacity:0\},\{opacity:1,duration:\.15\},([\d.]+)/)![1]);
  expect(over).toBeCloseTo(start + 1.25, 2);
  expect(sceneOf("sin-aviso", "contador", { ...data, to: 10 }).scene).not.toContain('id="escena-b1-alert"');
});
test("SC0027 las preguntas entran con su frase y se pierden al desplazar el chat", () => {
  const { scene, time } = sceneOf("chat", "chat", { message: { text: "Hazme una app", cue: "Escribe" }, questions: [{ text: "¿Y si está lleno?", cue: "lo que" }], scroll: "decir" });
  expect(scene).toMatch(new RegExp(`#escena-b1-q0".*,${time(2)}\\);`));
  expect(scene).toMatch(new RegExp(`#escena-b1-track",\\{y:0\\},\\{y:-2600.*,${time(6)}\\);`));
});
test("SC0028 la idea resalta sus palabras clave", () => {
  const { scene, time } = sceneOf("idea", "idea", { text: "Sin especificación, decide la IA", highlight: ["decide la IA"], source: "Lección 1", cue: "lo que" });
  expect(scene).toContain("Sin especificación, <b>decide la IA</b>");
  expect(scene).toMatch(new RegExp(`#escena-b1-text".*,${time(2)}\\);`));
});
const PIECES = [{ id: "web", text: "Web", cue: "Escribe", col: 1, row: 1 }, { id: "api", text: "API", cue: "vas a", col: 2, row: 1 }];
test("SC0029 la flecha espera a sus dos piezas", () => {
  const { scene, time } = sceneOf("diagrama", "diagrama", { items: PIECES, arrows: [{ from: "web", to: "api", text: "HTTP" }] });
  expect(scene).toContain(`tl.fromTo("#escena-b1-a0,#escena-b1-t0",{opacity:0},{opacity:1,duration:.35},${(Number(time(4)) + 0.2).toFixed(3)})`);
});
test("SC0029 el texto de una flecha evita a las demás", () => {
  const items = [...PIECES, { id: "bd", text: "BD", cue: "decir", col: 2, row: 2 }, { id: "correo", text: "Correo", cue: "decir", col: 3, row: 2 }];
  const down = { from: "api", to: "bd", text: "SQL" };
  expect(sceneOf("solo", "diagrama", { items, arrows: [down] }).scene).toContain("translate(20px,-50%)");
  expect(sceneOf("dos", "diagrama", { items, arrows: [down, { from: "api", to: "correo" }] }).scene).toContain("translate(calc(-100% - 20px),-50%)");
});
test("SC0029 avisa si el diagrama no se puede dibujar", () => {
  const bad = (name: string, data: object) => () => sceneOf(name, "diagrama", data);
  expect(bad("falta", { items: PIECES, arrows: [{ from: "web", to: "bd" }] })).toThrow('la pieza "bd", que no existe');
  expect(bad("sitio", { items: [PIECES[0], { ...PIECES[1], col: 1 }] })).toThrow('"api" repite');
  expect(bad("fuera-d", { items: [{ ...PIECES[0], col: 4 }] })).toThrow('"col" va de 1 a 3');
});
test("SC0030 las líneas que siguen se recolocan y las nuevas entran resaltadas", () => {
  const { scene } = sceneOf("cambio", "cambio", { file: "a.ts", before: "uno\ndos\ntres", after: "uno\nnuevo\notro\ntres", cue: "aquí" });
  const rows = [...scene.matchAll(/<div class="(r[^"]*)" id="escena-b1-r\d">(?:<i>.<\/i>)?([^<]*)/g)].map((m) => [m[1], m[2]]);
  expect(rows).toEqual([["r", "uno"], ["r old", "dos"], ["r new", "nuevo"], ["r new", "otro"], ["r", "tres"]]);
  expect(scene).toContain('"#escena-b1-r4",{y:120},{y:180');
  expect(() => sceneOf("largo", "cambio", { file: "a", before: "x\n".repeat(11), after: "x", cue: "aquí" })).toThrow("10 líneas");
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
test("B4 lee archivos guardados en Windows con BOM y CRLF", () => {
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
