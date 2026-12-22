// Lee guion.md: bloques "## B1. Título" con su voz entre **Voz:** y **Visual:**.
export type Block = { id: string; title: string; words: string[] };

export const tokens = (text: string) =>
  text.trim().split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));

export const normalize = (word: string) =>
  word.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

export function parseScript(markdown: string): Block[] {
  const blocks = markdown.replace(/\r/g, "").split(/^## (?=B\d+\.)/m).slice(1).map((part) => {
    const [, id, title] = part.match(/^(B\d+)\.\s*(.*)/)!;
    const voice = part.match(/\*\*Voz:\*\*\s*([\s\S]*?)\n\s*\*\*Visual:\*\*/)?.[1];
    if (!voice || !tokens(voice).length) throw new Error(`${id}: falta la voz entre **Voz:** y **Visual:**`);
    return { id, title: title.trim(), words: tokens(voice) };
  });
  if (!blocks.length) throw new Error('El guion no tiene bloques. Empieza cada uno con "## B1. Título"');
  const repeated = blocks.find((block, i) => blocks.findIndex((other) => other.id === block.id) !== i);
  if (repeated) throw new Error(`El bloque ${repeated.id} está repetido`);
  return blocks;
}

/** Posición de la primera palabra de la frase dentro de la voz del bloque, entre las palabras from y to. */
export function findCue(block: Block, phrase: string, from = 0, to = block.words.length): number {
  const voice = block.words.map(normalize);
  const cue = tokens(phrase).map(normalize);
  const at = cue.length ? voice.findIndex((_, i) => i >= from && i < to && cue.every((word, j) => voice[i + j] === word)) : -1;
  if (at < 0 && (from > 0 || to < voice.length)) {
    findCue(block, phrase);
    throw new Error(`${block.id}: la frase "${phrase}" se dice cuando se ve otro visual`);
  }
  if (at < 0) throw new Error(`${block.id}: la frase "${phrase}" no está en la voz del guion`);
  return at;
}
