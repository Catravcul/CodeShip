/**
 * What the giant bee is taught (Berón 2026-12-07: «la abeja gigante debe seguir la lógica del pulpo… entrenado para
 * realizar tareas adecuadas a su tamaño»; the octopus's: sanctuary-one/data/pulpo-lecciones.ts). In order: speech by a
 * child's milestones, drawing by a child's stages, then her own abilities as a worker, which are the tasks of her
 * jornada (domain/abeja-miembro.ts). Taught on her perch on the island; she answers in her way (s3-abeja.ts): her wings
 * buzz while she speaks, she draws flying, she dances, she carries.
 *
 * Her human intelligence is ficción; each milestone and each ability, real: a child's speech (CDC, «Learn the Signs.
 * Act Early», 2022) and drawing (Lowenfeld y Brittain 1987; Gesell); the bee's: the vibrations she signals with (Nieh
 * 1993), shapes and symmetry (Giurfa et al. 1996), the waggle dance (von Frisch 1967), counting (Dacke y Srinivasan
 * 2008), flower constancy (Chittka, Thomson y Waser 1999), her loads (Winston 1987), her guard and the «I see you»
 * shaking of A. cerana at hornets (Tan et al. 2012).
 */
import type { Procedure } from "@modules/sanctuary-one/data/retos";

export interface LeccionAbeja {
  readonly id: string;
  readonly icon: string;
  readonly area: "hablar" | "dibujar" | "entrenar";
  readonly procedure: Procedure;
  /** How the bee shows it (s3-abeja.ts): her wings buzz, she draws flying, dances, carries, at the flowers, shakes. */
  readonly muestra: "zumbido" | "vuelo" | "danza" | "carga" | "flores" | "alarma";
}

const P = (id: string, title: string, scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind: "programar-animal", reward: "compania", scenario, steps, wrong, source, reality: "real" });

