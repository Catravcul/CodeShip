/**
 * What the giant pig is taught (T63, D67; what the octopus was taught in sanctuary 1, data/pulpo-lecciones.ts, which
 * stays for sanctuary 2): like a human baby, speech by a child's milestones, drawing by a child's stages, then its own
 * abilities as a pig. Doménica teaches each as a challenge beside it; it answers in its way (s1-cerdo.ts).
 *
 * Its human intelligence is ficción; each milestone and each ability, real: a child's speech (CDC, «Learn the Signs. Act
 * Early», 2022) and drawing (Lowenfeld y Brittain 1987; Gesell); pigs' calls that carry their emotions (Briefer et al.
 * 2022, Scientific Reports 12: 3409), pigs that move a cursor with a joystick (Croney y Boysen 2021, Frontiers in
 * Psychology 12: 631755), that use a mirror (Broom et al. 2009, Animal Behaviour 78: 1037), that follow or mislead
 * another to food (Held et al. 2000, Animal Behaviour 59: 569), that tell a known handler from a stranger (Tanida y
 * Nagano 1998, Applied Animal Behaviour Science 56: 249), and their nose (the truffle hogs).
 */
import type { MotionId } from "./animaciones";
import type { Procedure } from "./retos";

export interface LeccionCerdo {
  readonly id: string;
  readonly icon: string;
  readonly area: "hablar" | "dibujar" | "entrenar";
  readonly procedure: Procedure;
  /** How the pig shows it (s1-cerdo.ts): its voice (alert, head up), its snout (rooting), its whole body walking. */
  readonly muestra: "voz" | "hocico" | "andar";
}

const P = (id: string, title: string, scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind: "programar-animal", reward: "compania", scenario, steps, wrong, source, reality: "real" });

