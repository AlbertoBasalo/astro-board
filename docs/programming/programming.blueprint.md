# AstroBoard — Blueprint técnico

> Una herramienta de terminal en TypeScript convierte cada pieza en una composición HTML que HyperFrames transforma en vídeo.

## Tecnología

| Capa | Tecnología | Versión | Motivo |
|---|---|---|---|
| Ejecución, pruebas y paquetes | Bun | 1.4.5 | Una sola herramienta rápida que ejecuta TypeScript |
| Animación | GSAP | 3.15.1 | Línea de tiempo que usa HyperFrames |
| Generación de vídeo | HyperFrames | 0.10.60 | HTML a vídeo, licencia Apache 2.0 y pensado para agentes |
| Codificación | FFmpeg | del sistema | Requisito de HyperFrames |

Fija la versión exacta de HyperFrames, porque cambia con frecuencia.
Si hace falta una interfaz de escritorio, se usará Tauri 2, como en [Astro-beat](https://github.com/AlbertoBasalo/astro-beat).

## Arquitectura

El programa y los proyectos están separados. Los proyectos contienen solo contenido y siguen el [formato de proyecto](specs/S0001.proyecto.spec.md).

```mermaid
flowchart LR
  G[guion.md] --> S[script.ts] --> T[timing.ts]
  R[toma/*.srt] --> T
  T --> C[compose.ts]
  V[visuales.json] --> P[templates.ts] --> C
  M[tema.json] --> H[theme.ts] --> C
  C --> O[.astroboard/] --> F[HyperFrames] --> MP4[videos/*.mp4]
```

- [cli.ts](../../src/cli.ts) interpreta las órdenes y llama a HyperFrames con el propio Bun y sin telemetría.
- [project.ts](../../src/project.ts) crea, busca y lee los proyectos. Es el único módulo que escribe archivos.
- [script.ts](../../src/script.ts) separa el guion en bloques y busca las frases de entrada.
- [timing.ts](../../src/timing.ts) da un tiempo a cada palabra según la [sincronización](specs/S0002.sincronizacion.spec.md).
- [templates.ts](../../src/templates.ts) contiene las plantillas. Cada una devuelve CSS, HTML y animación.
- [theme.ts](../../src/theme.ts) une el [tema por defecto](../../theme/default.json) con el del proyecto.
- [compose.ts](../../src/compose.ts) coloca la toma, los visuales y los subtítulos.

### Añadir una plantilla

Escribe una función en `templates.ts` y añádela a `TEMPLATES`.
Toma los colores y las tipografías del tema. Usa solo tamaños de texto de 28 píxeles o más.
En el plano `recuadro`, deja libre la zona con x mayor de 1440 e y mayor de 580. En `completo`, dibuja solo en la mitad derecha.

## Requisitos

- `B1` El sistema deberá mantener sin cambios el guion, los visuales, el tema y la toma al generar un vídeo.
- `B2` El sistema deberá producir la misma composición a partir de los mismos archivos y la misma versión.
- `B3` El sistema deberá funcionar solo con Bun, FFmpeg y un navegador, sin Node.

## Desarrollo local

- Instala con `bun install --frozen-lockfile`.
- Ejecuta desde el código con `bun start -- <orden>`.
- Publica la orden `astroboard` en tu equipo con `bun link`.

## Verificación

Ejecuta `bun run verify`. Comprueba B3 con un PATH sin Node.