export const LECCIONES_ABEJA: readonly LeccionAbeja[] = [
  {
    id: "abe-balbuceo",
    icon: "🗣️",
    area: "hablar",
    muestra: "zumbido",
    procedure: P("abe-balbuceo", "Balbuceo: hablar por turnos", "La abeja recién nacida te mira con sus ojos compuestos: háblale como a un bebé y espera su respuesta", [
      "le hablas despacio, delante de su cabeza",
      "imita tus sonidos haciendo vibrar las alas",
      "le respondes: hablar por turnos, tú, ella, tú",
      "le sonríes cada vez que te imita",
    ], ["le hablas sin mirarla y sin esperar", "le gritas para que te oiga"], "CDC, «Learn the Signs. Act Early» (balbuceo y turnos, 6–9 meses); las abejas se hablan con vibraciones (Nieh 1993, Behav. Ecol. Sociobiol. 33: 51); su voz: ficción"),
  },
  {
    id: "abe-palabras",
    icon: "💬",
    area: "hablar",
    muestra: "zumbido",
    procedure: P("abe-palabras", "Primeras palabras", "Ya balbucea: dale nombre a lo que mira", [
      "nombras lo que mira: flor, agua, Doménica",
      "repite una palabra, a su manera",
      "la usa para pedir: «néctar»",
      "le das lo que pide y repites bien la palabra",
    ], ["le corriges cada sonido", "no le das lo que pide aunque lo nombre"], "CDC, «Learn the Signs. Act Early» (primeras palabras, 12–15 meses)"),
  },
  {
    id: "abe-frases",
    icon: "🧩",
    area: "hablar",
    muestra: "zumbido",
    procedure: P("abe-frases", "Dos palabras juntas", "Junta palabras: enséñale a pedir y a contar", [
      "dices dos palabras juntas: «más néctar»",
      "las repite juntas",
      "le enseñas «¿dónde está?» y escondes una flor",
      "la busca y dice dónde: «flor, árbol»",
    ], ["le hablas solo con palabras sueltas", "le das la flor sin dejarla buscar"], "CDC, «Learn the Signs. Act Early» (frases de dos palabras, 24 meses)"),
  },
  {
    id: "abe-conversar",
    icon: "❓",
    area: "hablar",
    muestra: "zumbido",
    procedure: P("abe-conversar", "Conversar y preguntar", "Ya habla: conversad", [
      "le preguntas qué ha visto desde la punta",
      "te lo cuenta con frases de tres o cuatro palabras",
      "te pregunta «¿por qué?»",
      "le contestas con calma y le devuelves la pregunta",
    ], ["contestas «porque sí»", "no la dejas terminar la frase"], "CDC, «Learn the Signs. Act Early» (conversación y preguntas, 3–4 años)"),
  },
  {
    id: "abe-garabatos",
    icon: "🖍️",
    area: "dibujar",
    muestra: "vuelo",
    procedure: P("abe-garabatos", "Garabatos en el aire", "Que dibuje volando: su vuelo deja una estela de polen sobre la isla", [
      "le enseñas a volar despacio sobre la hierba",
      "suelta un poco de polen al volar",
      "hace garabatos: líneas, rizos y espirales",
      "le pones nombre a lo que hizo",
    ], ["le dices que lo haga «bien»", "le borras el dibujo en cuanto termina"], "Lowenfeld y Brittain 1987 (la etapa del garabato, 2–4 años); dibujar con polen volando: ficción"),
  },
  {
    id: "abe-formas",
    icon: "⭕",
    area: "dibujar",
    muestra: "vuelo",
    procedure: P("abe-formas", "Formas: círculo, cruz y cuadrado", "Las abejas distinguen formas y simetrías: ahora que las dibuje", [
      "dibujas un círculo y lo copia volando",
      "dibujas una cruz y la copia",
      "dibujas un cuadrado: le cuesta más",
      "lo repite hasta cerrar las cuatro esquinas",
    ], ["le pides el cuadrado antes que el círculo", "le enseñas solo una forma"], "Gesell (copiar el círculo hacia los 3 años, la cruz a los 4, el cuadrado hacia los 4–5); Giurfa et al. 1996, Nature 382: 458 (las abejas aprenden la simetría)"),
  },
  {
    id: "abe-flor",
    icon: "🌲",
    area: "dibujar",
    muestra: "vuelo",
    procedure: P("abe-flor", "Dibujar lo que ve: un cedro", "Desde la punta se ven los pisos de ramas de los cedros colosales: que dibuje uno", [
      "miráis juntas un cedro colosal",
      "lo dibuja con un tronco y sus ramas en pisos",
      "le preguntas qué es cada parte",
      "añade sus raíces bajo el agua y su nombre",
    ], ["le dibujas tú el cedro", "le dices que no se parece"], "Lowenfeld y Brittain 1987 (preesquema: dibujar lo que se conoce, 4–7 años)"),
  },
  {
    id: "abe-danza",
    icon: "💃",
    area: "entrenar",
    muestra: "danza",
    procedure: P("abe-danza", "La danza: decir dónde", "Las abejas dicen dónde está la comida bailando: que se lo cuente a los insectos gigantes", [
      "escondes una flor con néctar en un árbol",
      "la encuentra y vuelve al posadero",
      "baila el meneo: el ángulo dice la dirección, el meneo la distancia",
      "los insectos que la miran vuelan a la flor",
    ], ["le dices tú dónde está", "le pides que baile sin haberla visto"], "von Frisch 1967, The Dance Language and Orientation of Bees (Harvard); A. cerana baila igual (Oldroyd y Wongsiri 2006)"),
  },
  {
    id: "abe-contar",
    icon: "🔢",
    area: "entrenar",
    muestra: "danza",
    procedure: P("abe-contar", "Contar hasta cuatro", "Para llevar la cuenta de las flores y las cargas", [
      "pones marcas en fila hasta una flor",
      "aprende que está tras la tercera marca",
      "cambias la distancia entre marcas: sigue en la tercera",
      "cuenta hasta cuatro, y entiende el cero",
    ], ["mueves la flor sin mover las marcas", "le das el premio sin contar"], "Dacke y Srinivasan 2008, Anim. Cogn. 11: 683 (cuentan hasta cuatro); Howard et al. 2018, Science 360: 1124 (el cero)"),
  },
  {
    id: "abe-polinizar",
    icon: "🌼",
    area: "entrenar",
    muestra: "flores",
    procedure: P("abe-polinizar", "Polinizar: de flor en flor de la misma especie", "Las glicinias de los árboles colosales quedan demasiado altas: que las polinice ella", [
      "le enseñas un racimo de glicinia en flor",
      "liba el néctar y el polen se le pega al cuerpo",
      "vuela a otro racimo de glicinia, no a otra flor",
      "lo repite racimo a racimo, árbol a árbol",
    ], ["la mandas a cualquier flor que vea", "le lavas el polen entre flor y flor"], "Chittka, Thomson y Waser 1999, Naturwissenschaften 86: 361 (la constancia floral de las abejas)"),
  },
  {
    id: "abe-cargar",
    icon: "📦",
    area: "entrenar",
    muestra: "carga",
    procedure: P("abe-cargar", "Llevar cargas", "Una obrera lleva en el buche casi la mitad de su peso: que lleve cargas de su tamaño", [
      "le das una cesta ligera con un asa",
      "la coge con las patas y despega despacio",
      "la lleva al muelle de la orilla y la deja",
      "le subes la carga poco a poco, sin pasar de su fuerza",
    ], ["le cargas de golpe todo lo que puede", "le pides que la lleve en la boca"], "Winston 1987, The Biology of the Honey Bee (cargas de néctar de unos 40 mg, cerca de la mitad de su peso); llevar cestas: ficción"),
  },
  {
    id: "abe-vigilar",
    icon: "🛡️",
    area: "entrenar",
    muestra: "alarma",
    procedure: P("abe-vigilar", "Vigilar: avisar sin picar", "Para hacer guardia en la nave: reconocer a los suyos y avisar del peligro", [
      "le enseñas a reconocer a los del santuario por su olor",
      "le enseñas un avispón de mentira ante la entrada",
      "en vez de picar, sacude el abdomen: «te he visto»",
      "avisa a todos con su zumbido y vuelve a su sitio",
    ], ["le enseñas a picar a todo el que llega", "la asustas de verdad"], "Tan et al. 2012, Anim. Behav. 83: 879 (A. cerana sacude el abdomen ante el avispón: «te he visto»); Downs y Ratnieks 2000, Behav. Ecol. 11: 326 (las guardianas reconocen el olor)"),
  },
];
