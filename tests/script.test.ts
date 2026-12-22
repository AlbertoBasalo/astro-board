import { expect, test } from "bun:test";
import { findCue, parseScript } from "../src/script.ts";

const script = `# Prueba\n\n## B1. Uno\n\n**Voz:**\n¿Qué pasa si está lleno? Nada.\n\n**Visual:**\n- x\n\n## B2. Dos\n\n**Voz:**\nOtra frase.\n\n**Visual:**\n- y\n`;

test("SC0003 lee los bloques y su voz", () => {
  const blocks = parseScript(script);
  expect(blocks.map((b) => b.id)).toEqual(["B1", "B2"]);
  expect(blocks[0].words).toEqual(["¿Qué", "pasa", "si", "está", "lleno?", "Nada."]);
});
test("SC0003 acepta finales de línea de Windows", () =>
  expect(parseScript(script.replace(/\n/g, "\r\n"))[0].words).toHaveLength(6));
test("SC0008 encuentra la frase sin tildes ni signos", () => expect(findCue(parseScript(script)[0], "esta lleno")).toBe(3));
test("SC0009 avisa si la frase no está en la voz", () =>
  expect(() => findCue(parseScript(script)[1], "no existe")).toThrow('B2: la frase "no existe"'));
test("SC0009 avisa si falta la voz o se repite un bloque", () => {
  expect(() => parseScript("## B1. Uno\n\nTexto\n")).toThrow("B1: falta la voz");
  expect(() => parseScript(script.replace("B2", "B1"))).toThrow("B1 está repetido");
});
