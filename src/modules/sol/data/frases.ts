import type { TemaId } from "../domain/hilos";

/**
 * Lo que dicen los ofanim en sus charlas (ficción; D167): frases cortas para las burbujas, una lista por tema de hilo
 * (domain/hilos.ts). Hablan de lo que hacen en el Sol y de los valores del juego (amor entre seres vivos, compasión,
 * paciencia, memoria, constancia…). «acogida» es lo que le dicen a Doménica cuando se acerca a un grupo.
 */
export const FRASES: Readonly<Record<TemaId, readonly string[]>> = {
  edificio: [
    "Sube el campo en el pie norte: el arco se vence.",
    "Este arco ya lleva tres semanas en pie.",
    "Guía el plasma despacio, que no se rompa la línea.",
    "La sala nueva necesita dos pies más, uno de cada polo.",
    "Con un poco de fusión moví todo el techo.",
  ],
  memoria: [
    "Recuerdo cada gránulo que he visto nacer.",
    "Aquel duró veinte minutos; lo guardo entero.",
    "Mi anillo de fuera aún ve la mancha de ayer.",
    "Lo que olvida un ojo lo recuerda otro.",
  ],
  compasion: [
    "Ese gránulo se apaga: acompáñalo hasta el final.",
    "Si te duele un ojo, mira con los otros y descansa.",
    "Nadie brilla solo: la luz que das te vuelve.",
    "Ayuda primero, pregunta después.",
  ],
  paciencia: [
    "La luz tardó ciento setenta mil años en llegar aquí.",
    "Un edificio de plasma se hace en días, no en un instante.",
    "Espera a que el campo se calme.",
    "Sin prisa: el Sol tiene miles de millones de años.",
  ],
  amistad: [
    "Te escucho con este anillo y te miro con el otro.",
    "Ven a mi arco esta noche, hay sitio.",
    "Contigo pienso mejor: se me encienden más hilos.",
    "¿Volamos juntos hasta la mancha grande?",
  ],
  autocuidado: [
    "Me bajo a la mancha a descansar los ojos.",
    "Hoy absorbo menos: también hay que parar.",
    "Gira más despacio, que te mareas.",
  ],
  constancia: [
    "Cada día un arco más.",
    "El núcleo no para nunca, y nosotros tampoco.",
    "Otra vuelta, y otra: así se aprende.",
  ],
  valor: [
    "Algún día bajaré al núcleo.",
    "La presión de abajo no me da miedo.",
    "Si el arco cae, lo levantamos otra vez.",
  ],
  razonamiento: [
    "Si sube la presión, sube el calor: se crean el uno al otro.",
    "El campo aguanta: su presión gana a la del plasma.",
    "Cuatro hidrógenos, un helio y algo de masa hecha luz.",
    "El 99 % de mi masa es la energía que une mis quarks.",
  ],
  acogida: [
    "¡Doménica! Ven, siéntate en el arco.",
    "Hola, Doménica: te veo con todos mis ojos.",
    "Doménica, ¿qué piensan tus hilos hoy?",
    "Bienvenida al grupo, Doménica.",
  ],
};
