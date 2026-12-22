---
version: alpha
name: "AstroBoard"
description: "Aspecto de los vídeos con la identidad 2027 de Alberto Basalo."
aiddbot:
  id: design-system
  type: design-system
  title: "AstroBoard — Sistema de diseño"
  status: active
colors:
  surface: "#0F172A"
  on-surface: "#E2E8F0"
  accent: "#34D399"
---

# AstroBoard — Sistema de diseño

> Los vídeos usan la identidad 2027 de Alberto Basalo, salvo que el proyecto defina otra marca.

La [identidad 2027](https://github.com/AlbertoBasalo/albertobasalo/blob/master/DESIGN.md) es la fuente única. Copia aquí sus cambios. No los crees en este repositorio.
Los valores están en el [tema por defecto](../../theme/default.json). El [formato de proyecto](../programming/programming.blueprint.md#formato-de-proyecto) explica cómo cambiarlos.

## Colores

Usa la paleta oscura, porque el vídeo se ve a pantalla completa y con poca luz alrededor.

| Tema | Token de la marca | Uso en el vídeo |
|---|---|---|
| `bg` | `--ab-bg` | Fondo |
| `surface` | `--ab-surface` | Tarjetas y ventana de código |
| `line` | `--ab-border` | Bordes y separadores |
| `text` | `--ab-text` | Texto principal |
| `muted` | `--ab-muted` | Etiquetas y nombres de archivo |
| `accent` | `--ab-accent` | Lo que se debe mirar en cada momento |
| `ok` | `--ab-accent` | Marcas de verificación |
| `warning` | `--ab-warning` | Avisos, como un límite superado o una duda sin resolver |

El azul de la marca indica acción. No se usa, porque en un vídeo no hay botones ni enlaces.

## Tipografía

- **Audiowide** (`title`) — Títulos cortos y la pregunta de cierre. Solo tiene el peso 400.
- **Inter** (`font`) — Texto, tablas y subtítulos.
- **Fira Code** (`mono`) — Código, con ligaduras.

Los archivos y sus licencias están en `theme/fonts/`. No uses Google Fonts.

## Formas y composición

- Usa un radio de 16 píxeles y un borde de `line` en las tarjetas. No uses sombras ni degradados.
- Respeta los tamaños y las zonas libres del [Blueprint](../programming/programming.blueprint.md#añadir-una-plantilla).
- Mueve un elemento solo para acompañar a la voz.

## Símbolo

El símbolo `A_` es el `logo` del tema por defecto. Aparece en las plantillas `rotulo` y `cierre`.
Es una copia de `a-mark-dark.svg`. No lo redibujes ni cambies sus colores.
