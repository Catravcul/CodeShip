/**
 * FLYING AMONG THE FLOORS' SPHERES (D42, D43, D48, T51; Berón 2026-12-10: «retira las estaciones de alfombras del santuario
 * 3; como aquí todos saben volar no hacen falta» and «alrededor se pueden crear esferas transparentes que contengan cada
 * una uno de los pisos flotando»; the spheres stand still, to fly in and out of). Each floor of the hall floats in its
 * sphere (data/pisos-esfera.ts). Since D59 and D60 (T60, Berón 2026-12-11: «las esferas deben ser traspasables»; «vas a
 * llenar la nave de agua… las esferas… serían burbujas… donde se puede entrar para respirar») a sphere is a bubble of air
 * in the water, no glass: in and out anywhere, so a flight goes STRAIGHT through them (the door, `puerta`, is only where
 * its landing faces: the middle). Only a ball with no door (`puerta.r` 0: the bee's comb, while there is one) is gone
 * round. Pure. FICCIÓN.
 */

import { rodeoCajas, type CajasVuelo } from "./vuelo-cajas";

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * A glass sphere with its door (a round hole in it, `r` m across from its middle `c`, facing `out` on the plan); with no
 * door (`r` 0), a ball a flight goes round (the bee's comb at the middle).
 */
export interface Burbuja {
  readonly id: string;
  readonly c: P3;
  readonly r: number;
  readonly puerta: { readonly c: P3; readonly r: number; readonly out: { readonly x: number; readonly z: number } };
}

/** Where flights may go: inside the hall (its middle and radius) and over the lake (`minY`). */
export interface Recinto {
  readonly c: P3;
  readonly r: number;
  readonly minY: number;
  /**
   * D73 (T67): the 3's sky round the summit: the ground under it (world m) and the cruise over the summit, m. A flight
   * whose straight way would meet the ground or a ball with no door climbs straight up to the cruise, crosses and comes
   * straight down (nuestro: as a helicopter takes off and lands).
   */
  readonly suelo?: (x: number, z: number) => number;
  readonly crucero?: number;
  /**
   * T121 (D158): what is solid in the way, as boxes (the kingdom's trunks, floors, walls and rotors: domain/vuelo-cajas.ts).
   * With them a flight goes round them: straight, or out to open sky, or up over them and down.
   */
  readonly cajas?: CajasVuelo;
}

/** Does the segment a→b go under the ground (`suelo`, sampled every ~10 m) anywhere? */
function bajoSuelo(a: P3, b: P3, suelo: (x: number, z: number) => number): boolean {
  const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 10));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (a.y + (b.y - a.y) * t < suelo(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) + 2) return true;
  }
  return false;
}

/** The rules of a flight (nuestro): the room kept from a sphere's glass, how far out of a door it starts its way. */
export const VUELO_ESFERAS = {
  /** Kept from the glass of a sphere it flies round, m. */
  margen: 6,
  /** The porch: in front of a door, outside, m (more than the margin: from there the way round starts). */
  porche: 14,
  /** Kept from the hall's wall, m. */
  pared: 15,
  /** At most this many turns round spheres in one flight. */
  vueltas: 12,
} as const;

const sub = (a: P3, b: P3): P3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const add = (a: P3, b: P3, k = 1): P3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const dot = (a: P3, b: P3) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = (a: P3) => Math.hypot(a.x, a.y, a.z);
const dist = (a: P3, b: P3) => len(sub(a, b));

/** Is `p` inside sphere `b`? */
export const dentro = (b: Burbuja, p: P3): boolean => dist(p, b.c) < b.r;
/** The sphere `p` is in, if any (one with a door: a ball without one, as the comb's, is only gone round). */
export const burbujaDe = (bs: readonly Burbuja[], p: P3): Burbuja | undefined => bs.find((b) => b.puerta.r > 0 && dentro(b, p));
/** The porch of a sphere's door: outside it, `VUELO_ESFERAS.porche` m in front, at the door's height. */
export const porche = (b: Burbuja): P3 => ({ x: b.puerta.c.x + b.puerta.out.x * VUELO_ESFERAS.porche, y: b.puerta.c.y, z: b.puerta.c.z + b.puerta.out.z * VUELO_ESFERAS.porche });