export const LECCIONES_CERDO: readonly LeccionCerdo[] = [
  {
    id: "cer-balbuceo", icon: "🗣️", area: "hablar", muestra: "voz",
    procedure: P("cer-balbuceo", "Balbuceo: hablar por turnos", "El lechón te mira y gruñe bajito: háblale como a un bebé y espera su respuesta", [
      "le hablas despacio, mirándolo",
      "te responde con gruñidos cortos",
      "le respondes: hablar por turnos, tú, él, tú",
      "le rascas detrás de la oreja cada vez que te imita",
    ], ["le hablas sin mirarlo y sin esperar", "le gritas cuando chilla"], "CDC, «Learn the Signs. Act Early» (balbuceo y turnos, 6–9 meses); Briefer et al. 2022, Scientific Reports 12: 3409 (los gruñidos del cerdo dicen su emoción)"),
  },
  {
    id: "cer-palabras", icon: "💬", area: "hablar", muestra: "voz",
    procedure: P("cer-palabras", "Primeras palabras", "Ya balbucea: dale nombre a lo que mira", [
      "nombras lo que mira: agua, bellota, Doménica",
      "repite una palabra, a su manera",
      "la usa para pedir: «bellota»",
      "le das lo que pide y repites bien la palabra",
    ], ["le corriges cada sonido", "no le das lo que pide aunque lo nombre"], "CDC, «Learn the Signs. Act Early» (primeras palabras, 12–15 meses)"),
  },
  {
    id: "cer-frases", icon: "🧩", area: "hablar", muestra: "voz",
    procedure: P("cer-frases", "Dos palabras juntas", "Junta palabras: enséñale a pedir y a contar lo que siente", [
      "dices dos palabras juntas: «más agua»",
      "las repite juntas",
      "dice cómo está: «calor, barro»",
      "le contestas con lo que pide",
    ], ["le pides frases largas", "no le contestas"], "CDC, «Learn the Signs. Act Early» (dos palabras juntas, 2 años)"),
  },
  {
    id: "cer-conversar", icon: "🗨️", area: "hablar", muestra: "voz",
    procedure: P("cer-conversar", "Conversar", "Que te cuente su día", [
      "le preguntas qué ha hecho",
      "te cuenta lo que ha encontrado en el bosque",
      "le preguntas por los maestros",
      "responde y te pregunta a ti",
    ], ["le haces solo preguntas de sí o no", "terminas tú sus frases"], "CDC, «Learn the Signs. Act Early» (conversa en frases, 3–4 años)"),
  },
  {
    id: "cer-garabato", icon: "🖍️", area: "dibujar", muestra: "hocico",
    procedure: P("cer-garabato", "Garabatos con el hocico", "Un tablero de barro liso: que lo pinte con el hocico", [
      "le das un tablero de barro liso",
      "lo toca con el disco del hocico",
      "deja surcos: garabatos",
      "lo celebras y le das otro tablero",
    ], ["le guías el hocico", "le borras el garabato"], "Lowenfeld y Brittain 1987, Creative and Mental Growth (la etapa del garabato); el cerdo pintor: Pigcasso, https://en.wikipedia.org/wiki/Pigcasso"),
  },
  {
    id: "cer-palanca", icon: "🕹️", area: "dibujar", muestra: "hocico",
    procedure: P("cer-palanca", "Dibujar con una palanca", "Una pantalla y una palanca grande: que lleve el cursor a la pared que brilla", [
      "le enseñas la palanca y la pantalla",
      "la empuja con el hocico y el cursor se mueve",
      "lleva el cursor hasta la pared que brilla",
      "dibuja una línea a donde le pides",
    ], ["le das la recompensa aunque no acierte", "le cambias la pantalla cada vez"], "Croney y Boysen 2021, «Acquisition of a joystick-operated video game task by pigs», Frontiers in Psychology 12: 631755"),
  },
  {
    id: "cer-formas", icon: "⭕", area: "dibujar", muestra: "hocico",
    procedure: P("cer-formas", "Formas: círculo y cruz", "Copia formas como un niño de 3 y 4 años", [
      "dibujas un círculo y él lo copia",
      "dibujas una cruz y la copia",
      "dibuja un cerdo con un círculo y cuatro patas",
      "dibuja a la gallina maestra a su lado",
    ], ["le das la forma hecha", "le pides un dibujo realista"], "Gesell (copiar un círculo hacia los 3 años y una cruz hacia los 4); Lowenfeld y Brittain 1987 (preesquema)"),
  },
  {
    id: "cer-espejo", icon: "🪞", area: "entrenar", muestra: "andar",
    procedure: P("cer-espejo", "Usar un espejo", "Escondes su comida detrás de un muro: solo se ve en un espejo", [
      "le dejas cinco horas con un espejo",
      "escondes un cuenco que solo se ve reflejado",
      "mira el espejo y se da la vuelta",
      "va derecho al cuenco de verdad",
    ], ["va hacia el espejo a buscarlo", "le enseñas tú dónde está"], "Broom, Sena y Moynihan 2009, Animal Behaviour 78: 1037–1041 (7 de 8 cerdos encontraron el cuenco en 23 s)"),
  },
  {
    id: "cer-olfato", icon: "🍄", area: "entrenar", muestra: "hocico",
    procedure: P("cer-olfato", "Buscar con el olfato", "Para su jornada: encontrar setas y raíces en el bosque sin comérselas", [
      "le das a oler una seta",
      "la busca hozando con el hocico",
      "la encuentra y se para",
      "la cambias por una bellota",
    ], ["le dejas comerse la seta", "lo atas para que no hoce"], "Los cerdos truferos: https://en.wikipedia.org/wiki/Truffle_hog (su olfato encuentra trufas bajo tierra)"),
  },
  {
    id: "cer-guiar", icon: "🧭", area: "entrenar", muestra: "andar",
    procedure: P("cer-guiar", "Guiar a otros a la comida", "Para la guardia: que sepa guiar, no solo esconder", [
      "le enseñas dónde está la comida",
      "otro cerdo lo sigue",
      "en vez de despistarlo, lo guía",
      "comen juntos",
    ], ["lo premias por engañar al otro", "le quitas la comida al llegar"], "Held, Mendl, Devereux y Byrne 2000, Animal Behaviour 59: 569–576 (el buscador informado); guiar en vez de despistar: ficción"),
  },
  {
    id: "cer-personas", icon: "👥", area: "entrenar", muestra: "voz",
    procedure: P("cer-personas", "Conocer a cada persona", "Para cuidar el santuario: saber quién es de aquí", [
      "le presentas a Doménica y a otro miembro",
      "se acerca a quien le cuida",
      "le presentas a alguien nuevo",
      "lo distingue y avisa con un gruñido",
    ], ["le asustas para que desconfíe", "le das de comer cualquiera"], "Tanida y Nagano 1998, Applied Animal Behaviour Science 56: 249–260 (los cerdos distinguen a su cuidador de un extraño)"),
  },
  {
    // T77 (D97, Berón 2026-12-11: «las gallinas nunca se pidieron, se deben retirar solo nos quedamos con la gallina
    // maestra»): ya no cuida de una bandada; aprende de la gallina maestra su doble alarma.
    id: "cer-alarma", icon: "🐔", area: "entrenar", muestra: "andar",
    procedure: P("cer-alarma", "La alarma de la gallina maestra", "Que distinga el peligro del cielo del de tierra", [
      "la gallina maestra le enseña sus dos alarmas",
      "oye la del cielo y se esconde bajo techo",
      "oye la de tierra y se pone alerta",
      "avisa con un gruñido a quien está cerca",
    ], ["corre a ciegas con cualquier alarma", "no hace caso a la gallina"], "Evans, Evans y Marler 1993, Animal Behaviour 46: 23–38 (la gallina da una alarma para las rapaces y otra para los depredadores de tierra); que se la enseñe al cerdo, ficción (D97)"),
  },
];

/** Her motions as she teaches (she talks, shows, praises). */
export const PASOS_LECCIONES_CERDO: Readonly<Record<string, readonly MotionId[]>> = Object.fromEntries(LECCIONES_CERDO.map((l) => [l.id, l.procedure.steps.map((_, i) => (["pedir", "respirar", "pedir", "dar-mano"] as const)[i % 4]!)]));
