// Tema por defecto más los cambios del proyecto (tema.json).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const COLORS = ["bg", "surface", "line", "text", "muted", "accent", "ok", "warning"] as const;
type Color = (typeof COLORS)[number];
export type FontFile = { family: string; file: string; weight?: string; range?: string };
export type Theme = Record<Color, string> & { font: string; mono: string; title: string; logo?: string; fontFiles: FontFile[] };

/** Lee texto sin la marca BOM que añaden algunos programas de Windows. */
export const readText = (path: string) => readFileSync(path, "utf8").replace(/^\uFEFF/, "");

const DEFAULT = join(import.meta.dir, "../theme/default.json");

export function loadTheme(projectDir: string, file = DEFAULT): Theme {
  const read = (path: string): Partial<Theme> => {
    const theme = JSON.parse(readText(path));
    if (theme.fontFiles)
      theme.fontFiles = theme.fontFiles.map((font: FontFile) => ({ ...font, file: join(dirname(path), font.file) }));
    if (theme.logo) theme.logo = join(dirname(path), theme.logo);
    return theme;
  };
  const own = join(projectDir, "tema.json");
  const base = read(file), changes = existsSync(own) ? read(own) : {};
  const theme = { ...base, ...changes } as Theme;
  // La marca de un cliente no hereda la tipografía de títulos de Alberto.
  theme.title = changes.title ?? changes.font ?? base.title ?? theme.font;
  theme.logo = existsSync(own) ? changes.logo : base.logo;
  const added = changes.fontFiles ?? [], used = [theme.font, theme.mono, theme.title];
  theme.fontFiles = [...(base.fontFiles ?? []).filter(({ family }) => used.includes(family) && !added.some((font) => font.family === family)), ...added];
  for (const color of COLORS)
    if (!/^#[0-9a-f]{6}$/i.test(theme[color] ?? "")) throw new Error(`Tema: "${color}" debe ser un color #rrggbb`);
  for (const font of theme.fontFiles)
    if (!existsSync(font.file)) throw new Error(`Tema: no existe la tipografía ${font.file}`);
  if (theme.logo && !/\.(svg|png)$/i.test(theme.logo)) throw new Error('Tema: "logo" debe ser un archivo .svg o .png');
  if (theme.logo && !existsSync(theme.logo)) throw new Error(`Tema: no existe el logo ${theme.logo}`);
  return theme;
}

export const themeVars = (theme: Theme) =>
  [...COLORS.map((color) => `--${color}:${theme[color]}`), `--mono:"${theme.mono}"`, `--title:"${theme.title}"`].join(";");

export const fontFaces = (theme: Theme) =>
  theme.fontFiles.map((font, i) =>
    `@font-face{font-family:"${font.family}";src:url("assets/fonts/${fontName(font, i)}");font-weight:${font.weight ?? "100 900"}${font.range ? `;unicode-range:${font.range}` : ""}}`,
  ).join("\n");

export const logoName = (logo: string) => `logo.${logo.split(".").at(-1)!.toLowerCase()}`;

export const fontName = (font: FontFile, i: number) => `f${i}.${font.file.split(".").at(-1)}`;
