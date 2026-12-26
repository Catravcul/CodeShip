import { SAB_MAP } from "../data/sab-map";
import { HABITATS } from "./habitats";
import { OPCIONES_HORNEADO } from "./horneado-opciones";
import { KOPJES } from "./relieve";
import type { Bloque } from "./rocas";
import { h01 } from "./ruido";
import { REJILLA_SUELTOS } from "./sueltos";

/**
 * LOS REFUGIOS DE LA FAUNA DE LA SABANA NUEVA: la madriguera de los cachorros de los licaones (lámina FAU-021), las de
 * la piara de facóqueros (FAU-020) y la cueva de la leoparda al pie de su kopje (FAU-012). Puro y siempre igual: de
 * aquí salen lo que se dibuja (adapters/three/sabana-refugios.ts), la roca de la cueva, que se pisa como la de los
 * kopjes (rocas.ts), y la tierra desnuda a su pie (sueltos.ts `rejillaSueltos`).
 */
export const MADRIGUERA = {
  /** The mouth, m wide, and the spoil heap round it, m across and m tall (in the game: doubled, like all that lives). */
  boca: 0.7,
  monton: 1.7,
  alto: 0.6,
  /** How many the sounder keeps within a run of where it grazes. */
  deLaPiara: 3,
  fuente:
    "Wikipedia, https://en.wikipedia.org/wiki/Common_warthog («they often occupy abandoned burrows of aardvarks»; «The common warthog commonly reverses into burrows, with its head facing the opening»); Animal Diversity Web, https://animaldiversity.org/accounts/Lycaon_pictus/ (la madriguera de los cachorros del licaón: «usually an abandoned aardvark hole»)",
  etiqueta: "real",
  nuestro:
    "Nuestro: las medidas (una boca de 0,7 m, por la que cabe un facóquero adulto, en un montón bajo de la tierra sacada), que la piara tenga tres y dónde cae cada una. No se entra: el hueco no está excavado en el relieve, es la sombra de su boca.",
} as const;

export const CUEVA = {
  /** The mouth between its two pillars, m wide and m tall (in the game). */
  ancho: 3,
  alto: 2.4,
  /** How far in the dark goes, m. */
  hondo: 3.3,
  fuente:
    "Wikipedia, https://en.wikipedia.org/wiki/Leopard («Females give birth in a cave, crevice among boulders, hollow tree or thicket»); lámina FAU-012 del dossier (rocas con cuevas)",
  etiqueta: "real",
  nuestro:
    "Nuestro: su forma (dos bloques de granito, una losa encima y otro que la cierra por detrás) y sus medidas: una boca de 3 por 2,4 m en el juego, donde cabe la madre tumbada con sus cachorros. No se entra: es de ella.",
} as const;

export interface Madriguera {
  readonly tipo: "madriguera";
  readonly codigo: string;
  readonly especie: string;
  readonly x: number;
  readonly z: number;
  /** Which way its mouth opens: towards (cos, sin) of this, east towards south. */
  readonly giro: number;
  /** Its heap's radius, its height and its mouth's width in the game, m. */
  readonly radio: number;
  readonly alto: number;
  readonly boca: number;
  /** Lighter or darker, about 1. */
  readonly tono: number;
}

export interface Cueva {
  readonly tipo: "cueva";
  readonly codigo: string;
  readonly especie: string;
  /** The middle of its floor. */
  readonly x: number;
  readonly z: number;
  /** Which way its mouth opens: towards (cos, sin) of this. */
  readonly giro: number;
  /** How far its bare floor reaches, m. */
  readonly radio: number;
  /** Its rock: the left pillar, the right one, the slab over them and the block behind (as the kopjes' blocks). */
  readonly bloques: readonly Bloque[];
}

/**
 * A burrow's heap as it is stepped on: its height at a share of its radius from its middle (1 at its top … 0 at its
 * rim), a little inside what is drawn. Its flank is steep: like a termite mound, it is gone round.
 */
export const perfilMadriguera = (q: number): number => (q >= 1 ? 0 : 0.9 * (1 - Math.max(0, q) ** (8 / 3)) ** 0.575);

/** The top of the burrow over a point, m; undefined: none there. `suelo`: the ground's height. */
export function altoMadriguera(ms: readonly Madriguera[], suelo: (x: number, z: number) => number, x: number, z: number): number | undefined {
  for (const m of ms) {
    const q = Math.hypot(x - m.x, z - m.z) / m.radio;
    if (q < 1) return suelo(m.x, m.z) + m.alto * perfilMadriguera(q);
  }
  return undefined;
}

/** The squares of the loose things' grid (sueltos.ts `rejillaSueltos`) that a thing of this radius marks. */
export function celdasDe(x: number, z: number, radio: number): number[] {
  const medio = OPCIONES_HORNEADO.medio;
  const m = radio * 1.5;
  const out: number[] = [];
  for (let cz = Math.floor((z - m + medio) / REJILLA_SUELTOS); cz <= Math.floor((z + m + medio) / REJILLA_SUELTOS); cz++)
    for (let cx = Math.floor((x - m + medio) / REJILLA_SUELTOS); cx <= Math.floor((x + m + medio) / REJILLA_SUELTOS); cx++) out.push(cz * 8192 + cx);
  return out;
}

const habitat = (especie: string) => HABITATS.find((h) => h.especie === especie)!;

