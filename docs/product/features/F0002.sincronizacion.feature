# language: es
# Alcance: [Brief](../product.brief.md#alcance)
@F0002 @S0002
Característica: Sincronizar las animaciones con la voz

  @SC0005
  Escenario: Montar sin toma
    Dada una pieza con la carpeta "toma" vacía
    Cuando preparo el montaje
    Entonces los tiempos se estiman a partir del guion
    Y una silueta ocupa el lugar del presentador

  @SC0006
  Escenario: Usar los tiempos de la toma
    Dada una toma con su SRT
    Cuando preparo el montaje
    Entonces cada elemento entra al empezar su frase de entrada

  @SC0007
  Escenario: Cambiar frases al hablar
    Dada una toma en la que cambié palabras del guion
    Cuando preparo el montaje
    Entonces las animaciones siguen entrando en su frase
    Y veo qué porcentaje de cada bloque coincide

  @SC0008
  Escenario: Escribir la frase sin tildes ni signos
    Dada la voz "¿Qué pasa si está lleno?"
    Cuando uso "esta lleno" como frase de entrada
    Entonces AstroBoard la encuentra

  @SC0009
  Escenario: Usar una frase que no está en la voz
    Cuando una frase de entrada no aparece en la voz de su bloque
    Entonces veo el bloque y la frase que debo corregir
    Y no se genera el montaje

  @SC0010
  Escenario: Usar el SRT de otro vídeo
    Dado un SRT que no se parece al guion
    Cuando preparo el montaje
    Entonces veo que el SRT no corresponde
