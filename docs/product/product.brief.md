# AstroBoard — Brief

> AstroBoard ayuda a Alberto Basalo a producir vídeos formativos con animaciones sin montarlos a mano.

## Contexto

### Usuario

Alberto graba vídeos para YouTube, Udemy y clientes. Aparece en pantalla y usa su propia voz.
Filmora le sirve para grabarse, cortar errores y exportar la transcripción.

### Problema

Añadir animaciones y textos en el editor es lento y se repite en cada vídeo.

## Intención del producto

El guion dirige el montaje. Alberto escribe qué dice y qué se ve, se graba y obtiene el vídeo.
AstroBoard es el programa y cada vídeo o curso es un proyecto independiente.

### Medida de éxito

Alberto obtiene el vídeo final de una toma ya cortada sin abrir de nuevo el editor.

## Alcance

El [Roadmap](../../ROADMAP.md) recoge las prioridades.

### Incluido en el MVP

- **Proyectos** — Crear un vídeo suelto o un curso con varias piezas, cada uno en su carpeta.
- **Sincronización** — Situar cada animación en la frase que la activa, aunque cambien palabras al hablar.
- **Plantillas** — Título, código, flujo, comparación, rótulo, cierre, ciclo, lista, árbol, contador, chat, idea, diagrama y código que cambia.
- **Tema** — Aplicar una marca por defecto o la del cliente.
- **Vídeo** — Previsualizar sin toma, comprobar el montaje y generar un MP4.

### Fuera del alcance del MVP

El MVP excluye la grabación, el corte de la toma y la transcripción.
También excluye las voces y los presentadores sintéticos, la publicación en plataformas y la interfaz de escritorio.
No busca servir a otros usuarios.

## Dominio

Usa el [glosario](glossary.md) para nombrar las partes de un proyecto.

## Aspecto

Sigue el [sistema de diseño](DESIGN.md) cuando cambies lo que se ve en un vídeo.

## Comportamiento

Los Escenarios de las Features son el contrato de comportamiento.

- [Proyecto](features/F0001.proyecto.feature) para crear vídeos, cursos y piezas.
- [Sincronización](features/F0002.sincronizacion.feature) para unir animaciones y voz.
- [Vídeo](features/F0003.video.feature) para aplicar el tema, comprobar y generar.

Las restricciones comunes están en el [Blueprint](../programming/programming.blueprint.md#requisitos).
