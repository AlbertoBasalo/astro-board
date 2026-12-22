// Formato de proyecto en disco: proyecto.json, piezas, toma y archivos generados.
import { copyFileSync, existsSync, linkSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { version } from "../package.json";
import { compose, type Visuals } from "./compose.ts";
import { parseScript } from "./script.ts";
import { fontName, loadTheme, logoName, readText } from "./theme.ts";
import { align, estimate, parseSrt } from "./timing.ts";

export type Project = { dir: string; name: string; version: string };
const NAME = /^[\p{Ll}\p{N}]+(?:[.-][\p{Ll}\p{N}]+)*$/u;
const json = (path: string) => {
  try { return JSON.parse(readText(path)); }
  catch (error) { throw new Error(`${basename(path)} no se puede leer: ${(error as Error).message}`); }
};

export function openProject(from: string): Project {
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    const file = join(dir, "proyecto.json");
    if (existsSync(file)) {
      const data = json(file);
      if (!data.name || !data.astroboard) throw new Error('proyecto.json necesita "name" y "astroboard"');
      return { dir, name: data.name, version: data.astroboard };
    }
    if (dirname(dir) === dir) throw new Error("No estás dentro de un proyecto de AstroBoard (falta proyecto.json)");
  }
}

export const isPiece = (dir: string) => existsSync(join(dir, "guion.md"));

export function findPiece(project: Project, from: string, wanted?: string): string {
  if (wanted) {
    const dir = [resolve(from, wanted), join(project.dir, wanted)].find(isPiece);
    if (!dir) throw new Error(`No existe la pieza "${wanted}". Hay: ${pieces(project).join(", ") || "ninguna"}`);
    if (relative(project.dir, dir).startsWith("..")) throw new Error(`La pieza "${wanted}" está fuera del proyecto`);
    return dir;
  }
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    if (isPiece(dir)) return dir;
    if (dir === project.dir) throw new Error(`Indica la pieza. Hay: ${pieces(project).join(", ") || "ninguna"}`);
  }
}

export const pieces = (project: Project) =>
  isPiece(project.dir) ? [project.name]
    : readdirSync(project.dir).filter((name) => isPiece(join(project.dir, name))).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));

const write = (path: string, text: string) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text, { flag: "wx" }); };

export function createPiece(dir: string, name: string) {
  if (isPiece(dir)) throw new Error(`Ya existe la pieza ${name}`);
  write(join(dir, "guion.md"), `# ${name}\n\n## B1. Gancho\n\n**Voz:**\nEscribe aquí lo que vas a decir.\n\n**Visual:**\n- Describe lo que se ve.\n`);
  write(join(dir, "visuales.json"), `{\n  "B1": {\n    "layout": "completo",\n    "template": "titulo",\n    "data": { "lines": [{ "text": "Primer título", "cue": "Escribe aquí" }] }\n  }\n}\n`);
  write(join(dir, "toma", ".gitkeep"), "");
}

export function createProject(parent: string, kind: "video" | "curso", name: string): string {
  if (!NAME.test(name)) throw new Error("El nombre solo admite minúsculas, números, puntos y guiones");
  const dir = join(parent, name);
  if (existsSync(dir)) throw new Error(`Ya existe la carpeta ${name}`);
  write(join(dir, "proyecto.json"), JSON.stringify({ name, astroboard: version }, null, 2) + "\n");
  write(join(dir, ".gitignore"), ".astroboard/\nvideos/\n**/toma/*\n!**/toma/.gitkeep\n");
  write(join(dir, ".gitattributes"), "* text=auto eol=lf\n");
  write(join(dir, "AGENTS.md"), projectGuide(name));
  write(join(dir, "CLAUDE.md"), "@AGENTS.md\n");
  if (kind === "video") createPiece(dir, name);
  return dir;
}

export function addPiece(project: Project, name: string): string {
  if (isPiece(project.dir)) throw new Error("Este proyecto es un vídeo suelto. Crea un curso para tener varias piezas");
  if (!NAME.test(name)) throw new Error("El nombre solo admite minúsculas, números, puntos y guiones");
  const dir = join(project.dir, name);
  createPiece(dir, name);
  return dir;
}

