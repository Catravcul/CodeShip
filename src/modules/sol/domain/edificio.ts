import type { Vec3 } from "./ofan";

/**
 * LOS EDIFICIOS DE PLASMA (D167; docs/design/santuario8-sol.md §5). Los ofanim, hechiceros del nivel más alto (quarks y
 * energía nuclear), construyen como el Sol hace sus protuberancias: plasma suspendido en arcos de campo magnético que
 * nacen de la fotosfera por un pie de un polo y vuelven a ella por el otro.
 *
 * La física de que un arco se sostenga es real: aguanta mientras la presión magnética B²/2μ0 gane a la del plasma n·k·T
 * (beta del plasma < 1). Lo nuestro (ficción): que lo guíen con la mente y la forma de cada edificio.
 * Coordenadas de la escena (metros; data/escena.ts): x y z en planta, y la altura sobre la fotosfera.
 */

/** k de Boltzmann, J/K, y μ0, N/A² (reales, CODATA 2018). */
export const BOLTZMANN = 1.380649e-23;
export const MU0 = 1.25663706212e-6;

export interface Pie {
  readonly x: number;
  readonly z: number;
  /** +1 polo norte (el campo sale), −1 polo sur (entra). */
  readonly polo: 1 | -1;
}

/** Un arco: plasma a lo largo de una línea de campo, de un pie al otro. */
export interface Arco {
  readonly a: Pie;
  readonly b: Pie;
  /** Altura de su cima sobre la fotosfera, m de la escena. */
  readonly altura: number;
  /** Radio del tubo de plasma, m. */
  readonly tubo: number;
}

/** El plasma de un edificio y el campo que lo sostiene (unidades reales). */
export interface PlasmaArco {
  /** Partículas por m³. */
  readonly densidadM3: number;
  readonly temperaturaK: number;
  /** Campo magnético, gauss. */
  readonly campoG: number;
}

export type FormaEdificio = "cupula" | "nave" | "torre";

export interface Edificio {
  readonly id: string;
  readonly nombre: string;
  /** Para qué lo usan (ficción). */
  readonly uso: string;
  readonly centro: { readonly x: number; readonly z: number };
  readonly forma: FormaEdificio;
  /** Media luz entre pies (m): el radio de la cúpula, la mitad del vano de la nave o de la torre. */
  readonly radio: number;
  readonly altura: number;
  /** Cuántos arcos. */
  readonly arcos: number;
  /** Rumbo de la nave o de la torre, rad. */
  readonly rumbo?: number;
  readonly plasma: PlasmaArco;
}

/** Beta del plasma: presión del gas entre presión magnética. Menor que 1: el campo manda y el arco se sostiene. */
export function betaPlasma(p: PlasmaArco): number {
  const pGas = p.densidadM3 * BOLTZMANN * p.temperaturaK;
  const b = p.campoG * 1e-4;
  return pGas / ((b * b) / (2 * MU0));
}

export const seSostiene = (p: PlasmaArco): boolean => betaPlasma(p) < 1;

/** Los arcos de un edificio. */
export function arcosDe(e: Edificio): readonly Arco[] {
  const n = Math.max(1, e.arcos);
  const r0 = e.rumbo ?? 0;
  const tubo = Math.max(1.2, e.radio * 0.05);
  const pie = (x: number, z: number, polo: 1 | -1): Pie => ({ x: e.centro.x + x, z: e.centro.z + z, polo });
  const rot = (u: number, v: number, a: number) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)] as const;
  return Array.from({ length: n }, (_, i): Arco => {
    if (e.forma === "cupula") {
      // Loops crossing at the top, spread round the centre like the ribs of a dome.
      const a = r0 + (i * Math.PI) / n;
      const [x, z] = rot(e.radio, 0, a);
      return { a: pie(x, z, 1), b: pie(-x, -z, -1), altura: e.altura, tubo };
    }
    if (e.forma === "nave") {
      // An arcade: parallel loops along its heading, the hall under them.
      const largo = e.radio * 2.4;
      const s = n === 1 ? 0 : -largo / 2 + (i * largo) / (n - 1);
      const [ax, az] = rot(s, e.radio, r0);
      const [bx, bz] = rot(s, -e.radio, r0);
      return { a: pie(ax, az, 1), b: pie(bx, bz, -1), altura: e.altura * (0.85 + 0.15 * Math.sin((Math.PI * (i + 0.5)) / n)), tubo };
    }
    // A tower: nested loops in one plane, each narrower and higher (a flame-shaped spire).
    const f = 1 - i / (n + 1);
    const [ax, az] = rot(e.radio * f, 0, r0);
    return { a: pie(ax, az, 1), b: pie(-ax, -az, -1), altura: e.altura * (0.45 + 0.55 * (i + 1) / n), tubo: tubo * (0.7 + 0.3 * f) };
  });
}

