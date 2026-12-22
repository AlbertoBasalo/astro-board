# AstroBoard — Instrucciones para agentes

> AstroBoard debe convertir un guion y una toma en un vídeo con animaciones, sin pasar por el editor. Elige cómo lograrlo dentro de estos límites.

## Contexto

- [Notas de sesión](docs/process/session.notes.txt): trabajo abierto. Léelas primero.
- [Brief](docs/product/product.brief.md): usuario, alcance y lo que queda fuera.
- [Blueprint](docs/programming/programming.blueprint.md): arquitectura, formato de proyecto y restricciones.
- [Playbook](docs/process/process.playbook.md): rutas de cambio, Git y publicación.
- [Features](docs/product/features/): el contrato de comportamiento.
- [Glosario](docs/product/glossary.md): los términos que debes usar.

## Límites

- Pide permiso a Alberto antes de subir cambios a GitHub o publicar una versión.
- Pide permiso antes de salir del alcance del Brief.
- No cambies el guion de un proyecto sin permiso.
- No guardes contenido de cursos ni de clientes en este repositorio.
- Usa Bun para todo. No añadas Node, npm ni otro ejecutor.
- No cambies los documentos históricos: `docs/process/requests/`, `docs/process/logs/` y `docs/programming/specs/`.
- Redacta los documentos en español técnico simplificado (ASD-STE100). Escribe en inglés los identificadores del código.

## Hecho

- `bun run verify` pasa.
- Si cambia el montaje, `astroboard comprobar` pasa en un proyecto y has mirado varios fotogramas. Un resultado sin errores no garantiza que se lea bien.
- Si cambia el comportamiento, los Escenarios describen el nuevo. La evidencia nombra el ID de cada Escenario comprobado.
- Si cambian los documentos, los enlaces locales funcionan y los ID son únicos.
- El [historial](CHANGELOG.md) describe cada cambio que nota quien usa AstroBoard.
- Las notas de sesión contienen todo el trabajo, las preguntas y los problemas que siguen abiertos.
- Tu informe dice qué cambió, la evidencia y cada decisión que Alberto debe confirmar.
