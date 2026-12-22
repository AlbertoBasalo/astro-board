# AstroBoard — Decisiones de arquitectura

> Cada registro explica una decisión técnica de AstroBoard.

Lee el [Blueprint](programming.blueprint.md) para conocer la tecnología.

## ADR 1 · Separar el programa del contenido

**Contexto** El prototipo guardaba el código y todas las producciones en un mismo repositorio.

**Decisión** AstroBoard se instala una vez y abre muchos proyectos. Cada vídeo o curso tiene su carpeta y su repositorio.

**Motivo** El contenido de un cliente debe quedar fuera de este repositorio.

**Consecuencia** El formato de proyecto es un contrato. Un cambio puede romper contenido ya entregado.

## ADR 2 · Usar Bun para todo

**Contexto** El prototipo dependía de Node.

**Decisión** Bun ejecuta el programa, las pruebas, los paquetes y HyperFrames.

**Motivo** Una sola herramienta ejecuta TypeScript sin compilar.

**Consecuencia** HyperFrames se usa fuera de su entorno habitual. Hay que comprobarlo en cada actualización.

## ADR 3 · Fijar la versión de HyperFrames

**Contexto** HyperFrames convierte HTML en vídeo, tiene licencia Apache 2.0 y cambia con frecuencia.

**Decisión** Fijar su versión exacta. Ejecutarlo sin telemetría y con `HYPERFRAMES_NO_WARM_CHECK`.

**Motivo** Con Bun en Windows, el proceso que HyperFrames reutiliza en `check` perdía el informe una de cada dos veces.

**Consecuencia** Al actualizarlo, repite `astroboard comprobar` varias veces seguidas y confirma que siempre muestra el informe.

## ADR 4 · Alinear el guion con la voz

**Contexto** Al grabar se cambian palabras. Si los tiempos dependen del texto exacto o se ponen a mano, hay que repetir el montaje.

**Decisión** Buscar la subsecuencia común más larga entre el guion y el SRT, e interpolar el resto.

**Motivo** Las animaciones siguen a la voz aunque cambien algunas frases.

**Consecuencia** AstroBoard no transcribe ni corta la toma. Necesita un SRT de la toma ya cortada.

## ADR 5 · No heredar la marca de Alberto en la de un cliente

**Contexto** El tema por defecto lleva la tipografía de títulos y el logo de Alberto.

**Decisión** Si `tema.json` define `font` sin `title`, los títulos usan `font`. Si existe `tema.json` sin `logo`, no aparece ninguno.

**Motivo** El logo de Alberto en el vídeo de un cliente es peor que un vídeo sin logo.

**Consecuencia** Un proyecto propio con `tema.json` debe indicar su `logo`, aunque solo cambie un color.

## ADR 6 · Mostrar varios visuales en un bloque

**Contexto** B3 del piloto pide un ciclo y una lista. B5 pide un título y un árbol de carpetas. El formato admite un visual por bloque, y las plantillas ocupan toda la mitad derecha.

**Decisión** Un bloque admite un visual, como ahora, o una lista de visuales. Se ve uno cada vez.
El primero empieza con el bloque. Cada uno de los siguientes lleva su propia `cue` y sustituye al anterior al decir esa frase. Cada visual puede tener su `layout`.

```json
"B5": [
  { "template": "titulo", "data": { "lines": [{ "text": "Primero el qué.", "cue": "qué debe hacer el sistema" }] } },
  { "template": "arbol", "cue": "sino en un archivo", "data": { "items": [{ "text": "specs/", "cue": "sino en un archivo" }] } }
]
```

AstroBoard avisa si falta una `cue` o si las frases no siguen el orden de la voz. También avisa si un elemento usa una frase que se dice cuando se ve otro visual.

**Motivo** No hay que adaptar las plantillas a menos espacio y el texto conserva su tamaño. Los proyectos actuales siguen funcionando sin cambios.
Cambiar de plano dentro de un bloque también servirá para las demos de pantalla.

**Alternativas**

- Mostrar dos visuales a la vez. Cada plantilla necesitaría una versión reducida, con textos más pequeños.
- Dividir el bloque en dos. No necesita código, pero obliga a cambiar el guion.

**Consecuencia** Cambia el formato de proyecto, así que sigue la ruta Contrato. Un título no puede quedarse junto al árbol. `rotulo` y `cierre` conservan `lines`.
