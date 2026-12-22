import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { version } from "../package.json";
import { createProject } from "../src/project.ts";

let home: string;
beforeEach(() => { home = mkdtempSync(join(tmpdir(), "astroboard-")); });
afterEach(() => rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));

const run = async (cwd: string, ...command: string[]) => {
  const child = Bun.spawn(command, { cwd, stdin: "ignore", stdout: "pipe", stderr: "pipe" });
  const [out, err] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text()]);
  return { code: await child.exited, out, err };
};
const astroboard = (cwd: string, ...args: string[]) => run(cwd, process.execPath, join(import.meta.dir, "../src/cli.ts"), ...args);

test("SC0014 avisa si el proyecto es de otra versión y continúa", async () => {
  const dir = createProject(home, "video", "antiguo"), file = join(dir, "proyecto.json");
  expect((await astroboard(dir, "lista")).err).toBe("");
  writeFileSync(file, readFileSync(file, "utf8").replace(version, "0.0.1"));
  const { code, out, err } = await astroboard(dir, "lista");
  expect(err).toContain(`usa AstroBoard 0.0.1 y tienes la ${version}`);
  expect([code, out.trim()]).toEqual([0, "antiguo"]);
});

// Necesita FFmpeg y el navegador de HyperFrames, como el propio programa.
test("SC0012 genera un MP4 de 1920 × 1080 con el sonido de la toma", async () => {
  const dir = createProject(home, "video", "toma"), take = join(dir, "toma/toma.mp4");
  writeFileSync(join(dir, "toma/toma.srt"), "1\n00:00:00,200 --> 00:00:01,400\nEscribe aquí lo que vas a decir.\n");
  const made = await run(dir, "ffmpeg", "-v", "error", "-f", "lavfi", "-i", "testsrc=s=1280x720:r=30:d=2", "-f", "lavfi", "-i", "sine=440:d=2", "-pix_fmt", "yuv420p", "-shortest", take);
  expect(made.err).toBe("");
  const { code, err } = await astroboard(dir, "generar");
  expect(code, err).toBe(0);
  const probe = await run(dir, "ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height", "-show_entries", "format=duration", "-of", "json", "videos/toma.mp4");
  const { streams, format } = JSON.parse(probe.out);
  expect(streams.find((s: any) => s.codec_type === "video")).toMatchObject({ width: 1920, height: 1080 });
  expect(streams.some((s: any) => s.codec_type === "audio")).toBe(true);
  expect(Number(format.duration)).toBeCloseTo(2, 0);
  const volume = await run(dir, "ffmpeg", "-hide_banner", "-i", "videos/toma.mp4", "-af", "volumedetect", "-vn", "-f", "null", "-");
  expect(Number(volume.err.match(/mean_volume: (-?[\d.]+)/)![1])).toBeGreaterThan(-60);
}, 90_000);
