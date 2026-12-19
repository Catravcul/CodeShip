/**
 * What the giant octopus is taught (Berón 2026-11-29: «se le enseñará como a un bebé humano, a hablar, a dibujar, y se
 * le dará un entrenamiento especial para sus capacidades»). In order: speech by a child's milestones, drawing by a
 * child's stages, then its own abilities as an octopus. Doménica teaches each as a challenge beside it; it answers in
 * its way (colour, ink, arms: s1-pulpo.ts).
 *
 * Its human intelligence is ficción; each milestone and each ability, real: a child's speech (CDC, «Learn the Signs. Act
 * Early», milestones 2022) and drawing (Lowenfeld y Brittain, Creative and Mental Growth, 1987: garabato, preesquema,
 * esquema; copying a circle at ~3 years, a cross at ~4: Gesell); the octopus' camouflage (Hanlon y Messenger, Cephalopod
 * Behaviour, 2.ª ed. 2018), its problem solving (Fiorito et al. 1990, Behaviour 115: abrir un frasco), its arms' nerves
 * (dos tercios de sus neuronas: Young 1971; Hochner 2012, Curr. Biol. 22: R887), its crossings out of water (Abdopus,
 * Huffard 2006) and its ink (Derby 2014, Mar. Drugs 12: 2700).
 */
import type { MotionId } from "./animaciones";
import type { Procedure } from "./retos";

export interface Leccion {
  readonly id: string;
  readonly icon: string;
  readonly area: "hablar" | "dibujar" | "entrenar";
  readonly procedure: Procedure;
  /** How the octopus shows it (s1-pulpo.ts): its colour, ink, an arm at work. */
  readonly muestra: "colores" | "tinta" | "brazo" | "camuflaje" | "fuera";
}

const P = (id: string, title: string, scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind: "programar-animal", reward: "compania", scenario, steps, wrong, source, reality: "real" });

