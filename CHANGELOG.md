# AstroBoard — Historial de cambios

> Novedades para quien produce vídeos con AstroBoard.

## Sin publicar

### Novedades

- Los vídeos usan la marca 2027 de Alberto, con sus tipografías incluidas.
- Muestra varios visuales en un bloque, uno cada vez, con una lista en `visuales.json`.
- Muestra procesos que se repiten, listas y carpetas con las plantillas `ciclo`, `lista` y `arbol`.
- Destaca una `idea`, une piezas en un `diagrama` y muestra un código que cambia con `cambio`.
- Cuenta hasta pasar un límite con `contador` y muestra preguntas que se pierden en un `chat`.
- Añade a `tema.json` el color de aviso (`warning`).
- Presenta a quien habla con la plantilla `rotulo` y termina el vídeo con `cierre`.
- Añade a `tema.json` la tipografía de los títulos (`title`), los caracteres de cada archivo (`range`) y el logo (`logo`).

### Correcciones

- AstroBoard lee los archivos guardados en Windows con la marca BOM.
- `astroboard comprobar` muestra siempre el informe.
- Los títulos y los subtítulos de dos líneas no dejan una palabra sola.

## 0.1.0-beta.1 · 2026-12-22

### Novedades

- Crea un vídeo suelto o un curso en su propia carpeta con `astroboard nuevo`.
- Las animaciones entran con la voz, aunque cambies palabras al grabar.
- Usa las plantillas de título, código, flujo y comparación.
- Revisa el montaje sin toma, limita los bloques y añade subtítulos.
- Aplica los colores y las tipografías de un cliente con `tema.json`.
