# language: es
# Alcance: [Brief](../product.brief.md#alcance)
@F0003
Característica: Generar el vídeo
  Como autor de vídeos formativos
  Quiero generar el vídeo con la marca adecuada
  Para publicarlo sin abrir el editor

  @SC0011
  Escenario: Aplicar la marca de un cliente
    Dado un proyecto con "tema.json"
    Cuando preparo el montaje
    Entonces sus colores y tipografías sustituyen a los del tema por defecto

  @SC0015
  Escenario: Usar la tipografía de un cliente en los títulos
    Dado un proyecto con "font" y sin "title" en "tema.json"
    Cuando preparo el montaje
    Entonces los títulos usan la tipografía del cliente

  @SC0016
  Escenario: Usar la marca de Alberto por defecto
    Dado un proyecto sin "tema.json"
    Cuando preparo el montaje
    Entonces los colores y las tipografías son los de la identidad 2027
    Y las tipografías se cargan desde archivos incluidos en AstroBoard

  @SC0017
  Escenario: Presentar a quien habla
    Dado un bloque con la plantilla "rotulo"
    Cuando digo su frase de entrada
    Entonces aparecen el logo, el nombre y el detalle
    Y desaparecen a los cinco segundos

  @SC0018
  Escenario: Cerrar el vídeo
    Dado un bloque con la plantilla "cierre" y un título
    Cuando digo la frase de entrada del cierre
    Entonces el logo y la dirección sustituyen al título

  @SC0019
  Escenario: Usar el logo de un cliente
    Dado un proyecto con "tema.json"
    Cuando preparo el montaje
    Entonces aparece el logo del tema del proyecto
    Y si no lo define, no aparece ninguno

  @SC0020
  Escenario: Mostrar varios visuales en un bloque
    Dado un bloque con una lista de dos visuales
    Cuando digo la frase de entrada del segundo
    Entonces el segundo sustituye al primero
    Y el plano cambia si el segundo usa otro

  @SC0021
  Escenario: Ordenar mal los visuales de un bloque
    Dado un bloque con una lista de visuales
    Cuando falta una frase de entrada o no sigue el orden de la voz
    Entonces veo el bloque y lo que debo corregir
    Y no se genera el montaje

  @SC0022
  Escenario: Usar una frase fuera del tiempo de su visual
    Dado un bloque con una lista de visuales
    Cuando un elemento usa una frase que se dice mientras se ve otro visual
    Entonces veo el bloque y la frase que debo corregir
    Y no se genera el montaje

  @SC0023
  Escenario: Mostrar un proceso que se repite
    Dado un bloque con la plantilla "ciclo"
    Cuando digo la frase de cada paso
    Entonces el paso aparece resaltado y unido al anterior
    Y al decir la frase de repetición, el último se une al primero

  @SC0024
  Escenario: Mostrar una lista
    Dado un bloque con la plantilla "lista"
    Cuando nombro un elemento
    Entonces aparece debajo de los anteriores

  @SC0025
  Escenario: Mostrar carpetas y archivos
    Dado un bloque con la plantilla "arbol"
    Cuando digo la frase de una carpeta o de un archivo
    Entonces aparece con su icono y dentro de su carpeta

  @SC0026
  Escenario: Contar hasta pasar un límite
    Dado un bloque con la plantilla "contador" y un límite
    Cuando digo su frase de entrada
    Entonces el número avanza desde el valor inicial hasta el final
    Y cambia al color de aviso al pasar el límite

  @SC0027
  Escenario: Perder preguntas en un chat
    Dado un bloque con la plantilla "chat"
    Cuando digo la frase de cada pregunta
    Entonces la pregunta aparece debajo del mensaje
    Y al decir la frase de desplazamiento, el chat sube y las preguntas se pierden

  @SC0028
  Escenario: Destacar una idea
    Dado un bloque con la plantilla "idea"
    Cuando digo su frase de entrada
    Entonces la idea aparece en grande, con sus palabras clave resaltadas

  @SC0029
  Escenario: Mostrar piezas unidas
    Dado un bloque con la plantilla "diagrama"
    Cuando digo la frase de cada pieza
    Entonces la pieza aparece en su sitio
    Y cada flecha aparece cuando ya se ven las dos piezas que une

  @SC0030
  Escenario: Mostrar un código que cambia
    Dado un bloque con la plantilla "cambio" y el código de antes y de después
    Cuando digo su frase de entrada
    Entonces las líneas que sobran desaparecen y las que siguen se recolocan
    Y las líneas nuevas entran resaltadas

  @SC0012
  Escenario: Generar el MP4
    Dada una pieza con su toma
    Cuando ejecuto "astroboard generar"
    Entonces obtengo un vídeo de 1920 × 1080 en "videos" con el sonido de la toma

  @SC0013
  Escenario: Generar solo unos bloques
    Cuando ejecuto "astroboard generar --bloques B5,B6"
    Entonces el vídeo contiene solo esos bloques
    Y se guarda con el sufijo "-muestra"
