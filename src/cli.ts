#!/usr/bin/env bun
import { mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { version } from "../package.json";
import { visualsOf } from "./compose.ts";
import { addPiece, build, createProject, findPiece, openProject, pieces } from "./project.ts";

const HELP = `AstroBoard ${version}

  astroboard nuevo video <nombre>   crea un proyecto con un solo vídeo
  astroboard nuevo curso <nombre>   crea un proyecto para varias piezas
  astroboard pieza <nombre>         añade una pieza al curso
  astroboard lista                  muestra las piezas del proyecto
  astroboard ver [pieza]            abre la vista previa en el navegador
  astroboard comprobar [pieza]      busca errores de montaje, textos cortados y contraste
  astroboard generar [pieza]        crea el vídeo en videos/

  --bloques B5,B6   limita el vídeo a esos bloques
  --subtitulos      añade los subtítulos al vídeo`;

async function hyperframes(...args: string[]) {
  const cli = join(dirname(Bun.resolveSync("hyperframes/package.json", import.meta.dir)), "bin/hyperframes.mjs");
  const child = Bun.spawn([process.execPath, cli, ...args], {
    stdio: ["inherit", "inherit", "inherit"],
    // Con Bun en Windows, el proceso que HyperFrames reutiliza en "check" pierde el informe.
    env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", HYPERFRAMES_NO_WARM_CHECK: "1" },
  });
  if (await child.exited) throw new Error(`HyperFrames ha fallado al ejecutar "${args[0]}"`);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { bloques: { type: "string" }, subtitulos: { type: "boolean" }, ayuda: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" } },
  });
  const [command, first, second] = positionals, here = process.cwd();
  if (values.version) return console.log(version);
  if (!command || values.ayuda) return console.log(HELP);

  if (command === "nuevo") {
    if ((first !== "video" && first !== "curso") || !second) throw new Error("Uso: astroboard nuevo video|curso <nombre>");
    return console.log(`Creado ${relative(here, createProject(here, first, second))}`);
  }
  if (!["pieza", "lista", "ver", "comprobar", "generar"].includes(command)) throw new Error(`No existe la orden "${command}"\n\n${HELP}`);

  const project = openProject(here);
  if (project.version !== version)
    console.warn(`Aviso: el proyecto usa AstroBoard ${project.version} y tienes la ${version}. Revisa el resultado y actualiza proyecto.json.`);
  if (command === "lista") return console.log(pieces(project).join("\n") || "Sin piezas");
  if (command === "pieza") {
    if (!first) throw new Error("Uso: astroboard pieza <nombre>");
    return console.log(`Creada ${relative(here, addPiece(project, first))}`);
  }

  const result = build(project, findPiece(project, here, first), {
    only: values.bloques?.split(",").map((id) => id.trim().toUpperCase()), subtitles: values.subtitulos,
  });
  console.log(`${result.name} · ${result.duration.toFixed(1)} s · tiempos ${result.source === "srt" ? "del SRT" : "estimados, sin toma"}`);
  for (const { block, timing, at } of result.segments) {
    const match = timing.match === undefined ? "" : ` · coincide ${Math.round(timing.match * 100)} %${timing.match < 0.6 ? " · REVISAR" : ""}`;
    console.log(`  ${block.id.padEnd(4)}${at.toFixed(1).padStart(6)} s  ${visualsOf(result.visuals, block.id).map(({ template }) => template).join(" → ") || "sin visual"}${match}`);
  }
  if (command === "ver") return hyperframes("preview", result.out);
  if (command === "comprobar") return hyperframes("check", result.out);
  if (!Bun.which("ffmpeg")) throw new Error("Falta FFmpeg. En Windows: winget install Gyan.FFmpeg");
  const file = join(project.dir, "videos", `${result.name}${values.bloques ? "-muestra" : ""}.mp4`);
  mkdirSync(dirname(file), { recursive: true });
  await hyperframes("render", result.out, "-o", file, "--quiet");
  console.log(`Vídeo: ${relative(here, file)}`);
}

main().catch((error: Error) => { console.error(`Error: ${error.message}`); process.exit(1); });
