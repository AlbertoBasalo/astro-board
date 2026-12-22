# AstroBoard — Playbook

> Cada cambio debe dejar constancia del motivo, el resultado y la forma de comprobarlo.

## Inicio de sesión

Sigue la [secuencia de inicio](../../AGENTS.md#inicio).
Si el usuario no indica la tarea, retoma el trabajo pendiente, después una Request abierta y por último la prioridad del [Roadmap](../../ROADMAP.md).

## Documentación

Antes de crear un documento, consulta el [catálogo](https://aiddlabs.github.io/AIDDbook/AIDD-Catalog.html) y las [plantillas de AIDDbook](https://github.com/AIDDlabs/AIDDbook/tree/main/examples/templates).
Crea solo los documentos necesarios y enlázalos desde el documento fundacional de su área.
Expresa una idea por frase. Usa el mismo término para el mismo concepto.
Divide los documentos de más de 100 líneas, salvo los logs diarios y el historial de versiones.

## Rutas de cambio

[AGENTS.md](../../AGENTS.md#inicio) indica qué ruta elegir. Aplica el [modelo de cambios](https://github.com/AIDDlabs/AIDDbook/blob/main/docs/aiddbot/change-model.md) de AIDDbook.

- **Spec-less** — Para ajustes de una plantilla, textos y mantenimiento. Registra el resultado en el log diario.
- **Spec-first** — Para funciones nuevas, como una plantilla. Escribe una Spec temporal y archívala en `docs/programming/specs/archive/` tras verificarla.
- **Spec-anchored** — Para el [formato de proyecto](../programming/specs/S0001.proyecto.spec.md) y la [sincronización](../programming/specs/S0002.sincronizacion.spec.md). Abre una Request y actualiza la Spec antes del código.

### Trazabilidad y cierre

- Conserva las [Features](../product/features/) y las pruebas aplicables en todas las rutas.
- No reutilices los ID. Consulta también los archivos antes de asignar uno.
- Los escenarios definen el comportamiento. Reserva EARS para las restricciones `R` de una Spec y `B` del [Blueprint](../programming/programming.blueprint.md#requisitos).
- Empieza el nombre de cada prueba con el ID que verifica, como `SC0006`, `S0002R1` o `B1`.
- Mantén `active` mientras falten comprobaciones. Usa `done` tras verificar el resultado.

## Git

Trabaja en `main` con Conventional Commits. Usa una rama para los cambios Spec-anchored.
Pide autorización a Alberto antes de subir una versión.

## Verificación y publicación

1. Ejecuta `bun run verify`.
2. Si cambia el montaje, ejecuta `astroboard comprobar` en un proyecto y mira varios fotogramas. Un resultado sin errores no garantiza que se lea bien.
3. Comprueba los enlaces locales y los ID si cambian los documentos.
4. Para publicar, cambia la versión en `package.json`, resume las novedades en el [historial](../../CHANGELOG.md) y crea el tag, por ejemplo `v0.1.0`.

## Registros de sesión

Mantén las [notas de sesión](session.notes.txt) en el orden NEXT, BLOCK, LAST y QUESTION, sin acumular historial.
Registra las acciones y comprobaciones en el [log diario](logs/) con la hora local y el nivel INFO, WARN o ERROR.
Crea `ISSUELOG.md` en la raíz cuando aparezca la primera incidencia. Retira cada una tras verificar su corrección.
