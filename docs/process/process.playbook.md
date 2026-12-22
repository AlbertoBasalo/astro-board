# AstroBoard — Playbook

> Cambia y publica AstroBoard de forma que cada cambio tenga un motivo y una prueba.

Un cambio está hecho cuando cumple la [lista de Hecho](../../AGENTS.md#hecho).

## Cambios

Hazte una pregunta: ¿cambia el comportamiento que ve Alberto?

- **Directa:** No. Haz el cambio y compruébalo.
- **Contrato:** Sí. Cambia primero los Escenarios de las [Features](../product/features/) y después el código. Si un Escenario contradice la petición, díselo a Alberto.

El [formato de proyecto](../programming/programming.blueprint.md#formato-de-proyecto) también es un contrato. Un cambio puede romper cursos ya entregados.
En un cambio grande, acuerda un plan corto antes del código. Borra el plan al terminar.
Guarda una decisión duradera en el [Blueprint](../programming/programming.blueprint.md) o en un [ADR](../programming/ADR.md).
El commit da el motivo y la evidencia. No los copies en otro documento.

## Escenarios y pruebas

- Los Escenarios definen el comportamiento. Usa EARS solo para las restricciones `B` del Blueprint.
- No reutilices los ID. Consulta también los documentos históricos antes de asignar uno.
- Empieza el nombre de cada prueba con el ID que verifica, como `SC0006` o `B1`.

## Git

Parte de `main` y usa Conventional Commits. Usa una rama `feat/<nombre>` si cambia el formato de proyecto o la sincronización.
Pide permiso a Alberto antes de subir a GitHub.

## Publicación

1. Cambia la versión en `package.json`.
2. Pasa los cambios de "Sin publicar" a la nueva versión en el [historial](../../CHANGELOG.md).
3. Crea el tag, por ejemplo `v0.1.0`.
4. Comprueba que `astroboard --version` responde con la nueva versión desde otra carpeta.

## Trabajo abierto

Las [notas de sesión](session.notes.txt) contienen solo lo que está abierto. Una sesión puede parar en cualquier momento, así que escribe cada punto en cuanto lo conozcas.
Quita un punto cuando esté hecho. Git conserva la historia.

## Documentos

Crea solo los documentos necesarios, a partir de las [plantillas ligeras de AIDDbook](https://github.com/AIDDlabs/AIDDbook/tree/light-templates/examples/templates).
Las [Requests](requests/), los [logs](logs/) y las [Specs](../programming/specs/) son historia. No los cambies ni añadas otros. Su contenido vigente está en las Features, el Blueprint, el ADR y las notas de sesión.
