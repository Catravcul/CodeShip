/**
 * EL RUIDO DE LA SABANA (SAB-MAP-001): el mismo en cualquier motor. El resumen es de enteros (`Math.imul`), sin
 * `Math.sin`: lo que se hornea en Node y lo que se siembra en el navegador coinciden bit a bit. Puro.
 */

/** A stable hash in [0, 1) of two integers and a seed. */
export function h01(a: number, b: number, s = 0): number {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The same for a point in metres (to the centimetre). */
export const h01m = (x: number, z: number, s = 0): number => h01(Math.round(x * 100), Math.round(z * 100), s);

const G = [1, 0, 0.9239, 0.3827, 0.7071, 0.7071, 0.3827, 0.9239, 0, 1, -0.3827, 0.9239, -0.7071, 0.7071, -0.9239, 0.3827, -1, 0, -0.9239, -0.3827, -0.7071, -0.7071, -0.3827, -0.9239, 0, -1, 0.3827, -0.9239, 0.7071, -0.7071, 0.9239, -0.3827];

function grad(ix: number, iz: number, s: number, dx: number, dz: number): number {
  let h = Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iz, 0x165667b1) ^ Math.imul(s, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = (h ^ (h >>> 13)) & 15;
  return G[h * 2]! * dx + G[h * 2 + 1]! * dz;
}

/** Gradient noise in about [−1, 1] (quintic fade: no creases at the lattice). */
export function ruido(x: number, z: number, s = 0): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const a = grad(xi, zi, s, fx, fz);
  const b = grad(xi + 1, zi, s, fx - 1, fz);
  const c = grad(xi, zi + 1, s, fx, fz - 1);
  const d = grad(xi + 1, zi + 1, s, fx - 1, fz - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.41;
}

/** Fractal noise in about [−1, 1]: `oct` octaves, each twice as fine and half as strong. */
export function fbm(x: number, z: number, oct: number, s = 0): number {
  let amp = 0.5;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * ruido(x, z, s + i * 17);
    norm += amp;
    // Turned a little each octave, so the lattices do not line up.
    const nx = x * 1.6 - z * 1.2;
    z = x * 1.2 + z * 1.6;
    x = nx;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Ridged fractal noise in [0, 1]: sharp crests, each octave weighted by the one before (crests carry the detail). */
export function crestas(x: number, z: number, oct: number, s = 0): number {
  let amp = 0.5;
  let sum = 0;
  let norm = 0;
  let peso = 1;
  for (let i = 0; i < oct; i++) {
    let n = 1 - Math.abs(ruido(x, z, s + i * 31));
    n *= n;
    sum += amp * n * peso;
    norm += amp;
    peso = Math.min(1, n * 1.6);
    const nx = x * 1.6 - z * 1.2;
    z = x * 1.2 + z * 1.6;
    x = nx;
    amp *= 0.5;
  }
  return sum / norm;
}

export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
/** 0 at `a`, 1 at `b` (either order), smooth. */
export function suave(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
export const mezcla = (a: number, b: number, t: number): number => a + (b - a) * t;
