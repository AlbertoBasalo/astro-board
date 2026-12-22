# AstroBoard — Blueprint técnico

> Una herramienta de terminal en TypeScript convierte cada pieza en una composición HTML que HyperFrames transforma en vídeo.

## Tecnología

| Capa | Tecnología | Versión | Motivo |
|---|---|---|---|
| Ejecución, pruebas y paquetes | Bun | 1.4.5 | Una sola herramienta rápida que ejecuta TypeScript |
| Animación | GSAP | 3.15.1 | Línea de tiempo que usa HyperFrames |
| Generación de vídeo | HyperFrames | 0.10.60 | HTML a vídeo, licencia Apache 2.0 y pensado para agentes |
| Codificación | FFmpeg | del sistema | Requisito de HyperFrames |

Las [decisiones](ADR.md) explican por qué se eligió cada pieza.
Si hace falta una interfaz de escritorio, se usará Tauri 2, como en [Astro-beat](https://github.com/AlbertoBasalo/astro-beat).

## Arquitectura

El programa y los proyectos están separados. Los proyectos contienen solo contenido y siguen el [formato de proyecto](#formato-de-proyecto).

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
- [timing.ts](../../src/timing.ts) da un tiempo a cada palabra según la [sincronización](#sincronización).
- [templates.ts](../../src/templates.ts) contiene las plantillas. Cada una devuelve CSS, HTML y animación.
- [theme.ts](../../src/theme.ts) une el [tema por defecto](../../theme/default.json) con el del proyecto.
- [compose.ts](../../src/compose.ts) coloca la toma, los visuales y los subtítulos.

### Añadir una plantilla

Escribe una función en `templates.ts` y añádela a `TEMPLATES`.
Toma los colores y las tipografías del tema. Usa solo tamaños de texto de 28 píxeles o más.
En el plano `recuadro`, deja libre la zona con x mayor de 1440 e y mayor de 580. En `completo`, dibuja solo en la mitad derecha.

### Sincronización

1. Reparte la duración de cada subtítulo del SRT entre sus palabras, según su longitud.
2. Alinea el guion y la transcripción sin tener en cuenta tildes, mayúsculas ni signos.
3. Interpola los tiempos de las palabras que no coinciden.

Un bloque empieza 0,35 segundos antes de su primera palabra.
Sin SRT, los tiempos se estiman a unas 145 palabras por minuto, con pausas según la puntuación.

## Formato de proyecto

```text
curso-sdd/
├── proyecto.json      nombre (name) y versión de AstroBoard (astroboard)
├── tema.json          opcional, marca del cliente
├── 1.1-intro/         una pieza
│   ├── guion.md
│   ├── visuales.json
│   └── toma/          un .mp4 o .mov y su .srt, fuera de Git
├── .astroboard/       montaje generado, fuera de Git
└── videos/            resultado, fuera de Git
```

Un vídeo suelto guarda `guion.md`, `visuales.json` y `toma/` en la raíz. No hay plantillas propias de un proyecto ni conversión automática entre versiones.

- **`guion.md`** — Cada bloque empieza con `## B1. Título`. Su voz está entre `**Voz:**` y `**Visual:**`. El resto es libre.
- **`visuales.json`** — La clave es el ID del bloque. Un bloque sin entrada muestra solo la toma.
  - El valor es un visual o una lista. De una lista se ve uno cada vez. Desde el segundo, cada visual lleva su `cue` y sustituye al anterior.
  - `layout` admite `completo`, que es el valor por defecto, y `recuadro`.
  - `template` admite `titulo`, `codigo`, `flujo`, `comparacion`, `rotulo`, `cierre`, `ciclo`, `lista`, `arbol`, `contador`, `chat`, `idea`, `diagrama` y `cambio`.
  - `data` contiene los datos de la plantilla. Cada `cue` es una frase de entrada.
  - `rotulo` usa `name`, `detail` y `cue`. `cierre` usa `text` y `cue`. Las dos son para el plano `completo` y admiten `lines`, como `titulo`.
  - `ciclo` usa `steps` y `again`, la frase que vuelve al primer paso. `lista` y `arbol` usan `items`. En `arbol`, un nombre que termina en `/` es una carpeta, `depth` indica su nivel y `strong` lo resalta. Las tres son para el plano `completo`.
  - `contador` usa `text`, `from`, `to`, `cue` y, si hay un límite, `limit` y `limitText`. `chat` usa `message`, `questions` y `scroll`, la frase que lo desplaza. Las dos son para el plano `completo`.
  - `idea` usa `text`, `cue` y, si quieres, `source` y `highlight`. `cambio` usa `file`, `before`, `after`, `cue` y `highlight`, con 10 líneas como máximo. Son para el plano `recuadro`.
  - `diagrama` usa `items`, con `id`, `text`, `note`, `strong`, `col` (de 1 a 3) y `row` (de 1 a 4), y `arrows`, con `from`, `to`, `text` y `cue`. Es para el plano `recuadro`.
- **`tema.json`** — Cambia solo lo que define. Las rutas parten de su carpeta.
  - `bg`, `surface`, `line`, `text`, `muted`, `accent`, `ok` y `warning` son colores `#rrggbb`.
  - `font`, `mono` y `title` son las tipografías del texto, del código y de los títulos.
  - `fontFiles` lista los archivos con `family`, `file`, `weight` y `range`. `range` es opcional y equivale a `unicode-range` en CSS. Una familia que se redefine sustituye a la del tema por defecto.
  - `logo` es un archivo `.svg` o `.png`.

## Requisitos

Las [Features](../product/features/) definen el comportamiento. Aquí van solo las restricciones de calidad.

- `B1` El sistema deberá mantener sin cambios el guion, los visuales, el tema y la toma al generar un vídeo.
- `B2` El sistema deberá producir la misma composición a partir de los mismos archivos y la misma versión.
- `B3` El sistema deberá funcionar solo con Bun, FFmpeg y un navegador, sin Node.
- `B4` El sistema deberá aceptar los mismos proyectos en Windows y en Linux.
- `B5` Con un SRT correcto, el sistema deberá situar cada animación a menos de 0,3 segundos del inicio de su frase.

## Desarrollo local

- Instala con `bun install --frozen-lockfile`.
- Ejecuta desde el código con `bun start -- <orden>`.
- Publica la orden `astroboard` en tu equipo con `bun link`.

## Verificación

Ejecuta `bun run verify`. SC0012 genera un vídeo real, así que necesita FFmpeg y tarda unos segundos. Comprueba B3 con un PATH sin Node, B4 en los dos sistemas y B5 con una toma real.
