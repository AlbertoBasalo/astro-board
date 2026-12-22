# AstroBoard

Convierte un guion y una toma grabada en un vídeo con animaciones, sin pasar por el editor. Cada animación entra cuando dices su frase.

Es una herramienta personal en fase beta. AstroBoard es el programa. Cada vídeo o curso es un proyecto aparte, en su propia carpeta y repositorio.

## Instalación

1. Instala [Bun](https://bun.com/docs/installation) y [FFmpeg](https://ffmpeg.org/download.html). En Windows puedes usar `winget install Gyan.FFmpeg`.
2. Ejecuta estos comandos desde la raíz de este repositorio.

```sh
bun install --frozen-lockfile
bun link
```

3. Comprueba que `astroboard --version` responde desde otra carpeta.

## Cómo crear un vídeo

1. Ejecuta `astroboard nuevo video mi-video`. Para varias lecciones, usa `astroboard nuevo curso mi-curso` y añade piezas con `astroboard pieza 1.1-intro`.
2. Escribe `guion.md` y elige las animaciones en `visuales.json`.
3. Ejecuta `astroboard ver` para revisar el montaje con tiempos estimados y una silueta.
4. Grábate, corta los errores y guarda el vídeo y su SRT en `toma/`.
5. Ejecuta `astroboard comprobar` y después `astroboard generar`. El resultado queda en `videos/`.

`astroboard --ayuda` muestra todas las órdenes. El [formato de proyecto](docs/programming/programming.blueprint.md#formato-de-proyecto) explica cada archivo.

## Desarrollo

Ejecuta `bun run verify` para comprobar los tipos y las pruebas.

## Documentos del proyecto

- Lee el [Brief](docs/product/product.brief.md) para conocer el alcance.
- Consulta el [Blueprint](docs/programming/programming.blueprint.md) para entender el diseño del sistema.
- Sigue el [Playbook](docs/process/process.playbook.md) para hacer un cambio.
- Las instrucciones para agentes están en [AGENTS.md](AGENTS.md) y las novedades en el [historial](CHANGELOG.md).

> [!TIP]
> Los objetivos están en el [Roadmap](ROADMAP.md) y el trabajo abierto en las [notas de sesión](docs/process/session.notes.txt).