export type BuildOptions = { only?: string[]; subtitles?: boolean };

export function build(project: Project, dir: string, options: BuildOptions = {}) {
  const blocks = parseScript(readText(join(dir, "guion.md")));
  const visuals: Visuals = existsSync(join(dir, "visuales.json")) ? json(join(dir, "visuales.json")) : {};
  const video = take(dir, /\.(mp4|mov)$/i, "vídeo"), srt = take(dir, /\.srt$/i, "SRT");
  if (video && !srt) throw new Error("Hay un vídeo en toma/ pero falta su SRT");
  const transcript = srt && parseSrt(readText(srt));
  const timings = transcript ? align(blocks, transcript) : estimate(blocks);
  const total = video ? seconds(video) : transcript ? transcript.end + 0.5 : timings.at(-1)!.times.at(-1)! + 1.5;
  if (transcript && transcript.end > total + 1) throw new Error("El SRT dura más que el vídeo. ¿Son de la misma toma?");
  const name = dir === project.dir ? project.name : basename(dir);
  const theme = loadTheme(project.dir);
  const result = compose({ name, blocks, timings, visuals, theme, total, hasTake: !!video, ...options });

  const out = join(project.dir, ".astroboard", name), assets = join(out, "assets");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(assets, "fonts"), { recursive: true });
  for (const [file, text] of Object.entries(result.files)) write(join(out, file), text);
  copyFileSync(join(dirname(Bun.resolveSync("gsap/package.json", import.meta.dir)), "dist/gsap.min.js"), join(assets, "gsap.min.js"));
  theme.fontFiles.forEach((font, i) => copyFileSync(font.file, join(assets, "fonts", fontName(font, i))));
  if (theme.logo) copyFileSync(theme.logo, join(assets, logoName(theme.logo)));
  if (video) try { linkSync(video, join(assets, "toma.mp4")); } catch { copyFileSync(video, join(assets, "toma.mp4")); }
  return { ...result, out, name, source: srt ? ("srt" as const) : ("estimado" as const), visuals };
}

function take(dir: string, type: RegExp, label: string) {
  const folder = join(dir, "toma");
  const found = existsSync(folder) ? readdirSync(folder).filter((file) => type.test(file)) : [];
  if (found.length > 1) throw new Error(`Hay más de un ${label} en toma/: ${found.join(", ")}`);
  return found[0] && join(folder, found[0]);
}

function seconds(video: string) {
  if (!Bun.which("ffprobe")) throw new Error("Falta FFmpeg. En Windows: winget install Gyan.FFmpeg");
  const probe = Bun.spawnSync(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]);
  const value = Number(probe.stdout.toString().trim());
  if (!value) throw new Error(`No se puede leer la duración de ${basename(video)}`);
  return value;
}

const projectGuide = (name: string) => `# ${name} — Instrucciones para agentes

> Contenido en vídeo que se genera con AstroBoard.

- El guion (\`guion.md\`) manda. No cambies la voz sin la aprobación de Alberto.
- Cada \`cue\` de \`visuales.json\` es una frase literal de la voz de su bloque. Si cambias la voz, revisa los \`cue\`.
- Usa las plantillas \`titulo\`, \`codigo\`, \`flujo\`, \`comparacion\`, \`rotulo\`, \`cierre\`, \`ciclo\`, \`lista\`, \`arbol\`, \`contador\`, \`chat\`, \`idea\`, \`diagrama\` y \`cambio\`. Los planos son \`completo\` y \`recuadro\`.
- Un bloque admite una lista de visuales. Se ve uno cada vez y, desde el segundo, cada uno lleva su \`cue\`.
- La marca del cliente va en \`tema.json\`, en la raíz del proyecto.
- El vídeo cortado y su SRT van en \`toma/\`. No se suben a Git.
- No edites \`.astroboard/\` ni \`videos/\`. Se generan.
- Ejecuta \`astroboard comprobar\` y mira varios fotogramas antes de dar un vídeo por bueno.
`;
