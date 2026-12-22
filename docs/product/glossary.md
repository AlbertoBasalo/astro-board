# AstroBoard — Glosario

> Un solo nombre para cada parte de un proyecto. Volver al [Brief](product.brief.md#dominio).

- **Proyecto** — Carpeta con `proyecto.json`. Contiene un vídeo suelto o un curso.
- **Pieza** — Carpeta con `guion.md`. Produce un vídeo.
- **Guion** — Texto de la pieza, dividido en bloques.
- **Bloque** — Parte del guion con un ID, como `B1`, su voz y la descripción de lo que se ve.
- **Voz** — Lo que dice el presentador en un bloque.
- **Visual** — Animación de un bloque. Une una plantilla con sus datos en `visuales.json`.
- **Frase de entrada** (`cue`) — Frase literal de la voz que activa un elemento del visual.
- **Plantilla** (`template`) — Diseño reutilizable de un visual.
- **Plano** (`layout`) — Posición del presentador. `completo` ocupa la pantalla y `recuadro` lo reduce abajo a la derecha.
- **Toma** — Vídeo ya cortado y su SRT, en `toma/`.
- **Tema** — Colores y tipografías. El del proyecto está en `tema.json`.
- **Montaje** — Composición de HyperFrames que se genera en `.astroboard/`.
