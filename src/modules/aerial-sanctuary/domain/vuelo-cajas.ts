import type { P3 } from "./vuelo-esferas";

/**
 * FLYING ROUND WHAT IS SOLID (T121, D158; the pending of T106: «volar entre pisos atraviesa a veces un tronco de agua»).
 * In the kingdom the floors hang on the faces of tree-buildings whose water trunks rise from the dark, with the molinos'
 * rotors, the launch pad and the Starship tower among them: a flight straight from a landing to another may cross a trunk,
 * a floor or a wall. The obstacles are boxes (axis-aligned: the walk world's solids, its floors as slabs, the trunks, the
 * rotors' discs); a flight goes:
 *
 *  1. straight, if nothing is in the way;
 *  2. else out of each end to a spot with open sky over it (out from its floor, the nearest such spot round it), then
 *     straight between those two;
 *  3. else from those spots up to a height clear of everything between them, across, and down (as a helicopter).
 *
 * Every leg is checked at her body's middle (`ALTO` over the points, which are her feet). Pure. Nuestro.
 */
export interface Caja {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  readonly z0: number;
  readonly z1: number;
}

export const VUELO_CAJAS = {
  /** Her body's middle over her feet (the points), m: legs are checked there. */
  alto: 1,
  /** Kept from a box, m (vertical and cruise legs). */
  margen: 1.5,
  /** Searching a spot with open sky: this many directions round, every `paso` m, up to `lejos` m. */
  rumbos: 16,
  paso: 4,
  lejos: 240,
  /** Over the highest thing between the two spots, m. */
  sobre: 12,
  /** The plan's cells of the index, m. */
  celda: 40,
} as const;

/** The boxes, indexed by cells of the plan (each box in every cell its footprint touches). */
export class CajasVuelo {
  private readonly cells = new Map<string, number[]>();
  /** The highest top of them all (open sky is over it). */
  readonly techo: number;
  constructor(readonly cajas: readonly Caja[]) {
    const C = VUELO_CAJAS.celda;
    cajas.forEach((q, i) => {
      for (let cx = Math.floor(q.x0 / C); cx <= Math.floor(q.x1 / C); cx++)
        for (let cz = Math.floor(q.z0 / C); cz <= Math.floor(q.z1 / C); cz++) {
          const k = `${cx},${cz}`;
          const l = this.cells.get(k);
          if (l) l.push(i);
          else this.cells.set(k, [i]);
        }
    });
    this.techo = cajas.reduce((m, q) => Math.max(m, q.y1), -Infinity);
  }

  /** The boxes whose cells the plan segment a→b (widened by `m`) touches. */
  private near(a: P3, b: P3, m: number): Caja[] {
    const C = VUELO_CAJAS.celda;
    const seen = new Set<number>();
    const out: Caja[] = [];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (C / 2)));
    for (let i = 0; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n;
      const z = a.z + ((b.z - a.z) * i) / n;
      for (let cx = Math.floor((x - m) / C); cx <= Math.floor((x + m) / C); cx++)
        for (let cz = Math.floor((z - m) / C); cz <= Math.floor((z + m) / C); cz++)
          for (const j of this.cells.get(`${cx},${cz}`) ?? []) {
            if (seen.has(j)) continue;
            seen.add(j);
            out.push(this.cajas[j]!);
          }
    }
    return out;
  }

  /** The first box the segment a→b (her body: points lifted `alto`) comes within `m` of, if any. */
  choca(a: P3, b: P3, m = 0): Caja | undefined {
    const h = VUELO_CAJAS.alto;
    const A = { x: a.x, y: a.y + h, z: a.z };
    const B = { x: b.x, y: b.y + h, z: b.z };
    return this.near(A, B, m + 1).find((q) => cruza(A, B, q, m));
  }

  /** The highest top of the boxes near the plan segment a→b (within `m`), or -Infinity. */
  techoEntre(a: P3, b: P3, m: number): number {
    return this.near(a, b, m).reduce((t, q) => (segPlano(a, b, q, m) ? Math.max(t, q.y1) : t), -Infinity);
  }

  /** Whether the sky over `p` is open: nothing over her from `p` up. */
  cieloAbierto(p: P3): boolean {
    const m = VUELO_CAJAS.margen;
    return !this.near(p, p, m).some((q) => q.y1 > p.y + VUELO_CAJAS.alto - m && p.x > q.x0 - m && p.x < q.x1 + m && p.z > q.z0 - m && p.z < q.z1 + m);
  }

  /**
   * Out of `p` to the nearest spot with open sky over it reached by a clear straight leg at her height (round her, every
   * `rumbos`); `p` itself if its sky is open; undefined if none within `lejos`.
   */
  salida(p: P3): P3 | undefined {
    if (this.cieloAbierto(p)) return p;
    const V = VUELO_CAJAS;
    for (let d = V.paso; d <= V.lejos; d += V.paso)
      for (let i = 0; i < V.rumbos; i++) {
        const t = (2 * Math.PI * i) / V.rumbos;
        const q = { x: p.x + Math.cos(t) * d, y: p.y, z: p.z + Math.sin(t) * d };
        if (this.cieloAbierto(q) && !this.choca(p, q)) return q;
      }
    return undefined;
  }
}

/** Does the segment a→b pass inside box q widened by m (open: touching its faces is not inside)? */
export function cruza(a: P3, b: P3, q: Caja, m = 0): boolean {
  let t0 = 0;
  let t1 = 1;
  const ejes: readonly (readonly [number, number, number, number])[] = [
    [a.x, b.x - a.x, q.x0 - m, q.x1 + m],
    [a.y, b.y - a.y, q.y0 - m, q.y1 + m],
    [a.z, b.z - a.z, q.z0 - m, q.z1 + m],
  ];
  for (const [p, d, lo, hi] of ejes) {
    if (Math.abs(d) < 1e-9) {
      if (p <= lo || p >= hi) return false;
      continue;
    }
    let u = (lo - p) / d;
    let v = (hi - p) / d;
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 >= t1) return false;
  }
  return true;
}

/** Does the plan segment a→b pass within `m` of box q's footprint? */
function segPlano(a: P3, b: P3, q: Caja, m: number): boolean {
  return cruza({ x: a.x, y: 0, z: a.z }, { x: b.x, y: 0, z: b.z }, { ...q, y0: -1, y1: 1 }, m);
}

/**
 * The way from `a` to `b` round the boxes (both ends included), or undefined when there is none (no spot with open sky
 * near an end). See the file's head for the three tries.
 */
export function rodeoCajas(a: P3, b: P3, K: CajasVuelo): P3[] | undefined {
  if (!K.choca(a, b)) return [a, b];
  const sa = K.salida(a);
  const sb = K.salida(b);
  if (!sa || !sb) return undefined;
  const ends = (mid: P3[]): P3[] => [a, ...(sa === a ? [] : [sa]), ...mid, ...(sb === b ? [] : [sb]), b];
  const m = VUELO_CAJAS.margen;
  if (!K.choca(sa, sb, m)) return ends([]);
  const y = Math.max(sa.y, sb.y, K.techoEntre(sa, sb, m + 2) + VUELO_CAJAS.sobre);
  const ua = { x: sa.x, y, z: sa.z };
  const ub = { x: sb.x, y, z: sb.z };
  return ends([ua, ub]);
}
