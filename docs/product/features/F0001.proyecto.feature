# language: es
# Alcance: [Brief](../product.brief.md#alcance)
@F0001
Característica: Crear proyectos de vídeo
  Como autor de vídeos formativos
  Quiero guardar cada vídeo o curso en su propia carpeta
  Para separar el contenido del programa

  @SC0001
  Escenario: Crear un vídeo suelto
    Cuando ejecuto "astroboard nuevo video piloto"
    Entonces se crea la carpeta "piloto" con un guion de ejemplo
    Y puedo ver su montaje sin añadir nada más

  @SC0002
  Escenario: Crear un curso con varias piezas
    Dado un curso creado con "astroboard nuevo curso"
    Cuando añado las piezas "1.10-fin", "1.2-openspec" y "1.1-sdd"
    Entonces la lista las muestra en orden numérico
    Y puedo generar una pieza desde su carpeta sin escribir su nombre

  @SC0003
  Escenario: Leer el guion
    Dado un guion con dos bloques
    Cuando preparo el montaje
    Entonces cada bloque conserva su ID y su voz

  @SC0004
  Escenario: Conservar lo que ya existe
    Dado un proyecto o una pieza que ya existe
    Cuando intento crear otro con el mismo nombre
    Entonces veo un aviso
    Y los archivos no cambian

  @SC0014
  Escenario: Abrir un proyecto de otra versión
    Dado un proyecto creado con otra versión de AstroBoard
    Cuando ejecuto una orden sobre él
    Entonces veo un aviso con las dos versiones
    Y la orden continúa
