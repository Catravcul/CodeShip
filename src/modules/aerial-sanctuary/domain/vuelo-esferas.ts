/**
 * FLYING AMONG THE FLOORS' SPHERES (D42, D43, D48, T51; Berón 2026-12-10: «retira las estaciones de alfombras del santuario
 * 3; como aquí todos saben volar no hacen falta» and «alrededor se pueden crear esferas transparentes que contengan cada
 * una uno de los pisos flotando»; the spheres stand still, to fly in and out of). Each floor of the hall floats in a glass
 * sphere (data/pisos-esfera.ts) with one round door facing the middle: in and out only through it. Pure: the way a flyer
 * takes from one point to another (out of its sphere by its door, round the spheres in the way, in by the door of the
 * other), and the glass that stops her when she flies by hand (she passes only through a door). FICCIÓN.
 */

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
 * The way a flyer takes from `a` to `b` (both ends included): out of the sphere `a` is in by its door and its porch, round
 * every sphere in the way (keeping `VUELO_ESFERAS.margen` from its glass), and in by the door of the sphere `b` is in.
 * Inside one sphere, straight.
 */
export function caminoDeVuelo(a: P3, b: P3, bs: readonly Burbuja[], R?: Recinto): P3[] {
  const A = burbujaDe(bs, a);
  const B = burbujaDe(bs, b);
  if (A && A === B) return [a, b];
  const head: P3[] = [a];
  const tail: P3[] = [b];
  let from = a;
  let to = b;
  if (A) {
    head.push(A.puerta.c, porche(A));
    from = porche(A);
  }
  if (B) {
    tail.unshift(porche(B), B.puerta.c);
    to = porche(B);
  }
  // A point just outside a sphere (closer than the margin, as the maestros' entrance in front of a door) is its porch's
  // business: the way round starts from where it is.
  const n = { left: VUELO_ESFERAS.vueltas };
  const near = bs.filter((q) => dist(from, q.c) < q.r + VUELO_ESFERAS.margen || dist(to, q.c) < q.r + VUELO_ESFERAS.margen);
  const mid = rodeo(from, to, bs.filter((q) => !near.includes(q)), R, n);
  return [...head, ...mid, ...tail];
}

/** The length of a way, m. */
export const largo = (pts: readonly P3[]): number => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1]!, p) : 0), 0);

/**
 * Flying by hand from `a` to `b`: does she cross the glass of a sphere anywhere but through its door? Then the sphere
 * (she stays where she was); else undefined.
 */
export function cristal(a: P3, b: P3, bs: readonly Burbuja[]): Burbuja | undefined {
  for (const q of bs) {
    const ia = dentro(q, a);
    const ib = dentro(q, b);
    if (ia === ib) continue;
    // Where the step meets the glass.
    const t = ia ? 1 - (corte(b, a, q.c, q.r) ?? 0) : (corte(a, b, q.c, q.r) ?? 0);
    const x = add(a, sub(b, a), t);
    if (dist(x, q.puerta.c) > q.puerta.r) return q;
  }
  return undefined;
}
