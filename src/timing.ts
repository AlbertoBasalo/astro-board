// Da un tiempo a cada palabra del guion: del SRT si hay toma, estimado si no la hay.
import { normalize, tokens, type Block } from "./script.ts";

export type Timing = { start: number; times: number[]; match?: number };
export type Transcript = { words: { word: string; at: number }[]; end: number };

const WORD = 60 / 145;

export function estimate(blocks: Block[]): Timing[] {
  let clock = 0.5;
  return blocks.map((block) => {
    const start = clock;
    const times = block.words.map((word) => {
      const at = clock;
      clock += WORD - 0.06 + (/[.?!]$/.test(word) ? 0.35 : /[,:;]$/.test(word) ? 0.12 : 0);
      return at;
    });
    clock += 1;
    return { start, times };
  });
}

export function parseSrt(srt: string): Transcript {
  const seconds = (text: string) => {
    const [h, m, s] = text.replace(",", ".").split(":").map(Number);
    return h * 3600 + m * 60 + s;
  };
  const words: Transcript["words"] = [];
  let end = 0;
  const cues = srt.replace(/\r/g, "").matchAll(
    /(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)[^\n]*\n([\s\S]*?)(?=\n\s*\n|\s*$)/g,
  );
  for (const [, from, to, text] of cues) {
    const a = seconds(from), b = seconds(to);
    const said = tokens(text.replace(/<[^>]+>/g, ""));
    const total = said.reduce((sum, word) => sum + word.length + 1, 0);
    let done = 0;
    for (const word of said) {
      words.push({ word, at: a + ((b - a) * done) / total });
      done += word.length + 1;
    }
    end = Math.max(end, b);
  }
  if (!words.length) throw new Error("El SRT no contiene texto con tiempos");
  return { words, end };
}

/** Alinea guion y transcripción aunque se cambien palabras al hablar. */
export function align(blocks: Block[], transcript: Transcript): Timing[] {
  const script = blocks.flatMap((block) => block.words.map(normalize));
  const said = transcript.words.map(({ word }) => normalize(word));
  const n = script.length, m = said.length, width = m + 1;
  const best = new Int32Array((n + 1) * width);
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      best[i * width + j] = script[i - 1] === said[j - 1]
        ? best[(i - 1) * width + j - 1] + 1
        : Math.max(best[(i - 1) * width + j], best[i * width + j - 1]);

  const found: (number | null)[] = new Array(n).fill(null);
  for (let i = n, j = m; i && j; ) {
    if (script[i - 1] === said[j - 1]) found[--i] = transcript.words[--j].at;
    else if (best[(i - 1) * width + j] >= best[i * width + j - 1]) i--;
    else j--;
  }
  const known = found.flatMap((at, i) => (at === null ? [] : [i]));
  if (known.length < n * 0.3) throw new Error("El SRT no corresponde a este guion");

  const filled = found.map((at, i) => {
    if (at !== null) return at;
    const before = known.findLast((k) => k < i), after = known.find((k) => k > i);
    if (before === undefined) return found[after!]!;
    if (after === undefined) return found[before]!;
    return found[before]! + ((found[after]! - found[before]!) * (i - before)) / (after - before);
  });
  let from = 0;
  return blocks.map((block) => {
    const to = from + block.words.length;
    const times = filled.slice(from, to);
    const match = found.slice(from, to).filter((at) => at !== null).length / block.words.length;
    from = to;
    return { start: times[0], times, match };
  });
}