export const LECCIONES: readonly Leccion[] = [
  {
    id: "pul-balbuceo",
    icon: "🗣️",
    area: "hablar",
    muestra: "colores",
    procedure: P("pul-balbuceo", "Balbuceo: hablar por turnos", "El bebé pulpo te mira con sus grandes ojos: háblale como a un bebé y espera su respuesta", [
      "le hablas despacio, mirándolo",
      "imita tus sonidos con su sifón y con sus colores",
      "le respondes: hablar por turnos, tú, él, tú",
      "le sonríes cada vez que te imita",
    ], ["le hablas sin mirarlo y sin esperar", "lo regañas cuando no te imita"], "CDC, «Learn the Signs. Act Early» (balbuceo y turnos, 6–9 meses); su voz con el sifón y los colores: ficción"),
  },
  {
    id: "pul-palabras",
    icon: "💬",
    area: "hablar",
    muestra: "colores",
    procedure: P("pul-palabras", "Primeras palabras", "Ya balbucea: dale nombre a lo que mira", [
      "nombras lo que mira: agua, comida, Doménica",
      "repite una palabra, a su manera",
      "la usa para pedir: «comida»",
      "le das lo que pide y repites bien la palabra",
    ], ["le corriges cada sonido", "no le das lo que pide aunque lo nombre"], "CDC, «Learn the Signs. Act Early» (primeras palabras, 12–15 meses)"),
  },
  {
    id: "pul-frases",
    icon: "🧩",
    area: "hablar",
    muestra: "colores",
    procedure: P("pul-frases", "Dos palabras juntas", "Junta palabras: enséñale a pedir y a contar", [
      "dices dos palabras juntas: «más comida»",
      "las repite juntas",
      "le enseñas «¿dónde está?» y escondes un juguete",
      "lo busca y dice dónde: «agua, abajo»",
    ], ["le hablas solo con palabras sueltas", "le das el juguete sin dejarle buscar"], "CDC, «Learn the Signs. Act Early» (frases de dos palabras, 24 meses)"),
  },
  {
    id: "pul-conversar",
    icon: "❓",
    area: "hablar",
    muestra: "colores",
    procedure: P("pul-conversar", "Conversar y preguntar", "Ya habla: conversad", [
      "le preguntas qué ha visto hoy",
      "te lo cuenta con frases de tres o cuatro palabras",
      "te pregunta «¿por qué?»",
      "le contestas con calma y le devuelves la pregunta",
    ], ["contestas «porque sí»", "no le dejas terminar la frase"], "CDC, «Learn the Signs. Act Early» (conversación y preguntas, 3–4 años)"),
  },
  {
    id: "pul-garabatos",
    icon: "🖍️",
    area: "dibujar",
    muestra: "tinta",
    procedure: P("pul-garabatos", "Garabatos con tinta", "Una pizarra blanca junto al globo: que pinte con su tinta", [
      "le das una pizarra blanca a su alcance",
      "moja la punta de un brazo en su tinta",
      "hace garabatos: líneas, rayas y espirales",
      "le pones nombre a lo que hizo y lo cuelgas",
    ], ["le quitas la pizarra cuando se mancha", "le dices que lo haga «bien»"], "Lowenfeld y Brittain 1987 (la etapa del garabato, 2–4 años); la tinta como pintura: ficción"),
  },
  {
    id: "pul-formas",
    icon: "⭕",
    area: "dibujar",
    muestra: "tinta",
    procedure: P("pul-formas", "Formas: círculo, cruz y cuadrado", "Ahora, formas: tú dibujas y él copia", [
      "dibujas un círculo y lo copia",
      "dibujas una cruz y la copia",
      "dibujas un cuadrado: le cuesta más",
      "lo repite hasta cerrar las cuatro esquinas",
    ], ["le pides el cuadrado antes que el círculo", "le llevas el brazo para que lo haga"], "Gesell (copiar el círculo hacia los 3 años, la cruz a los 4, el cuadrado hacia los 4–5)"),
  },
  {
    id: "pul-ballena",
    icon: "🐋",
    area: "dibujar",
    muestra: "tinta",
    procedure: P("pul-ballena", "Dibujar lo que ve: una ballena", "Desde el globo se ven las ballenas: que dibuje una", [
      "miráis juntos una ballena del mar",
      "la dibuja con un círculo y unas rayas",
      "le preguntas qué es cada parte",
      "añade los ojos y la cola, y su nombre",
    ], ["le dibujas tú la ballena", "le dices que no se parece"], "Lowenfeld y Brittain 1987 (preesquema: dibujar lo que se conoce, 4–7 años)"),
  },
  {
    id: "pul-camuflaje",
    icon: "🎨",
    area: "entrenar",
    muestra: "camuflaje",
    procedure: P("pul-camuflaje", "Camuflaje a voluntad", "Su piel cambia de color y de textura: que lo haga cuando se lo pidas", [
      "le enseñas un fondo de arena: se vuelve claro y liso",
      "un fondo de rocas: se vuelve moteado y saca las papilas",
      "uno de algas: rayas oscuras",
      "le pides un color y lo pone a voluntad",
    ], ["le asustas para que cambie de color", "solo le enseñas fondos lisos"], "Hanlon y Messenger 2018, Cephalopod Behaviour (cromatóforos, papilas; patrones uniforme, moteado y disruptivo)"),
  },
  {
    id: "pul-frasco",
    icon: "🫙",
    area: "entrenar",
    muestra: "brazo",
    procedure: P("pul-frasco", "Abrir un frasco", "Dentro de un frasco cerrado, su comida: que aprenda a abrirlo", [
      "le das un frasco con la comida dentro, la tapa floja",
      "lo prueba con las ventosas y lo gira",
      "aprietas la tapa: lo intenta otra vez",
      "lo abre solo, cada vez más rápido",
    ], ["le abres tú el frasco", "le das el frasco vacío"], "Fiorito, von Planta y Scotto 1990, Behaviour 115: 23–40 (Octopus vulgaris aprende a abrir frascos)"),
  },
  {
    id: "pul-brazos",
    icon: "🐙",
    area: "entrenar",
    muestra: "brazo",
    procedure: P("pul-brazos", "Cada brazo, una tarea", "Dos tercios de sus neuronas están en los brazos: que haga varias cosas a la vez", [
      "le das un objeto distinto a cada brazo",
      "un brazo sujeta, otro gira, otro tantea",
      "le pides que ordene ocho piedras por tamaño",
      "las ordena con varios brazos a la vez",
    ], ["le das todo a un solo brazo", "le atas los brazos que no usa"], "Young 1971 y Hochner 2012, Curr. Biol. 22: R887 (dos tercios de las neuronas en los brazos)"),
  },
  {
    id: "pul-fuera",
    icon: "🏝️",
    area: "entrenar",
    muestra: "fuera",
    procedure: P("pul-fuera", "Salir del agua y volver", "Para trabajar en los árboles tendrá que salir del agua un rato", [
      "le mojas la piel antes de salir",
      "sale con los brazos, poco a poco",
      "cuenta el tiempo fuera: unos {10|60|1} minutos y vuelve",
      "vuelve al agua antes de secarse",
    ], ["lo dejas al sol hasta que se seque", "sale de un salto sin mojarse"], "Huffard 2006 (pulpos que cruzan por tierra entre charcas); el tiempo fuera de un pulpo gigante: ficción"),
  },
  {
    id: "pul-tinta",
    icon: "🌫️",
    area: "entrenar",
    muestra: "tinta",
    procedure: P("pul-tinta", "Tinta y chorro: avisar del peligro", "Para hacer guardia: avisar, no solo huir", [
      "le enseñas una sombra de peligro",
      "suelta tinta y sale a chorro por el sifón",
      "le enseñas a volver y a avisar con un color",
      "avisa con su color de alarma y señala con un brazo",
    ], ["le asustas de verdad", "le enseñas a esconderse y no avisar"], "Derby 2014, Mar. Drugs 12: 2700 (la tinta de los cefalópodos); avisar con colores: ficción"),
  },
];

/** Her motions as she teaches (she talks, shows, praises). */
export const PASOS_LECCIONES: Readonly<Record<string, readonly MotionId[]>> = Object.fromEntries(LECCIONES.map((l) => [l.id, l.procedure.steps.map((_, i) => (["pedir", "respirar", "pedir", "dar-mano"] as const)[i % 4]!)]));
