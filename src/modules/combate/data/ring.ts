import type { Intercambio } from "../domain/ronda";
import { P, type Postura } from "../domain/postura";
import { POSTURAS } from "./posturas";

/**
 * EL RING (Berón 2026-12-17: «te he pasado imagen del ring, crealo realista»): an MMA cage as the UFC's Octagon, the one
 * in his picture (eight sides, black posts and padding, black vinyl chain-link, canvas with logos, steps up to the gate,
 * judges' tables at the apron, crowd round it, a lighting truss and big screens). Numbers: Wikipedia, «Mixed martial arts
 * cage» (citing the UFC): https://en.wikipedia.org/wiki/Mixed_martial_arts_cage
 */
export const OCTAGONO = {
  /** Across, between opposite sides: 30 ft (the UFC also uses a 25 ft one, 7,6 m, for small venues). */
  anchoM: 9.1,
  /** Fence over the canvas: 6 ft. */
  vallaM: 1.8,
  /** The platform raises the canvas 4 ft from the floor. */
  plataformaM: 1.2,
  /** «Two entry-exit gates opposite each other». */
  puertas: 2,
  fuente: "Wikipedia, Mixed martial arts cage: 30 ft (9,1 m) de ancho, valla de 6 ft (1,8 m) de malla metálica forrada de vinilo negro, acolchado arriba y entre los ocho tramos, plataforma de 4 ft (1,2 m), dos puertas opuestas: https://en.wikipedia.org/wiki/Mixed_martial_arts_cage",
} as const;

/** A round: 5 minutes, 1 minute between rounds (Unified Rules of MMA, ABC). Her fights: 3 rounds. */
export const ASALTO = { minutos: 5, descansoMin: 1, asaltos: 3, fuente: "Association of Boxing Commissions, Unified Rules of Mixed Martial Arts (2017): asaltos de 5 min con 1 min de descanso; 3 asaltos (5 en los títulos): https://www.abcboxing.com/unified-rules-mma/" } as const;

/** Her rival (ours): a strong, quick fighter of her weight. */
export const RIVAL = { nombre: "Valeska «la Grúa» Ortiz", estatura: 1.72 } as const;

/**
 * Round 2, her first mission as a human (Berón: «el siguiente round sería la primera misión del jugador sobre domenica
 * como humana, ganar el ring»): the rival attacks and opens; she answers with the right posture each time.
 */
export const ASALTO_2: readonly Intercambio[] = [
  { rival: "Valeska lanza un jab a tu cara", tecnica: "escudo", gesto: "jab" },
  { rival: "Valeska suelta una patada baja a tu muslo de delante", tecnica: "chequeo", gesto: "patada-baja" },
  { rival: "Valeska lanza un gancho de derecha", tecnica: "agacharse", gesto: "gancho" },
  { rival: "Valeska baja la guardia al recuperarse: ¡ahora!", tecnica: "jab", gesto: "abre" },
  { rival: "Sigue abierta: remata con la mano de atrás", tecnica: "directo", gesto: "abre" },
  { rival: "Valeska te agarra en el clinch", tecnica: "rodillazo", gesto: "clinch" },
  { rival: "Valeska avanza para encerrarte contra la valla", tecnica: "teep", gesto: "avanza" },
];

/**
 * EL DESPERTAR EN EL RING (Berón 2026-12-17: «cuando entra en el lago estelar, despierta… perdió la consciencia unos
 * segundos en un ring… cayó en una llave que la durmió esos segundos y cuando despierte debe luchar para zafarse con su
 * fuerza y elasticidad y luego debe devolver al adversario ataques y luego se detienen porque se acaba el tiempo»).
 *
 * The hold: a rear naked choke (mata leão) from her back with the rival's legs hooked in, the commonest finish in MMA.
 * Real: a blood choke puts someone out in ~10 s and they come back in seconds; a referee who sees her go limp stops the
 * fight. Ours (licence): she «goes out» only for a heartbeat that the referee does not see, while her hands still
 * fight the arm, and the dream is that instant. The escape is jiu-jitsu's: two hands on the choking forearm (two-on-one),
 * chin tucked into the elbow, the shoulders slid down to the mat to the choking arm's side, turning in to face her and
 * coming up on top (sources in docs/design/ring-combate.md).
 */
export interface Tiempo {
  readonly id: string;
  /** Seconds it lasts. */
  readonly s: number;
  /** Her words: a thought (in parentheses) or what is heard. */
  readonly texto: string;
}

export const DESPERTAR: readonly Tiempo[] = [
  { id: "sueno", s: 4, texto: "(Plasma… ruedas de luz… otra vez ese sueño)" },
  { id: "ojos", s: 2.5, texto: "(¿El ring? Me ha dormido… unos segundos)" },
  { id: "manos", s: 2.5, texto: "Dos manos al antebrazo que ahoga: tira hacia abajo" },
  { id: "barbilla", s: 2, texto: "La barbilla al codo: el aire vuelve" },
  { id: "deslizar", s: 2.5, texto: "Los hombros resbalan a la lona, del lado del brazo que ahoga" },
  { id: "girar", s: 2.5, texto: "Gira hacia ella y sale por arriba" },
  { id: "golpes", s: 3, texto: "Se levanta y le devuelve un jab, un directo y otro jab" },
  { id: "campana", s: 3, texto: "¡Campana! Fin del primer asalto" },
];

/** After the fight (Berón: «saldrá de la jaula y se acercará a saludar a kushal que la estará esperando abajo»). */
export const SALUDO_KUSHAL = { dice: "Kushal: «¡Esa salida del mata leão! Por un momento pensé que te habías ido»", ella: "(Me había ido… a otro sitio)" } as const;