/** Where segment a→b first comes within `r` of `c` (its parameter 0–1), or undefined. */
function corte(a: P3, b: P3, c: P3, r: number): number | undefined {
  const d = sub(b, a);
  const f = sub(a, c);
  const A = dot(d, d);
  if (A < 1e-12) return len(f) < r ? 0 : undefined;
  const B = 2 * dot(f, d);
  const C = dot(f, f) - r * r;
  const disc = B * B - 4 * A * C;
  if (disc <= 0) return undefined;
  const s = Math.sqrt(disc);
  const t0 = (-B - s) / (2 * A);
  const t1 = (-B + s) / (2 * A);
  if (t1 < 0 || t0 > 1) return undefined;
  return Math.max(0, t0);
}

/** Does segment a→b come within `extra` m of the glass of a sphere (other than `fuera`)? The first one, by order along it. */
export function choca(a: P3, b: P3, bs: readonly Burbuja[], extra = 0, fuera: readonly Burbuja[] = []): Burbuja | undefined {
  let best: Burbuja | undefined;
  let bt = Infinity;
  for (const q of bs) {
    if (fuera.includes(q)) continue;
    const t = corte(a, b, q.c, q.r + extra);
    if (t !== undefined && t < bt) [best, bt] = [q, t];
  }
  return best;
}

/** Round the spheres between two points outside them all: the turns, not the ends. */
function rodeo(a: P3, b: P3, bs: readonly Burbuja[], R: Recinto | undefined, n: { left: number }): P3[] {
  const M = VUELO_ESFERAS;
  const q = choca(a, b, bs, M.margen);
  if (!q || n.left <= 0) return [];
  n.left--;
  // The point of the way nearest the sphere's middle, pushed out of it (up when the way goes through its middle).
  const d = sub(b, a);
  const t = Math.max(0, Math.min(1, dot(sub(q.c, a), d) / Math.max(1e-9, dot(d, d))));
  const near = add(a, d, t);
  let out = sub(near, q.c);
  if (len(out) < 1e-6) out = { x: 0, y: 1, z: 0 };
  const k = (q.r + 2 * M.margen) / len(out);
  let p = add(q.c, out, k);
  // Never under the lake nor out of the hall: over the sphere instead.
  if (R && (p.y < R.minY || dist(p, R.c) > R.r - M.pared)) p = { x: q.c.x, y: q.c.y + q.r + 2 * M.margen, z: q.c.z };
  return [...rodeo(a, p, bs, R, n), p, ...rodeo(p, b, bs, R, n)];
}

/**
 * The way a flyer takes from `a` to `b` (both ends included): straight, through the bubbles (D59: «traspasables»), round
 * only a ball with no door in the way (keeping `VUELO_ESFERAS.margen` from it; never one `a` or `b` is in or next to).
 */
export function caminoDeVuelo(a: P3, b: P3, bs: readonly Burbuja[], R?: Recinto): P3[] {
  const n = { left: VUELO_ESFERAS.vueltas };
  const balls = bs.filter((q) => q.puerta.r <= 0 && dist(a, q.c) >= q.r + VUELO_ESFERAS.margen && dist(b, q.c) >= q.r + VUELO_ESFERAS.margen);
  if (R?.crucero !== undefined && (choca(a, b, balls, VUELO_ESFERAS.margen) || (R.suelo && bajoSuelo(a, b, R.suelo)))) {
    const y = Math.max(R.crucero, a.y, b.y);
    return [a, { x: a.x, y, z: a.z }, { x: b.x, y, z: b.z }, b];
  }
  if (R?.cajas) {
    const w = rodeoCajas(a, b, R.cajas);
    if (w) return w.flatMap((p, i) => (i ? [...rodeo(w[i - 1]!, p, balls, R, n), p] : [p]));
  }
  return [a, ...rodeo(a, b, balls, R, n), b];
}

/** The length of a way, m. */
export const largo = (pts: readonly P3[]): number => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1]!, p) : 0), 0);
