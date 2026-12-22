import { expect, test } from "bun:test";
import { findCue, parseScript, type Block } from "../src/script.ts";
import { align, estimate, parseSrt } from "../src/timing.ts";

const block = (id: string, voice: string): Block => ({ id, title: id, words: voice.split(" ") });
const blocks = [
  block("B1", "Una especificación no tiene por qué ser larga. Mira esta de aquí."),
  block("B2", "Si no quedan plazas, el sistema rechaza la reserva y avisa al cliente."),
];
const stamp = (t: number) => new Date(t * 1000).toISOString().slice(11, 23).replace(".", ",");
const srt = (cues: [number, number, string][]) => cues.map(([a, b, t], i) => `${i + 1}\n${stamp(a)} --> ${stamp(b)}\n${t}\n`).join("\n");

test("SC0006 toma los tiempos del SRT", () => {
  const said = parseSrt(srt([[1, 4, "Una especificación no tiene por qué ser larga."], [5, 6, "Mira esta de aquí."], [8, 11, "Si no quedan plazas, el sistema rechaza la reserva"], [11, 12, "y avisa al cliente."]]));
  const [one, two] = align(blocks, said);
  expect(one.times[findCue(blocks[0], "Mira esta")]).toBeCloseTo(5);
  expect(two.start).toBeCloseTo(8);
  expect([one.match, two.match]).toEqual([1, 1]);
});
test("SC0007 tolera frases cambiadas al hablar", () => {
  const said = parseSrt(srt([[1, 4, "Bueno, una spec no tiene que ser larga, ojo."], [5, 7, "Fijaos, mira esta de aquí."], [9, 10, "Pues si no quedan plazas,"], [10, 13, "el sistema rechaza la reserva y avisa al cliente."]]));
  const [one, two] = align(blocks, said);
  expect(one.times[findCue(blocks[0], "Mira esta")]).toBeWithin(5, 6);
  expect(two.times[findCue(blocks[1], "el sistema rechaza")]).toBeCloseTo(10);
  expect(one.match!).toBeLessThan(1);
});
test("SC0010 rechaza un SRT de otro vídeo", () =>
  expect(() => align(blocks, parseSrt(srt([[0, 3, "Hola, hoy hablamos de jardines y flores"]])))).toThrow("no corresponde"));
test("SC0005 estima tiempos crecientes sin toma", () => {
  const all = estimate(blocks).flatMap((t) => t.times);
  expect(all).toEqual([...all].sort((a, b) => a - b));
});
test("S0002R1 sitúa cada palabra a menos de 0,3 s con una toma larga", () => {
  const words = Array.from({ length: 1400 }, (_, i) => `palabra${i % 37}x${i % 11}${i % 9 === 8 ? "." : ""}`);
  let clock = 0;
  const real: number[] = [], cues: [number, number, string][] = [];
  for (let i = 0; i < words.length; i += 9) {
    const start = clock, part = words.slice(i, i + 9);
    for (const word of part) { real.push(clock); clock += 0.05 + word.length * 0.05; }
    cues.push([start, clock, part.join(" ")]);
    clock += 0.4;
  }
  const [{ times }] = align([{ id: "B1", title: "", words }], parseSrt(srt(cues)));
  expect(Math.max(...times.map((t, i) => Math.abs(t - real[i])))).toBeLessThan(0.3);
});
