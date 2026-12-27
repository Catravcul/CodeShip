import { emplazamiento } from "../data/sab-map";
import { HONDO_COMANDANTE, NIVEL_COMANDANTE } from "./hidro";

/**
 * EL COMANDANTE DEL AGUA COLOSAL (BIO-001-A) EN SU LAGO: dónde está, dónde quedan bajo el agua el núcleo y las
 * protecciones en las que se forman las insignias, y su madera como la toca quien nada, vuela o anda sobre ella.
 * La forma sale de tools/blender/comandante_forma.py (sus medidas, de las láminas de Berón); aquí, las mismas en los
 * ejes del juego: metros, +y arriba, el frente (el portal de raíces) hacia +z, y = 0 el nivel del agua.
 */
const SITIO = emplazamiento("BIO-001")!;
export const COLOSAL = { x: SITIO.x, y: NIVEL_COMANDANTE, z: SITIO.z } as const;

export interface Esfera {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}
/** The atomic core, whole under the water (canon §03). */
export const NUCLEO: Esfera = { x: 0, y: -13, z: 0, r: 7 };
/** The great womb, under the core in the cage of the enveloping roots, and the five about it among the roots. */
export const VIENTRE_MAYOR: Esfera = { x: 0, y: -34, z: 0, r: 10.5 };
export const VIENTRES_MENORES: readonly Esfera[] = ([[0.63, -23], [1.885, -27], [3.1416, -22], [-1.885, -26], [-0.63, -24]] as const).map(([a, y]) => ({ x: Math.sin(a) * 27, y, z: Math.cos(a) * 27, r: 5.6 }));
/** The bed under the tree, from the water's top. */
export const LECHO = -HONDO_COMANDANTE;

/** How high she steps up onto wood, and how tall she is (m). */
export const PASO = 0.6;
const TALLA = 1.7;

/** The tree's wood as she meets it: round cones in a grid. */
export interface Madera {
  /**
   * What there is for one whose feet are at (x, y, z) — the tree's own space —: `"pared"` if wood fills her place, the
   * height of the wood under her feet, or undefined (none under her).
   */
  pisa(x: number, y: number, z: number): number | "pared" | undefined;
  /** The underside of the first wood over her head, or undefined. */
  techo(x: number, y: number, z: number): number | undefined;
  /** Whether a point is inside the wood. */
  dentro(x: number, y: number, z: number, margen?: number): boolean;
}

const CELDA = 6;
/** `hebras`: each strand's points, [x, y, z, r, …]. */
export function crearMadera(hebras: readonly (readonly number[])[]): Madera {
  const conos: number[][] = [];
  const celdas = new Map<number, number[]>();
  const clave = (i: number, j: number): number => (i + 512) * 1024 + j + 512;
  for (const h of hebras)
    for (let k = 0; k + 7 < h.length; k += 4) {
      const c = h.slice(k, k + 8);
      const n = conos.push(c) - 1;
      const m = Math.max(c[3]!, c[7]!);
      for (let i = Math.floor((Math.min(c[0]!, c[4]!) - m) / CELDA); i <= Math.floor((Math.max(c[0]!, c[4]!) + m) / CELDA); i++)
        for (let j = Math.floor((Math.min(c[2]!, c[6]!) - m) / CELDA); j <= Math.floor((Math.max(c[2]!, c[6]!) + m) / CELDA); j++) {
          const q = clave(i, j);
          const l = celdas.get(q);
          if (l) l.push(n);
          else celdas.set(q, [n]);
        }
    }
  const aqui = (x: number, z: number): readonly number[] => celdas.get(clave(Math.floor(x / CELDA), Math.floor(z / CELDA))) ?? [];
  /** The stretch of a vertical line that a cone fills, or undefined. */
  const tramo = (c: readonly number[], x: number, z: number): readonly [number, number] | undefined => {
    const vx = c[4]! - c[0]!;
    const vz = c[6]! - c[2]!;
    const wx = x - c[0]!;
    const wz = z - c[2]!;
    const m = Math.max(c[3]!, c[7]!);
    const vv = vx * vx + vz * vz;
    // Where along it the line passes within its radius.
    let a = 0;
    let b = 1;
    if (vv > 1e-6) {
      const t = (wx * vx + wz * vz) / vv;
      const d2 = wx * wx + wz * wz - t * t * vv;
      if (d2 >= m * m) return undefined;
      const s = Math.sqrt((m * m - d2) / vv);
      a = Math.max(0, t - s);
      b = Math.min(1, t + s);
      if (a > b) return undefined;
    } else if (wx * wx + wz * wz >= m * m) return undefined;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k <= 6; k++) {
      const t = a + ((b - a) * k) / 6;
      const r = c[3]! + (c[7]! - c[3]!) * t;
      const d2 = (wx - vx * t) ** 2 + (wz - vz * t) ** 2;
      if (d2 >= r * r) continue;
      const y = c[1]! + (c[5]! - c[1]!) * t;
      const e = Math.sqrt(r * r - d2);
      lo = Math.min(lo, y - e);
      hi = Math.max(hi, y + e);
    }
    return lo < hi ? [lo, hi] : undefined;
  };
  return {
    techo(x, y, z) {
      let t: number | undefined;
      for (const n of aqui(x, z)) {
        const q = tramo(conos[n]!, x, z);
        if (q && q[0] > y + TALLA - 0.2 && (t === undefined || q[0] < t)) t = q[0];
      }
      return t;
    },
    pisa(x, y, z) {
      const ts = aqui(x, z)
        .map((n) => tramo(conos[n]!, x, z))
        .filter((t): t is readonly [number, number] => !!t)
        .sort((p, q) => p[0] - q[0]);
      let suelo: number | undefined;
      // From below up, stretches that touch melt into one.
      for (let i = 0; i < ts.length; ) {
        const lo = ts[i]![0];
        let hi = ts[i]![1];
        for (i++; i < ts.length && ts[i]![0] <= hi + 0.3; i++) hi = Math.max(hi, ts[i]![1]);
        if (hi <= y + PASO) suelo = hi;
        else if (lo < y + TALLA) return "pared";
      }
      return suelo;
    },
    dentro(x, y, z, margen = 0) {
      for (const n of aqui(x, z)) {
        const c = conos[n]!;
        const v = [c[4]! - c[0]!, c[5]! - c[1]!, c[6]! - c[2]!] as const;
        const w = [x - c[0]!, y - c[1]!, z - c[2]!] as const;
        const t = Math.max(0, Math.min(1, (w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1)));
        if (Math.hypot(w[0] - v[0] * t, w[1] - v[1] * t, w[2] - v[2] * t) < c[3]! + (c[7]! - c[3]!) * t + margen) return true;
      }
      return false;
    },
  };
}