/** The rival's moves (the scene plays them on her figure; the same orthodox guard as Doménica's). */
export const GESTOS_RIVAL: Readonly<Record<Intercambio["gesto"] | "guardia" | "golpeada" | "celebra", Postura>> = {
  guardia: POSTURAS.guardia.postura,
  jab: POSTURAS.jab.postura,
  gancho: P({ rootY: 0.88, torso: 0.3, headX: 0.15, shoulderX: [-0.95, -1.5], shoulderZ: [-0.2, -1.3], elbow: [-2.2, -1.5], hip: [-0.35, 0.3], hipZ: [0.06, -0.06], knee: [0.4, 0.3] }),
  "patada-baja": P({ rootY: 0.92, torso: -0.1, headX: 0.15, shoulderX: [-0.95, 0.4], shoulderZ: [-0.2, -0.5], elbow: [-2.2, -0.6], hip: [0.05, -1.0], hipZ: [0.05, 0.45], knee: [0.2, 0.25] }),
  clinch: P({ rootY: 0.9, torso: 0.25, shoulderX: [-1.6, -1.6], shoulderZ: [-0.2, 0.2], elbow: [-1.2, -1.2], hip: [-0.3, 0.2], knee: [0.3, 0.3] }),
  avanza: P({ rootY: 0.88, torso: 0.3, headX: 0.15, shoulderX: [-1.1, -1.0], shoulderZ: [-0.2, 0.2], elbow: [-2.0, -2.1], hip: [-0.6, 0.35], hipZ: [0.06, -0.06], knee: [0.5, 0.3] }),
  abre: P({ rootY: 0.92, torso: -0.15, headX: -0.2, shoulderX: [-0.4, -0.3], shoulderZ: [0.25, -0.25], elbow: [-1.2, -1.1], hip: [-0.2, 0.2], knee: [0.2, 0.2] }),
  golpeada: P({ rootY: 0.86, torso: -0.35, headX: -0.4, shoulderX: [-0.6, -0.5], shoulderZ: [0.3, -0.3], elbow: [-1.6, -1.6], hip: [-0.1, 0.35], knee: [0.45, 0.2] }),
  celebra: P({ shoulderX: [-0.2, -3.0], shoulderZ: [0.1, -0.2], elbow: [0, -0.2] }),
};

/** The wake-up's postures (her and the rival on the canvas), by beat. */
export const DESPERTAR_POSTURAS: Readonly<Record<string, { readonly ella: Postura; readonly rival: Postura }>> = {
  ahogo: {
    ella: P({ rootY: 0.34, rootX: -0.4, headX: 0.5, hip: [-1.35, -1.35], hipZ: [0.25, -0.25], knee: [0.35, 0.35], shoulderX: [-0.2, -0.25], shoulderZ: [0.2, -0.2], elbow: [-0.3, -0.3] }),
    rival: P({ rootY: 0.3, rootX: -0.6, torso: 0.2, hip: [-1.45, -1.45], hipZ: [0.5, -0.5], knee: [0.7, 0.7], shoulderX: [-1.3, -1.2], shoulderZ: [-0.9, 0.7], elbow: [-2.3, -2.4] }),
  },
  manos: {
    ella: P({ rootY: 0.34, rootX: -0.4, headX: 0.3, hip: [-1.35, -1.35], hipZ: [0.25, -0.25], knee: [0.45, 0.45], shoulderX: [-2.3, -2.1], shoulderZ: [-0.35, 0.35], elbow: [-1.9, -2.0] }),
    rival: P({ rootY: 0.3, rootX: -0.6, torso: 0.2, hip: [-1.45, -1.45], hipZ: [0.5, -0.5], knee: [0.7, 0.7], shoulderX: [-1.3, -1.2], shoulderZ: [-0.9, 0.7], elbow: [-2.3, -2.4] }),
  },
  barbilla: {
    ella: P({ rootY: 0.32, rootX: -0.45, headX: 0.75, hip: [-1.3, -1.3], hipZ: [0.3, -0.3], knee: [0.6, 0.6], shoulderX: [-2.3, -2.2], shoulderZ: [-0.3, 0.3], elbow: [-1.7, -1.8] }),
    rival: P({ rootY: 0.3, rootX: -0.65, torso: 0.15, hip: [-1.45, -1.45], hipZ: [0.5, -0.5], knee: [0.7, 0.7], shoulderX: [-1.2, -1.2], shoulderZ: [-0.7, 0.7], elbow: [-2.0, -2.4] }),
  },
  deslizar: {
    ella: P({ rootY: 0.22, rootX: -1.1, headX: 0.6, hip: [-0.9, -1.2], hipZ: [0.3, -0.2], knee: [1.2, 0.8], shoulderX: [-2.2, -2.2], shoulderZ: [-0.2, 0.3], elbow: [-1.6, -1.8] }),
    rival: P({ rootY: 0.24, rootX: -1.0, torso: 0.1, hip: [-1.2, -1.2], hipZ: [0.5, -0.5], knee: [0.9, 0.9], shoulderX: [-1.0, -0.9], shoulderZ: [-0.3, 0.5], elbow: [-1.5, -1.8] }),
  },
  girar: {
    ella: P({ rootY: 0.6, torso: 0.6, headX: 0.2, hip: [-1.4, -1.4], hipZ: [0.25, -0.25], knee: [2.2, 2.2], shoulderX: [-1.4, -1.2], shoulderZ: [-0.2, 0.2], elbow: [-1.6, -2.0] }),
    rival: P({ rootY: 0.22, rootX: -1.35, torso: 0.2, hip: [-1.0, -1.1], hipZ: [0.4, -0.4], knee: [1.2, 1.2], shoulderX: [-1.8, -1.8], shoulderZ: [-0.3, 0.3], elbow: [-2.2, -2.2] }),
  },
};