/** Un punto del arco (s de 0, pie a, a 1, pie b): sube y baja como media elipse. */
export function puntoArco(a: Arco, s: number): Vec3 {
  return { x: a.a.x + (a.b.x - a.a.x) * s, y: a.altura * Math.sin(Math.PI * s), z: a.a.z + (a.b.z - a.a.z) * s };
}

/** El círculo que ocupa en planta (centro y radio, m). */
export function huella(e: Edificio): { readonly x: number; readonly z: number; readonly r: number } {
  const ps = arcosDe(e).flatMap((a) => [a.a, a.b]);
  const r = Math.max(...ps.map((p) => Math.hypot(p.x - e.centro.x, p.z - e.centro.z))) + Math.max(...arcosDe(e).map((a) => a.tubo));
  return { x: e.centro.x, z: e.centro.z, r };
}

/** Muestras de un arco: una por cada medio tubo de largo (para no colarse entre dos). */
const muestras = (a: Arco): number => Math.min(400, Math.max(24, Math.ceil((Math.hypot(a.b.x - a.a.x, a.b.z - a.a.z) + 2 * a.altura) / (a.tubo * 0.5))));

/** El punto del eje del arco más cercano a `p` (sobre la polilínea de sus muestras) y su distancia. */
function masCerca(p: Vec3, a: Arco): { readonly d: number; readonly c: Vec3 } {
  const n0 = muestras(a);
  let best = Infinity;
  let c: Vec3 = p;
  let m0 = puntoArco(a, 0);
  for (let i = 1; i <= n0; i++) {
    const m1 = puntoArco(a, i / n0);
    const sx = m1.x - m0.x, sy = m1.y - m0.y, sz = m1.z - m0.z;
    const ll = sx * sx + sy * sy + sz * sz || 1;
    const f = Math.max(0, Math.min(1, ((p.x - m0.x) * sx + (p.y - m0.y) * sy + (p.z - m0.z) * sz) / ll));
    const q = { x: m0.x + sx * f, y: m0.y + sy * f, z: m0.z + sz * f };
    const d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
    if (d < best) {
      best = d;
      c = q;
    }
    m0 = m1;
  }
  return { d: best, c };
}

/**
 * Nadie atraviesa el plasma de un arco: si el cuerpo (radio `radio`) mete el centro en un tubo, sale por el lado más
 * cercano. Devuelve el punto corregido (el mismo si no toca nada).
 */
export function apartarDeArcos(p: Vec3, arcos: readonly Arco[], radio: number): Vec3 {
  let q = p;
  // A few passes: where loops cross (the top of a dome), leaving one can put it in another.
  for (let pass = 0; pass < 3; pass++) {
    const antes = q;
    q = apartarUnaVez(q, arcos, radio);
    if (antes === q) break;
  }
  return q;
}

function apartarUnaVez(p: Vec3, arcos: readonly Arco[], radio: number): Vec3 {
  let q = p;
  for (const a of arcos) {
    const lim = a.tubo + radio;
    // Quick reject: far from the loop's box.
    const minX = Math.min(a.a.x, a.b.x) - lim, maxX = Math.max(a.a.x, a.b.x) + lim;
    const minZ = Math.min(a.a.z, a.b.z) - lim, maxZ = Math.max(a.a.z, a.b.z) + lim;
    if (q.x < minX || q.x > maxX || q.z < minZ || q.z > maxZ || q.y > a.altura + lim) continue;
    const { d: best, c } = masCerca(q, a);
    if (best >= lim) continue;
    // Right on the loop's axis: out sideways, across the loop's plane.
    const lx = a.b.x - a.a.x, lz = a.b.z - a.a.z, ll = Math.hypot(lx, lz) || 1;
    const d = best;
    const n = best > 1e-6 ? { x: (q.x - c.x) / d, y: (q.y - c.y) / d, z: (q.z - c.z) / d } : { x: -lz / ll, y: 0, z: lx / ll };
    q = { x: c.x + n.x * lim, y: c.y + n.y * lim, z: c.z + n.z * lim };
  }
  return q;
}

/** La distancia más corta de `p` al plasma de los arcos (al borde del tubo; negativa dentro). */
export function distanciaArcos(p: Vec3, arcos: readonly Arco[]): number {
  let best = Infinity;
  for (const a of arcos) best = Math.min(best, masCerca(p, a).d - a.tubo);
  return best;
}
