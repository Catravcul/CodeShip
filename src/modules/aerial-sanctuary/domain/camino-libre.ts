/**
 * A FREE WAY THROUGH A SPACE OF OBSTACLES (T120, D158; nuestro): A* over a lattice of `paso` m (26 neighbours) between two
 * points, through the points where `libre` holds, then pulled straight (each corner skipped while the straight stretch
 * stays free, checked every `paso` / 3 m). For what is too big for the flights' simple rounding: the grown horseshoe
 * crab (466 m) leaving the ship of the 2 by its top hatch (data/criadero-limulo.ts `salidaLimulo`). Pure.
 */
export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface OpcionesCamino {
  /** The lattice's step, m. */
  readonly paso: number;
  /** The lattice's origin (a node falls on it) and how far it reaches from it, m. */
  readonly centro: P3;
  readonly alcance: number;
  /** At most this many nodes looked at (then: no way). */
  readonly max?: number;
}

const d3 = (a: P3, b: P3): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** Is the straight stretch a→b free (every ~`cada` m)? */
export function tramoLibre(a: P3, b: P3, libre: (p: P3) => boolean, cada: number): boolean {
  const n = Math.max(1, Math.ceil(d3(a, b) / cada));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (!libre({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t })) return false;
  }
  return true;
}

/** A binary heap of node keys by their score. */
class Monticulo {
  private readonly k: number[] = [];
  private readonly f: number[] = [];
  get size(): number {
    return this.k.length;
  }
  push(key: number, score: number): void {
    const k = this.k;
    const f = this.f;
    k.push(key);
    f.push(score);
    let i = k.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (f[p]! <= f[i]!) break;
      [k[p], k[i]] = [k[i]!, k[p]!];
      [f[p], f[i]] = [f[i]!, f[p]!];
      i = p;
    }
  }
  pop(): number {
    const k = this.k;
    const f = this.f;
    const top = k[0]!;
    const lk = k.pop()!;
    const lf = f.pop()!;
    if (k.length) {
      k[0] = lk;
      f[0] = lf;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < k.length && f[l]! < f[m]!) m = l;
        if (r < k.length && f[r]! < f[m]!) m = r;
        if (m === i) break;
        [k[m], k[i]] = [k[i]!, k[m]!];
        [f[m], f[i]] = [f[i]!, f[m]!];
        i = m;
      }
    }
    return top;
  }
}

/**
 * The way from `a` to `b` (both included, both must be free) through the free points, or undefined if there is none
 * (within `max` nodes). The ends join the lattice by straight free stretches.
 */
export function caminoLibre(a: P3, b: P3, libre: (p: P3) => boolean, o: OpcionesCamino): P3[] | undefined {
  const h = o.paso;
  const cada = h / 3;
  if (tramoLibre(a, b, libre, cada)) return [a, b];
  const n = Math.ceil(o.alcance / h);
  const W = 2 * n + 1;
  const key = (i: number, j: number, k: number): number => (i + n) + W * ((j + n) + W * (k + n));
  const at = (key: number): P3 => {
    const i = (key % W) - n;
    const j = (Math.floor(key / W) % W) - n;
    const k = Math.floor(key / (W * W)) - n;
    return { x: o.centro.x + i * h, y: o.centro.y + j * h, z: o.centro.z + k * h };
  };
  const memo = new Map<number, boolean>();
  const libreNodo = (q: number): boolean => {
    let v = memo.get(q);
    if (v === undefined) memo.set(q, (v = libre(at(q))));
    return v;
  };
  // The free nodes next to an end it reaches straight (the nearest first).
  const cerca = (p: P3): number[] => {
    const i0 = Math.round((p.x - o.centro.x) / h);
    const j0 = Math.round((p.y - o.centro.y) / h);
    const k0 = Math.round((p.z - o.centro.z) / h);
    const out: { q: number; d: number }[] = [];
    for (let r = 0; r <= 3 && !out.length; r++)
      for (let i = i0 - r; i <= i0 + r; i++)
        for (let j = j0 - r; j <= j0 + r; j++)
          for (let k = k0 - r; k <= k0 + r; k++) {
            if (Math.abs(i) > n || Math.abs(j) > n || Math.abs(k) > n) continue;
            const q = key(i, j, k);
            if (libreNodo(q) && tramoLibre(p, at(q), libre, cada)) out.push({ q, d: d3(p, at(q)) });
          }
    return out.sort((x, y) => x.d - y.d).map((x) => x.q);
  };
  const desde = cerca(a);
  const hasta = new Set(cerca(b));
  if (!desde.length || !hasta.size) return undefined;
  const g = new Map<number, number>();
  const de = new Map<number, number>();
  const abiertos = new Monticulo();
  for (const q of desde) {
    g.set(q, d3(a, at(q)));
    abiertos.push(q, g.get(q)! + d3(at(q), b));
  }
  const cerrados = new Set<number>();
  const max = o.max ?? 400000;
  let fin: number | undefined;
  while (abiertos.size && cerrados.size < max) {
    const q = abiertos.pop();
    if (cerrados.has(q)) continue;
    cerrados.add(q);
    if (hasta.has(q)) {
      fin = q;
      break;
    }
    const p = at(q);
    const i = Math.round((p.x - o.centro.x) / h);
    const j = Math.round((p.y - o.centro.y) / h);
    const k = Math.round((p.z - o.centro.z) / h);
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++)
        for (let dk = -1; dk <= 1; dk++) {
          if (!di && !dj && !dk) continue;
          if (Math.abs(i + di) > n || Math.abs(j + dj) > n || Math.abs(k + dk) > n) continue;
          const v = key(i + di, j + dj, k + dk);
          if (cerrados.has(v) || !libreNodo(v)) continue;
          const nv = g.get(q)! + h * Math.hypot(di, dj, dk);
          if (nv >= (g.get(v) ?? Infinity)) continue;
          g.set(v, nv);
          de.set(v, q);
          abiertos.push(v, nv + d3(at(v), b));
        }
  }
  if (fin === undefined) return undefined;
  const nodos: P3[] = [];
  for (let q: number | undefined = fin; q !== undefined; q = de.get(q)) nodos.push(at(q));
  const crudo = [a, ...nodos.reverse(), b];
  // Pulled straight: from each point, the farthest one reached by a free straight stretch.
  const out: P3[] = [a];
  let i = 0;
  while (i < crudo.length - 1) {
    let j = crudo.length - 1;
    while (j > i + 1 && !tramoLibre(crudo[i]!, crudo[j]!, libre, cada)) j--;
    out.push(crudo[j]!);
    i = j;
  }
  return out;
}

/** The length of a way, m. */
export const largoCamino = (w: readonly P3[]): number => w.reduce((s, p, i) => (i ? s + d3(w[i - 1]!, p) : 0), 0);
