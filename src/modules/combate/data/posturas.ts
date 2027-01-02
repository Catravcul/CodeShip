import { P, type Postura } from "../domain/postura";

/**
 * LAS POSTURAS DEL COMBATE (Berón 2026-12-17: «cual es la mejor escuela de defensa personal? Kravmaga? Mma?… ponerla en
 * las posturas correctas… ya sea para esquivar o bloquear o atacar»). The fight in a cage is MMA (artes marciales
 * mixtas: its rules, the Unified Rules of MMA, are the ones the octagon is built for); what she uses inside it is what
 * MMA mixes: Muay Thai's guard, check and knee, boxing's jab, cross and ducking, and Brazilian jiu-jitsu's escape from a
 * rear choke. Krav Maga is a self-defence system for the street (no rounds, no referee, groin and eyes allowed): not a
 * sport one can fight in a cage for money.
 *
 * Shapes from the usual coaching of each technique (sources in docs/design/ring-combate.md); the angles are ours, on the
 * cube figure (orthodox stance: left foot and left hand forward). Each one must be reachable by moving the six points
 * (data/posturas.test.ts).
 */
export type Tecnica = "guardia" | "escudo" | "agacharse" | "chequeo" | "jab" | "directo" | "rodillazo" | "teep";

export interface PosturaCombate {
  readonly id: Tecnica;
  readonly nombre: string;
  /** What it is for and how it is done, in one or two lines (shown with the silhouette). */
  readonly como: string;
  readonly tipo: "guardia" | "bloqueo" | "esquiva" | "ataque";
  readonly postura: Postura;
}

/** Hands up by the cheeks, elbows in, chin down, left foot forward, knees soft. */
const GUARDIA = P({ rootY: 0.9, torso: 0.15, headX: 0.15, shoulderX: [-0.95, -0.75], shoulderZ: [-0.2, 0.2], elbow: [-2.2, -2.3], hip: [-0.3, 0.25], hipZ: [0.06, -0.06], knee: [0.3, 0.35] });

export const POSTURAS: Readonly<Record<Tecnica, PosturaCombate>> = {
  guardia: { id: "guardia", nombre: "Guardia", tipo: "guardia", como: "Manos a la altura de las mejillas, codos pegados, barbilla abajo, pie izquierdo delante y rodillas flexionadas.", postura: GUARDIA },
  escudo: {
    id: "escudo",
    nombre: "Escudo alto",
    tipo: "bloqueo",
    como: "Contra un golpe a la cabeza: los antebrazos suben delante de la cara, los guantes en la frente, y el cuerpo se encoge un poco.",
    postura: P({ rootY: 0.86, torso: 0.28, headX: 0.3, shoulderX: [-2.0, -2.0], shoulderZ: [-0.3, 0.3], elbow: [-2.1, -2.1], hip: [-0.35, 0.25], hipZ: [0.06, -0.06], knee: [0.45, 0.45] }),
  },
  agacharse: {
    id: "agacharse",
    nombre: "Agacharse (esquiva)",
    tipo: "esquiva",
    como: "Contra un gancho: doblar las rodillas y bajar la cadera, sin bajar las manos, para que el golpe pase por encima.",
    postura: P({ rootY: 0.68, torso: 0.45, headX: 0.1, shoulderX: [-1.1, -0.9], shoulderZ: [-0.2, 0.2], elbow: [-2.2, -2.3], hip: [-1.0, -0.55], hipZ: [0.15, -0.15], knee: [1.25, 1.2] }),
  },
  chequeo: {
    id: "chequeo",
    nombre: "Chequeo de patada baja",
    tipo: "bloqueo",
    como: "Contra una patada al muslo: levantar la rodilla delantera hacia fuera para recibirla con la espinilla.",
    postura: P({ rootY: 0.92, torso: 0.2, headX: 0.15, shoulderX: [-0.95, -0.75], shoulderZ: [-0.2, 0.2], elbow: [-2.2, -2.3], hip: [-1.15, 0.2], hipZ: [0.4, -0.06], knee: [1.6, 0.25] }),
  },
  jab: {
    id: "jab",
    nombre: "Jab",
    tipo: "ataque",
    como: "La mano de delante sale recta a la cara del rival y vuelve; la otra mano no se mueve de la mejilla.",
    postura: P({ rootY: 0.9, torso: 0.2, headX: 0.15, shoulderX: [-1.8, -0.75], shoulderZ: [-0.12, 0.2], elbow: [-0.1, -2.3], hip: [-0.35, 0.25], hipZ: [0.06, -0.06], knee: [0.35, 0.35] }),
  },
  directo: {
    id: "directo",
    nombre: "Directo",
    tipo: "ataque",
    como: "La mano de atrás cruza recta con el giro de la cadera y del pie de atrás; la de delante protege la cara.",
    postura: P({ rootY: 0.89, torso: 0.3, headX: 0.15, shoulderX: [-0.95, -1.85], shoulderZ: [-0.2, 0.05], elbow: [-2.2, -0.1], hip: [-0.45, 0.35], hipZ: [0.06, -0.06], knee: [0.45, 0.25] }),
  },
  rodillazo: {
    id: "rodillazo",
    nombre: "Rodillazo",
    tipo: "ataque",
    como: "En el clinch: las manos sujetan la nuca del rival y la rodilla de atrás sube recta al cuerpo.",
    postura: P({ rootY: 0.93, torso: 0.05, headX: 0.1, shoulderX: [-1.45, -1.45], shoulderZ: [-0.15, 0.15], elbow: [-1.3, -1.3], hip: [-0.1, -1.6], hipZ: [0.05, 0], knee: [0.15, 2.2] }),
  },
  teep: {
    id: "teep",
    nombre: "Patada frontal (teep)",
    tipo: "ataque",
    como: "Para separar al que entra: la rodilla delantera sube y el pie empuja recto al abdomen; el cuerpo se echa un poco atrás.",
    postura: P({ rootY: 0.92, torso: -0.12, headX: 0.15, shoulderX: [-0.95, -0.75], shoulderZ: [-0.2, 0.2], elbow: [-2.2, -2.3], hip: [-1.45, 0.15], hipZ: [0.05, -0.05], knee: [0.25, 0.2] }),
  },
};
