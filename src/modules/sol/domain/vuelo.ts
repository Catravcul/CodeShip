import { apartarDeArcos, huella, type Arco, type Edificio } from "./edificio";

/**
 * EL VUELO DE UN OFAN sobre la fotosfera (docs/design/santuario8-sol.md §6): no hay suelo (es plasma) ni gravedad que
 * la tire abajo; el joystick «Moverse» la lleva en planta según hacia dónde mira la cámara, A sube y X baja (como el
 * hechizo de volar de los otros santuarios), L/R cambian la marcha (×1, ×3, ×6, ×9). No sale del trozo de fotosfera de
 * la escena, no baja de `ALTURA_MIN` y no atraviesa el plasma de los edificios (`apartarDeArcos`).
 * Coordenadas planas de la escena: x, z en planta y `h` la altura sobre la fotosfera (el dibujo la curva).
 */

export interface PosVuelo {
  readonly x: number;
  readonly h: number;
  readonly z: number;
}

export interface LimitesVuelo {
  /** Radio del trozo de fotosfera donde se vuela, m. */
  readonly radio: number;
  readonly alturaMin: number;
  readonly alturaMax: number;
  /** El radio de su cuerpo (el anillo mayor), m. */
  readonly cuerpo: number;
}

/** Velocidades a marcha ×1, m/s de la escena (ficción). */
export const VUELO_OFAN = { planta: 9, vertical: 6 } as const;

export interface EntradaVuelo {
  /** Joystick: adelante (+) y a la derecha (+), −1..1. */
  readonly avance: number;
  readonly lado: number;
  /** A (+1) sube, X (−1) baja. */
  readonly subir: -1 | 0 | 1;
  /** Hacia dónde mira la cámara (rad; + gira a la izquierda, como `rotation.y`). */
  readonly rumbo: number;
  readonly marcha: number;
  /** La velocidad en planta, m/s, si la escena la fija por marcha (el área a escala real); si no, la de `VUELO_OFAN`. */
  readonly velocidad?: number;
}

/** Un paso de vuelo de `dt` segundos. */
export function volar(p: PosVuelo, e: EntradaVuelo, dt: number, l: LimitesVuelo, arcos: readonly Arco[] = []): PosVuelo {
  const v = (e.velocidad ?? VUELO_OFAN.planta * e.marcha) * dt;
  const fx = -Math.sin(e.rumbo), fz = -Math.cos(e.rumbo);
  const rx = Math.cos(e.rumbo), rz = -Math.sin(e.rumbo);
  let x = p.x + (fx * e.avance + rx * e.lado) * v;
  let z = p.z + (fz * e.avance + rz * e.lado) * v;
  let h = p.h + e.subir * (e.velocidad !== undefined ? e.velocidad * 0.6 : VUELO_OFAN.vertical * Math.max(1, e.marcha / 2)) * dt;
  const d = Math.hypot(x, z);
  if (d > l.radio) {
    x *= l.radio / d;
    z *= l.radio / d;
  }
  h = Math.max(l.alturaMin, Math.min(l.alturaMax, h));
  const q = apartarDeArcos({ x, y: h, z }, arcos, l.cuerpo);
  return { x: q.x, h: Math.max(l.alturaMin, Math.min(l.alturaMax, q.y)), z: q.z };
}

/** Una ruta volando: sube al techo, cruza recta y baja (por encima de todos los edificios). */
export interface RutaVuelo {
  readonly puntos: readonly PosVuelo[];
  readonly largo: number;
}

export function rutaVolando(desde: PosVuelo, hasta: PosVuelo, techo: number): RutaVuelo {
  const alto = Math.max(desde.h, hasta.h, techo);
  const puntos = [desde, { x: desde.x, h: alto, z: desde.z }, { x: hasta.x, h: alto, z: hasta.z }, hasta];
  let largo = 0;
  for (let i = 1; i < puntos.length; i++) largo += dist(puntos[i - 1]!, puntos[i]!);
  return { puntos, largo };
}

const dist = (a: PosVuelo, b: PosVuelo) => Math.hypot(a.x - b.x, a.h - b.h, a.z - b.z);

/** Dónde se está a `s` metros de la ruta (y si ya se llegó). */
export function enRuta(r: RutaVuelo, s: number): { readonly p: PosVuelo; readonly fin: boolean } {
  let rest = Math.max(0, s);
  for (let i = 1; i < r.puntos.length; i++) {
    const a = r.puntos[i - 1]!, b = r.puntos[i]!;
    const d = dist(a, b);
    if (rest <= d && d > 0) {
      const f = rest / d;
      return { p: { x: a.x + (b.x - a.x) * f, h: a.h + (b.h - a.h) * f, z: a.z + (b.z - a.z) * f }, fin: false };
    }
    rest -= d;
  }
  return { p: r.puntos[r.puntos.length - 1]!, fin: true };
}

/**
 * A qué altura cruzar de `desde` a `hasta`: por encima de los edificios que pisa la recta en planta (más `margen`), no
 * más alto de lo que hace falta; si no pisa ninguno, a la altura mayor de las dos puntas.
 */
export function techoRuta(desde: PosVuelo, hasta: PosVuelo, edificios: readonly Edificio[], margen = 30): number {
  const dx = hasta.x - desde.x, dz = hasta.z - desde.z;
  const ll = dx * dx + dz * dz || 1;
  let techo = Math.max(desde.h, hasta.h);
  for (const e of edificios) {
    const h = huella(e);
    const f = Math.max(0, Math.min(1, ((h.x - desde.x) * dx + (h.z - desde.z) * dz) / ll));
    if (Math.hypot(desde.x + dx * f - h.x, desde.z + dz * f - h.z) < h.r + 10) techo = Math.max(techo, e.altura + margen);
  }
  return techo;
}