/**
 * The burrows: the wild dogs' den in the middle of their home (the pack rests round it), and the warthogs' three round
 * where the sounder grazes, their mouths towards it. `libre`: whether a thing of that radius may lie there (dry, off
 * the rocks, no trunk in it). Each keeps its own squares of the loose things' grid: the ground is bare at its foot and
 * the grass does not grow through it, and a square holds one thing.
 */
export function madrigueras(libre: (x: number, z: number, r: number) => boolean): Madriguera[] {
  const out: Madriguera[] = [];
  const radio = (MADRIGUERA.monton * SAB_MAP.escalaVida) / 2;
  const tomadas = new Set<number>();
  const pon = (codigo: string, especie: string, x: number, z: number, giro: number, k: number): boolean => {
    const suyas = celdasDe(x, z, radio);
    if (!libre(x, z, radio) || suyas.some((c) => tomadas.has(c))) return false;
    for (const c of suyas) tomadas.add(c);
    out.push({ tipo: "madriguera", codigo, especie, x, z, giro, radio, alto: MADRIGUERA.alto * SAB_MAP.escalaVida, boca: MADRIGUERA.boca * SAB_MAP.escalaVida, tono: 0.9 + 0.2 * h01(k, 7, 61) });
    return true;
  };
  // The den: in the middle, or as near it as the ground lets it be.
  const l = habitat("licaon");
  for (let k = 0; k < 9; k++) {
    const a = (k / 8) * Math.PI * 2;
    const d = k === 0 ? 0 : 4;
    if (pon(l.codigo, l.especie, l.x + Math.cos(a) * d, l.z + Math.sin(a) * d, 0.9, k)) break;
  }
  // The sounder's: round its home, beyond where its members sit (13 m), spread out.
  const f = habitat("facoquero");
  let puestas = 0;
  for (let k = 0; k < 24 && puestas < MADRIGUERA.deLaPiara; k++) {
    // A third of a turn on, and each round a little further round and out.
    const a = 0.5 + k * ((Math.PI * 2) / 3) + Math.floor(k / 3) * 0.4;
    const d = 17 + Math.floor(k / 3) + 3 * h01(k, 3, 61);
    const x = f.x + Math.cos(a) * d;
    const z = f.z + Math.sin(a) * d;
    if (pon(f.codigo, f.especie, x, z, Math.atan2(f.z - z, f.x - x), 20 + k)) puestas++;
  }
  return out;
}

/**
 * The leopardess's cave: at the foot of her kopje, on the side where the family rests, its mouth towards them. Two
 * pillars of granite, a slab over them and a block behind; between them, the dark (the drawing's). `suelo`: the
 * ground's height. The four stand on one level, the ground at the middle of its floor (the hill's foot slopes, and
 * each on its own ground would leave sky between a pillar and the slab): each block's `sobre` is from its own ground.
 */
export function cuevaLeoparda(suelo: (x: number, z: number) => number): Cueva {
  const h = habitat("leopardo-africano");
  const k = KOPJES.reduce((a, b) => (Math.hypot(b.x - h.x, b.z - h.z) < Math.hypot(a.x - h.x, a.z - h.z) ? b : a));
  const d = Math.hypot(h.x - k.x, h.z - k.z);
  // Outwards (from the hill towards the family) and along the mouth.
  const fx = (h.x - k.x) / d;
  const fz = (h.z - k.z) / d;
  const x = k.x + fx * (k.r - 1);
  const z = k.z + fz * (k.r - 1);
  // A block's own east turned to lie along the mouth (a turn about the vertical takes east to (cos, −sin)).
  const ry = Math.atan2(-fx, -fz);
  const y0 = suelo(x, z);
  const bloque = (lado: number, fuera: number, s: number, ex: number, ey: number, ez: number, sobre: number, i: number): Bloque => {
    const bx = x - fz * lado + fx * fuera;
    const bz = z + fx * lado + fz * fuera;
    return {
      x: bx,
      z: bz,
      s,
      ex,
      ey,
      ez,
      rx: (h01(i, 1, 62) - 0.5) * 0.12,
      ry,
      rz: (h01(i, 2, 62) - 0.5) * 0.12,
      // Its middle, `sobre` of its size over the floor's level, told from its own ground.
      sobre: (y0 + s * sobre - suelo(bx, bz)) / s,
      forma: i % 3,
      tono: 0.84 + 0.2 * h01(i, 3, 62),
      de: "kopje",
    };
  };
  const medio = CUEVA.ancho / 2;
  return {
    tipo: "cueva",
    codigo: h.codigo,
    especie: h.especie,
    x,
    z,
    giro: Math.atan2(fz, fx),
    radio: 4.6,
    bloques: [
      bloque(-(medio + 1.75), 0.6, 2.3, 0.76, 1.2, 1, 0.45, 0),
      bloque(medio + 1.8, 0.4, 2.5, 0.72, 1.12, 0.95, 0.42, 1),
      // The slab: its underside at the mouth's height (its middle that much up, less half its thickness).
      bloque(0, 0.2, 3.7, 1.2, 0.36, 1, (CUEVA.alto + 3.7 * 0.36 * 0.82) / 3.7, 2),
      // Behind the dark (its face, where the dark ends).
      bloque(0.3, -4.5, 3.2, 1.25, 1.05, 0.8, 0.4, 3),
    ],
  };
}
