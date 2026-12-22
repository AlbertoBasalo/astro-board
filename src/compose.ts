// Monta la composición de HyperFrames: página raíz, toma, escenas y subtítulos.
import { findCue, type Block } from "./script.ts";
import { escapeHtml, render } from "./templates.ts";
import { fontFaces, logoName, themeVars, type Theme } from "./theme.ts";
import type { Timing } from "./timing.ts";

export type Layout = "completo" | "recuadro";
export type Visual = { layout?: Layout; template: string; data: unknown; cue?: string };
export type Visuals = Record<string, Visual | Visual[]>;
export type Segment = { block: Block; timing: Timing; from: number; to: number; at: number };
type Input = {
  name: string; blocks: Block[]; timings: Timing[]; visuals: Visuals;
  theme: Theme; total: number; hasTake: boolean; only?: string[]; subtitles?: boolean;
};

const LEAD = 0.35;
const s = (n: number) => n.toFixed(3);
const CAMERA: Record<Layout, string> = {
  completo: '{x:0,y:0,scale:1,clipPath:"inset(0% 0% 0% 0% round 0px)"',
  recuadro: '{x:1445,y:588,scale:.4,clipPath:"inset(0% 46% 0% 4% round 36px)"',
};
const silhouette = ({ surface, line }: Theme) => `<svg viewBox="0 0 1920 1080" width="1920" height="1080" data-layout-allow-overflow><rect width="1920" height="1080" fill="${surface}"/><circle cx="560" cy="420" r="150" fill="${line}"/><path d="M230 1080 C230 780 380 650 560 650 C740 650 890 780 890 1080 Z" fill="${line}"/></svg>`;

export function cut(blocks: Block[], timings: Timing[], total: number, only?: string[]): Segment[] {
  const missing = only?.find((id) => !blocks.some((block) => block.id === id));
  if (missing) throw new Error(`No existe el bloque ${missing}`);
  let clock = 0;
  return blocks
    .map((block, i) => ({
      block, timing: timings[i],
      from: i === 0 ? 0 : Math.max(0, timings[i].start - LEAD),
      to: i + 1 < blocks.length ? timings[i + 1].start - LEAD : total,
    }))
    .filter(({ block }) => !only || only.includes(block.id))
    .map((segment) => {
      const at = clock;
      clock += segment.to - segment.from;
      return { ...segment, at };
    });
}

export const visualsOf = (visuals: Visuals, id: string): Visual[] => [visuals[id] ?? []].flat();

/** Palabra en la que empieza cada visual de un bloque. El primero empieza con el bloque. */
function starts(block: Block, list: Visual[]): number[] {
  const words = list.map(({ cue }, i) => {
    if (i === 0 && cue) throw new Error(`${block.id}: el primer visual empieza con el bloque. Quita su "cue"`);
    if (i > 0 && !cue) throw new Error(`${block.id}: falta la "cue" del visual ${i + 1}`);
    return i === 0 ? 0 : findCue(block, cue!);
  });
  const wrong = words.findIndex((word, i) => i > 0 && word <= words[i - 1]);
  if (wrong > 0) throw new Error(`${block.id}: la "cue" del visual ${wrong + 1} debe ir después de la del visual ${wrong}`);
  return words;
}

