// Tema por defecto más los cambios del proyecto (tema.json).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const COLORS = ["bg", "surface", "line", "text", "muted", "accent", "ok"] as const;
type Color = (typeof COLORS)[number];
export type FontFile = { family: string; file: string; weight?: string };
export type Theme = Record<Color, string> & { font: string; mono: string; fontFiles: FontFile[] };

/** Lee texto sin la marca BOM que añaden algunos programas de Windows. */
export const readText = (path: string) => readFileSync(path, "utf8").replace(/^\uFEFF/, "");

const DEFAULT = join(import.meta.dir, "../theme/default.json");

export function loadTheme(projectDir: string, file = DEFAULT): Theme {
  const read = (path: string): Partial<Theme> => {
    const theme = JSON.parse(readText(path));
    if (theme.fontFiles)
      theme.fontFiles = theme.fontFiles.map((font: FontFile) => ({ ...font, file: join(dirname(path), font.file) }));
    return theme;
  };
  const own = join(projectDir, "tema.json");
  const theme = { fontFiles: [], ...read(file), ...(existsSync(own) ? read(own) : {}) } as Theme;
  for (const color of COLORS)
    if (!/^#[0-9a-f]{6}$/i.test(theme[color] ?? "")) throw new Error(`Tema: "${color}" debe ser un color #rrggbb`);
  for (const font of theme.fontFiles)
    if (!existsSync(font.file)) throw new Error(`Tema: no existe la tipografía ${font.file}`);
  return theme;
}

export const themeVars = (theme: Theme) =>
  [...COLORS.map((color) => `--${color}:${theme[color]}`), `--mono:"${theme.mono}"`].join(";");

export const fontFaces = (theme: Theme) =>
  theme.fontFiles.map((font, i) =>
    `@font-face{font-family:"${font.family}";src:url("assets/fonts/${fontName(font, i)}");font-weight:${font.weight ?? "100 900"}}`,
  ).join("\n");

export const fontName = (font: FontFile, i: number) => `f${i}.${font.file.split(".").at(-1)}`;