export function compose(input: Input) {
  const { name, theme, visuals, blocks } = input;
  const orphan = Object.keys(visuals).find((id) => !blocks.some((block) => block.id === id));
  if (orphan) throw new Error(`visuales.json: el bloque ${orphan} no está en el guion`);
  const segments = cut(blocks, input.timings, input.total, input.only);
  const duration = segments.reduce((sum, segment) => sum + segment.to - segment.from, 0);
  const files: Record<string, string> = {};
  const hosts: string[] = [], moves: string[] = [];
  let current: Layout | null = null;

  const move = (layout: Layout, at: number) => {
    if (layout !== current)
      moves.push(current === null
        ? `tl.set("#cam",${CAMERA[layout]}},0);`
        : `tl.to("#cam",${CAMERA[layout]},duration:.6,ease:"power3.inOut"},${s(Math.max(0, at - 0.3))});`);
    current = layout;
  };

  for (const { block, timing, from, to, at } of segments) {
    const list = visualsOf(visuals, block.id), words = starts(block, list);
    if (!list.length) move("completo", at);
    list.forEach((visual, i) => {
      const layout = visual.layout ?? "completo", last = i === list.length - 1;
      if (!Object.hasOwn(CAMERA, layout)) throw new Error(`${block.id}: el plano debe ser "completo" o "recuadro"`);
      const start = i === 0 ? from : timing.times[words[i]], length = (last ? to : timing.times[words[i + 1]]) - start;
      const id = `escena-${block.id.toLowerCase()}${i ? `-${i + 1}` : ""}`;
      const cue = (phrase: string) => Math.max(0, timing.times[findCue(block, phrase, words[i], words[i + 1])] - start);
      const scene = render(visual.template, id, visual.data, cue, theme.logo && `assets/${logoName(theme.logo)}`);
      if (length <= 0) return; // La toma no contiene esa parte de la voz.
      move(layout, at + start - from);
      files[`compositions/${id}.html`] = `<template><style>
${fontFaces(theme)}
#root{position:absolute;inset:0;${themeVars(theme)};color:var(--text);font-family:"${theme.font}"}
${scene.css}
</style><div id="root" data-composition-id="${id}" data-width="1920" data-height="1080"><div id="${id}">${scene.html}</div></div>
<script>
const tl=gsap.timeline({paused:true});
${scene.js}
tl.to("#${id}",{opacity:0,duration:.3,ease:"power2.in"},${s(Math.max(0, length - 0.35))});
window.__timelines["${id}"]=tl;
</script></template>`;
      hosts.push(`<div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-track-kind="graphics" data-start="${s(at + start - from)}" data-duration="${s(length)}" data-track-index="2" data-width="1920" data-height="1080" style="z-index:3"></div>`);
    });
  }

  files["index.html"] = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escapeHtml(name)}</title><script src="assets/gsap.min.js"></script><style>
${fontFaces(theme)}
html,body{margin:0;background:${theme.bg}}
#root{position:relative;width:1920px;height:1080px;overflow:hidden;font-family:"${theme.font}"}
#fill{position:absolute;inset:0;background:${theme.bg}}
#cam{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;z-index:2}
#cam video{position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover}
.cap{position:absolute;left:460px;top:950px;width:1000px;text-align:center;z-index:5}
.cap span{display:inline-block;background:rgba(0,0,0,.72);color:#fff;font-size:36px;line-height:1.3;text-wrap:balance;padding:8px 22px;border-radius:8px}
</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${s(duration)}" data-width="1920" data-height="1080" data-fps="30">
<div id="fill"></div><div id="cam">${input.hasTake ? takes(segments) : silhouette(theme)}</div>
${hosts.join("\n")}
${input.subtitles ? subtitles(segments) : ""}
</div><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});
${moves.join("\n")}
window.__timelines["main"]=tl;</script></body></html>`;
  return { files, segments, duration };
}

function takes(segments: Segment[]) {
  const runs: { from: number; to: number; at: number }[] = [];
  for (const { from, to, at } of segments) {
    const last = runs.at(-1);
    if (last && Math.abs(last.to - from) < 1e-6) last.to = to;
    else runs.push({ from, to, at });
  }
  return runs.map(({ from, to, at }, i) =>
    `<video id="toma${i}" class="clip" src="assets/toma.mp4" playsinline data-has-audio="true" data-start="${s(at)}" data-duration="${s(to - from)}" data-media-start="${s(from)}" data-track-index="0"></video>`).join("");
}

function subtitles(segments: Segment[]) {
  const lines: string[] = [];
  for (const { block, timing, from, to, at } of segments) {
    let first = 0;
    block.words.forEach((word, i) => {
      const size = i - first + 1, last = i === block.words.length - 1;
      if (!last && size < 8 && !/[.?!:]$/.test(word) && !(/,$/.test(word) && size > 3)) return;
      const start = at + timing.times[first] - from;
      const end = at + (last ? Math.min(to - 0.05, timing.times[i] + 0.7) : timing.times[i + 1]) - from;
      if (end > start)
        lines.push(`<div id="cap${lines.length}" class="clip cap" data-start="${s(start)}" data-duration="${s(end - start)}" data-track-index="3" data-track-kind="captions"><span>${escapeHtml(block.words.slice(first, i + 1).join(" "))}</span></div>`);
      first = i + 1;
    });
  }
  return lines.join("\n");
}
