import type { EdificioArbol, PisoPlano } from "./edificio-arbol";

/**
 * POR DÓNDE SE ANDA EN UN EDIFICIO-ÁRBOL (Berón 2026-12-20: «agrega a los humanos a la nueva sabana»): las personas van a su
 * sitio por los caminos de verdad del edificio, los mismos que pisa Doménica (edificio-arbol.ts `piso`): suben por la
 * escalera de caracol o la rampa, cruzan los puentes y atraviesan cada piso rodeando lo que hay en él (los muebles, los
 * troncos, las barandillas). Sin teletransportes (reglas.md).
 *
 * Cómo (nuestro): cada escalera, puente y senda del plano es un tramo (una línea de puntos con su altura); donde un tramo
 * toca un piso, o el suelo, o a otro tramo, hay un nudo. Entre los nudos de un mismo piso se anda por él: una búsqueda A*
 * en una rejilla de 0,4 m de lo que su `piso` deja pisar. El camino más corto, por Dijkstra. Puro.
 *
 * Todo en metros del plano (bx al este, by al norte, z la altura de los pies).
 */
export interface PuntoPlano {
  readonly bx: number;
  readonly by: number;
  readonly z: number;
}

/** The plain under the building, as one more «floor» (its height 0). */
const SUELO = "suelo";
const CELDA = 0.4;
const TOCA_Z = 0.3;

interface Nudo {
  readonly p: PuntoPlano;
  /** The floors it is on (ids; «suelo» for the plain). */
  readonly pisos: Set<string>;
}
interface Arista {
  readonly a: number;
  readonly b: number;
  readonly coste: number;
  /** Along a stair, bridge or way: its points from a to b. Without them, across a floor (A*). */
  readonly tramo?: readonly PuntoPlano[];
  readonly piso?: string;
}

interface Rejilla {
  readonly x0: number;
  readonly y0: number;
  readonly n: number;
  readonly libre: Uint8Array;
  /** The steps from each cell to its eight neighbours already looked at, and which are open (two bits each). */
  readonly pasos: Uint32Array;
}

const dist = (a: PuntoPlano, b: PuntoPlano): number => Math.hypot(a.bx - b.bx, a.by - b.by, a.z - b.z);
const largo = (pts: readonly PuntoPlano[]): number => pts.slice(1).reduce((s, p, i) => s + dist(pts[i]!, p), 0);

/** A straight stretch cut into points no more than `paso` apart (both ends included). */
function trocear(a: PuntoPlano, b: PuntoPlano, paso: number, z = (t: number) => a.z + (b.z - a.z) * t): PuntoPlano[] {
  const n = Math.max(1, Math.ceil(Math.hypot(b.bx - a.bx, b.by - a.by) / paso));
  return Array.from({ length: n + 1 }, (_, i) => ({ bx: a.bx + ((b.bx - a.bx) * i) / n, by: a.by + ((b.by - a.by) * i) / n, z: z(i / n) }));
}

export class Caminos {
  private readonly nudos: Nudo[] = [];
  private readonly aristas: Arista[] = [];
  private readonly rejillas = new Map<string, Rejilla>();
  private readonly cache = new Map<string, PuntoPlano[] | undefined>();
  private readonly cruces = new Map<string, PuntoPlano[] | undefined>();
  private readonly juntar: [number, number, number, number][] = [];
  readonly pie: PuntoPlano;

  constructor(readonly e: EdificioArbol) {
    const { patio } = e.sitio;
    this.pie = { bx: patio.bx, by: patio.by, z: 0 };
    const tramos: PuntoPlano[][] = [];
    for (const { p, q, cae } of e.plano.puentes ?? []) tramos.push(trocear({ bx: p[0], by: p[1], z: p[2] }, { bx: q[0], by: q[1], z: q[2] }, 0.6, (t) => p[2] + (q[2] - p[2]) * t - 4 * cae * t * (1 - t)));
    for (const c of e.plano.caracoles ?? []) {
      // The stair's middle line, from its top (at `fin`) down its turns (as edificio-arbol.ts reads it), to where it meets the ground.
      const rm = (c.r0 + c.r1) / 2;
      const pts: PuntoPlano[] = [];
      const pasos = Math.ceil((c.vueltas * 2 * Math.PI * rm) / 0.5);
      for (let i = 0; i <= pasos; i++) {
        const t = Math.min(c.vueltas - 0.003, Math.max(0.003, (c.vueltas * i) / pasos));
        const z = c.z1 - ((c.z1 - c.z0) * t) / c.vueltas;
        const a = c.fin - 2 * Math.PI * t;
        if (z < 0.06) {
          pts.push({ bx: c.bx + Math.cos(a) * rm, by: c.by + Math.sin(a) * rm, z: 0 });
          break;
        }
        pts.push({ bx: c.bx + Math.cos(a) * rm, by: c.by + Math.sin(a) * rm, z });
      }
      tramos.push(pts.reverse());
    }
    for (const s of e.plano.sendas ?? []) {
      const pts: PuntoPlano[] = [];
      s.pts.forEach((q, i) => {
        const b = { bx: q[0], by: q[1], z: q[2] };
        if (i === 0) pts.push(b);
        else pts.push(...trocear(pts[pts.length - 1]!, b, 0.6).slice(1));
      });
      tramos.push(pts);
    }
    // The knots of each stretch: its ends, where it touches a floor or the plain, and where another stretch's end meets it.
    const marcas = tramos.map((t) => new Map<number, Set<string>>([[0, new Set()], [t.length - 1, new Set()]]));
    const marcar = (i: number, k: number, piso?: string): void => {
      const m = marcas[i]!;
      if (!m.has(k)) m.set(k, new Set());
      if (piso) m.get(k)!.add(piso);
    };
    tramos.forEach((t, i) => {
      for (const p of e.plano.pisos) {
        // The run of points on this floor: its knot where it is nearest the floor's height (an end, if one is on it).
        let mejor = -1;
        let dz = Infinity;
        t.forEach((q, k) => {
          if (!this.sobre(p, q, k === 0 || k === t.length - 1)) return;
          const d = Math.abs(q.z - p.z) - (k === 0 || k === t.length - 1 ? 0.05 : 0);
          if (d < dz) {
            dz = d;
            mejor = k;
          }
        });
        if (mejor >= 0) marcar(i, mejor, p.id);
      }
      t.forEach((q, k) => {
        if (q.z < TOCA_Z && (k === 0 || k === t.length - 1 || t[k - 1]!.z >= TOCA_Z)) marcar(i, k, SUELO);
      });
    });
    tramos.forEach((t, i) => {
      for (const k of [0, t.length - 1]) {
        const q = t[k]!;
        tramos.forEach((u, j) => {
          if (j === i) return;
          let mejor = -1;
          let d = 0.9;
          u.forEach((w, m) => {
            const dd = Math.hypot(w.bx - q.bx, w.by - q.by);
            if (dd < d && Math.abs(w.z - q.z) < 0.4) {
              d = dd;
              mejor = m;
            }
          });
          if (mejor >= 0) {
            marcar(j, mejor);
            this.juntar.push([i, k, j, mejor]);
          }
        });
      }
    });
    const id = new Map<string, number>();
    tramos.forEach((t, i) => {
      const ks = [...marcas[i]!.keys()].sort((a, b) => a - b);
      for (const k of ks) {
        id.set(`${i}:${k}`, this.nudos.length);
        this.nudos.push({ p: t[k]!, pisos: marcas[i]!.get(k)! });
      }
      for (let n = 1; n < ks.length; n++) {
        const tramo = t.slice(ks[n - 1]!, ks[n]! + 1);
        this.aristas.push({ a: id.get(`${i}:${ks[n - 1]}`)!, b: id.get(`${i}:${ks[n]}`)!, coste: largo(tramo), tramo });
      }
    });
    for (const [i, k, j, m] of this.juntar) {
      const a = id.get(`${i}:${k}`)!;
      const b = id.get(`${j}:${m}`)!;
      this.aristas.push({ a, b, coste: dist(this.nudos[a]!.p, this.nudos[b]!.p), tramo: [this.nudos[a]!.p, this.nudos[b]!.p] });
    }
    // Floors side by side at one height (no stretch between them): one walks from one to the other.
    const pisos = e.plano.pisos;
    pisos.forEach((p, i) =>
      pisos.slice(i + 1).forEach((q) => {
        if (Math.abs(p.z - q.z) > 0.1 || Math.hypot(p.bx - q.bx, p.by - q.by) > p.r + q.r - 0.6 || Math.hypot(p.bx - q.bx, p.by - q.by) < Math.max(p.hueco, q.hueco)) return;
        // A knot on their shared edge, on both.
        const d = Math.hypot(q.bx - p.bx, q.by - p.by);
        const f = (p.r - (p.r + q.r - d) / 2) / d;
        this.nudos.push({ p: { bx: p.bx + (q.bx - p.bx) * f, by: p.by + (q.by - p.by) * f, z: p.z }, pisos: new Set([p.id, q.id]) });
      }),
    );
    // Across each floor: between any two of its knots.
    const en = new Map<string, number[]>();
    this.nudos.forEach((n, i) => n.pisos.forEach((p) => en.set(p, [...(en.get(p) ?? []), i])));
    for (const [piso, ns] of en)
      ns.forEach((a, i) => ns.slice(i + 1).forEach((b) => this.aristas.push({ a, b, coste: dist(this.nudos[a]!.p, this.nudos[b]!.p) * 1.15, piso })));
  }
  /** Is a point of a stretch on a floor (over it, within its edge and outside its well, at its height)? */
  private sobre(p: PisoPlano, q: PuntoPlano, extremo = false): boolean {
    const d = Math.hypot(q.bx - p.bx, q.by - p.by);
    // A stair's end may stop short of the edge it is stepped onto (its middle line is inside the floor's well, its foot
    // just beyond the floor's rim).
    return Math.abs(q.z - p.z) < TOCA_Z && d < p.r + (extremo ? 1.5 : 0.4) && d > p.hueco - 1.6;
  }

  /** The floor a point is on («suelo», the plain), or undefined. */
  pisoDe(q: PuntoPlano): string | undefined {
    if (q.z < TOCA_Z) return SUELO;
    let mejor: PisoPlano | undefined;
    for (const p of this.e.plano.pisos) if (this.sobre(p, q) && (!mejor || Math.abs(q.z - p.z) < Math.abs(q.z - mejor.z))) mejor = p;
    return mejor?.id;
  }

  /** Can one stand at a point of the plan with the feet at `z` (the building's own floor function)? */
  pisable(bx: number, by: number, z: number): boolean {
    const s = this.e.aEscena(bx, by);
    const y = this.e.piso(s.x, s.z, z + 0.05);
    if (z < TOCA_Z) return y === undefined || (typeof y === "number" && y < TOCA_Z);
    return typeof y === "number" && Math.abs(y - z) <= 0.5;
  }

  /** Can one walk straight from p to q on a floor at height z (every 8 cm, and 12 cm to each side: no clipping a corner)? */
  private recto(p: PuntoPlano, q: PuntoPlano, z: number): boolean {
    const L = Math.hypot(q.bx - p.bx, q.by - p.by);
    if (L < 1e-6) return true;
    const n = Math.ceil(L / 0.08);
    const ox = (-(q.by - p.by) / L) * 0.12;
    const oy = ((q.bx - p.bx) / L) * 0.12;
    for (let i = 1; i < n; i++) {
      const x = p.bx + ((q.bx - p.bx) * i) / n;
      const y = p.by + ((q.by - p.by) * i) / n;
      if (!this.pisable(x, y, z) || !this.pisable(x + ox, y + oy, z) || !this.pisable(x - ox, y - oy, z)) return false;
    }
    return true;
  }

  /** A floor's grid of the cells one can stand on, made once. */
  private rejilla(piso: string): Rejilla {
    let g = this.rejillas.get(piso);
    if (g) return g;
    // The plain: round the yard at the stair's foot (all that is walked of it here).
    const { patio } = this.e.sitio;
    const p = piso === SUELO ? { bx: patio.bx, by: patio.by, r: patio.r + 6, z: 0 } : this.e.plano.pisos.find((q) => q.id === piso)!;
    const R = p.r + 3;
    const n = Math.ceil((2 * R) / CELDA);
    const x0 = p.bx - R;
    const y0 = p.by - R;
    const base = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) base[j * n + i] = this.pisable(x0 + (i + 0.5) * CELDA, y0 + (j + 0.5) * CELDA, p.z) ? 1 : 0;
    // (Narrow ways, a stair's landing 0,8 m wide, stay open: the places to stand ask for room round them, `plazas`.)
    const libre = base;
    this.rejillas.set(piso, (g = { x0, y0, n, libre, pasos: new Uint32Array(n * n) }));
    return g;
  }

  /** Across a floor from a to b (A* on its grid), simplified to the corners; undefined if there is no way. */
  cruzar(piso: string, a: PuntoPlano, b: PuntoPlano): PuntoPlano[] | undefined {
    const z = piso === SUELO ? 0 : this.e.plano.pisos.find((q) => q.id === piso)!.z;
    const g = this.rejilla(piso);
    const celda = (q: PuntoPlano): number | undefined => {
      const i = Math.floor((q.bx - g.x0) / CELDA);
      const j = Math.floor((q.by - g.y0) / CELDA);
      if (i < 0 || j < 0 || i >= g.n || j >= g.n) return undefined;
      // The nearest free cell that one walks to straight from the point (a stair's top in a well, a bridge's end).
      const cands: [number, number][] = [];
      for (let dj = -5; dj <= 5; dj++)
        for (let di = -5; di <= 5; di++) {
          const ii = i + di;
          const jj = j + dj;
          if (ii >= 0 && jj >= 0 && ii < g.n && jj < g.n && g.libre[jj * g.n + ii]) cands.push([di * di + dj * dj, jj * g.n + ii]);
        }
      cands.sort((u, v) => u[0] - v[0]);
      for (const [, k] of cands) {
        const cx = g.x0 + ((k % g.n) + 0.5) * CELDA;
        const cy = g.y0 + (Math.floor(k / g.n) + 0.5) * CELDA;
        if (this.recto(q, { bx: cx, by: cy, z }, z)) return k;
      }
      return undefined;
    };
    const s = celda(a);
    const t = celda(b);
    if (s === undefined || t === undefined) return undefined;
    const N = g.n;
    const h = (k: number) => Math.hypot((k % N) - (t % N), Math.floor(k / N) - Math.floor(t / N));
    const gs = new Float64Array(N * N).fill(Infinity);
    const de = new Int32Array(N * N).fill(-1);
    const abierta: number[] = [s];
    gs[s] = 0;
    const f = new Float64Array(N * N).fill(Infinity);
    f[s] = h(s);
    const cerrada = new Uint8Array(N * N);
    while (abierta.length) {
      let bi = 0;
      for (let i = 1; i < abierta.length; i++) if (f[abierta[i]!]! < f[abierta[bi]!]!) bi = i;
      const k = abierta[bi]!;
      abierta[bi] = abierta[abierta.length - 1]!;
      abierta.pop();
      if (k === t) break;
      if (cerrada[k]) continue;
      cerrada[k] = 1;
      const i = k % N;
      const j = Math.floor(k / N);
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const ii = i + di;
          const jj = j + dj;
          if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
          const m = jj * N + ii;
          if (!g.libre[m] || cerrada[m]) continue;
          // No cutting a corner.
          if (di && dj && (!g.libre[j * N + ii] || !g.libre[jj * N + i])) continue;
          // Nor stepping through a railing that runs between two cells (on the building; the plain has none).
          if (piso !== SUELO) {
            // Each step is looked at once (bit 2·dir: known, 2·dir+1: open), kept in the floor's grid.
            const dir = (dj + 1) * 3 + (di + 1);
            let pasos = g.pasos[k]!;
            if (!((pasos >> (2 * dir)) & 1)) {
              const ok = this.recto({ bx: g.x0 + (i + 0.5) * CELDA, by: g.y0 + (j + 0.5) * CELDA, z }, { bx: g.x0 + (ii + 0.5) * CELDA, by: g.y0 + (jj + 0.5) * CELDA, z }, z);
              g.pasos[k] = pasos = pasos | (1 << (2 * dir)) | (ok ? 1 << (2 * dir + 1) : 0);
            }
            if (!((pasos >> (2 * dir + 1)) & 1)) continue;
          }
          const c = gs[k]! + (di && dj ? Math.SQRT2 : 1);
          if (c < gs[m]!) {
            gs[m] = c;
            de[m] = k;
            f[m] = c + h(m);
            abierta.push(m);
          }
        }
    }
    if (de[t] === -1 && s !== t) return undefined;
    const celdas: number[] = [];
    for (let k = t; k !== -1; k = de[k]!) celdas.push(k);
    celdas.reverse();
    const pt = (k: number): PuntoPlano => ({ bx: g.x0 + ((k % N) + 0.5) * CELDA, by: g.y0 + (Math.floor(k / N) + 0.5) * CELDA, z });
    // Kept: only the corners one cannot see past (a straight line between two kept points stays on free cells).
    const ve = (p: PuntoPlano, q: PuntoPlano): boolean => this.recto(p, q, z);
    const pts = celdas.map(pt);
    const out: PuntoPlano[] = [{ ...a, z }];
    let ultimo = pts[0]!;
    out.push(ultimo);
    for (let i = 1; i < pts.length; i++) if (!ve(ultimo, pts[i]!)) out.push((ultimo = pts[i - 1]!));
    out.push(pts[pts.length - 1]!, { ...b, z });
    return out.filter((q, i) => i === 0 || Math.hypot(q.bx - out[i - 1]!.bx, q.by - out[i - 1]!.by) > 0.01);
  }

  private claveCruce(piso: string | undefined, a: PuntoPlano, b: PuntoPlano): string | undefined {
    return piso && `${piso}|${a.bx},${a.by},${a.z}|${b.bx},${b.by},${b.z}`;
  }
  private cruce(piso: string, a: PuntoPlano, b: PuntoPlano): PuntoPlano[] | undefined {
    const k = this.claveCruce(piso, a, b)!;
    if (!this.cruces.has(k)) this.cruces.set(k, this.cruzar(piso, a, b));
    return this.cruces.get(k);
  }

  /**
   * Up to `n` places to stand on a floor, in a ring round its middle (a corro, from the edge inwards), each with a body's
   * room free round it and 1,2 m from the next. Each looks at the floor's middle. In a room walled inside its deck (`dentro`)
   * they stand inside, in front of the benches along its wall, not on the balcony beyond it (Berón 2026-12-21).
   */
  plazas(piso: string, n: number): (PuntoPlano & { readonly mira: { readonly bx: number; readonly by: number } })[] {
    const p = this.e.plano.pisos.find((q) => q.id === piso)!;
    const g = this.rejilla(piso);
    const libre = (bx: number, by: number): boolean => {
      for (const [dx, dy] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]] as const) {
        const i = Math.floor((bx + dx - g.x0) / CELDA);
        const j = Math.floor((by + dy - g.y0) / CELDA);
        if (i < 0 || j < 0 || i >= g.n || j >= g.n || !g.libre[j * g.n + i]) return false;
      }
      return true;
    };
    const out: (PuntoPlano & { mira: { bx: number; by: number } })[] = [];
    for (let rho = Math.min(p.r - 1, (p.dentro ?? Infinity) - 1.8); rho > Math.max(0.6, p.hueco + 0.8) && out.length < n; rho -= 1.3) {
      const m = Math.max(1, Math.floor((2 * Math.PI * rho) / 1.3));
      for (let k = 0; k < m && out.length < n; k++) {
        const a = (2 * Math.PI * k) / m + rho;
        const q = { bx: p.bx + Math.cos(a) * rho, by: p.by + Math.sin(a) * rho, z: p.z };
        if (!libre(q.bx, q.by) || out.some((o) => Math.hypot(o.bx - q.bx, o.by - q.by) < 1.2)) continue;
        out.push({ ...q, mira: { bx: p.bx, by: p.by } });
      }
    }
    return out;
  }

  /** The way from a to b (each on a floor, or on the plain at the building's foot), as points to walk through. */
  ruta(a: PuntoPlano, b: PuntoPlano): PuntoPlano[] | undefined {
    const clave = `${a.bx.toFixed(2)},${a.by.toFixed(2)},${a.z.toFixed(2)}>${b.bx.toFixed(2)},${b.by.toFixed(2)},${b.z.toFixed(2)}`;
    if (this.cache.has(clave)) return this.cache.get(clave);
    const r = this.buscar(a, b);
    this.cache.set(clave, r);
    return r;
  }

  private buscar(a: PuntoPlano, b: PuntoPlano, intento = 0): PuntoPlano[] | undefined {
    const pa = this.pisoDe(a);
    const pb = this.pisoDe(b);
    if (!pa || !pb) return undefined;
    if (pa === pb) {
      const directo = this.cruzar(pa, a, b);
      if (directo) return directo;
    }
    // Dijkstra from a (joined to its floor's knots) to b (joined to its own).
    const N = this.nudos.length;
    const A = N;
    const B = N + 1;
    const extra: Arista[] = [];
    this.nudos.forEach((n, i) => {
      if (n.pisos.has(pa)) extra.push({ a: A, b: i, coste: dist(a, n.p) * 1.15, piso: pa });
      if (n.pisos.has(pb)) extra.push({ a: i, b: B, coste: dist(n.p, b) * 1.15, piso: pb });
    });
    const todas = [...this.aristas, ...extra];
    const vecinas = new Map<number, Arista[]>();
    for (const e of todas) {
      vecinas.set(e.a, [...(vecinas.get(e.a) ?? []), e]);
      vecinas.set(e.b, [...(vecinas.get(e.b) ?? []), e]);
    }
    const d = new Float64Array(N + 2).fill(Infinity);
    const por: (Arista | undefined)[] = new Array(N + 2);
    const hecho = new Uint8Array(N + 2);
    d[A] = 0;
    const pos = (i: number): PuntoPlano => (i === A ? a : i === B ? b : this.nudos[i]!.p);
    for (;;) {
      let u = -1;
      for (let i = 0; i < N + 2; i++) if (!hecho[i] && d[i]! < Infinity && (u < 0 || d[i]! < d[u]!)) u = i;
      if (u < 0 || u === B) break;
      hecho[u] = 1;
      for (const e of vecinas.get(u) ?? []) {
        const v = e.a === u ? e.b : e.a;
        if (v === A || hecho[v]) continue;
        // Across a floor: by the straight line's length until the way round what stands on it is looked for (below).
        const k = this.claveCruce(e.piso, pos(u), pos(v));
        const conocido = k ? this.cruces.get(k) : undefined;
        if (k && this.cruces.has(k) && !conocido) continue;
        const coste = conocido ? largo(conocido) : e.coste;
        if (d[u]! + coste < d[v]!) {
          d[v] = d[u]! + coste;
          por[v] = e;
        }
      }
    }
    if (d[B] === Infinity) return undefined;
    const pasos: { e: Arista; de: number; a: number }[] = [];
    for (let v = B; v !== A; ) {
      const e = por[v]!;
      const u = e.a === v ? e.b : e.a;
      pasos.unshift({ e, de: u, a: v });
      v = u;
    }
    const out: PuntoPlano[] = [a];
    for (const { e, de, a: hasta } of pasos) {
      let tramo: readonly PuntoPlano[] | undefined;
      if (e.tramo) tramo = e.a === de ? e.tramo : [...e.tramo].reverse();
      else tramo = this.cruce(e.piso!, pos(de), pos(hasta));
      // No way across that floor between those two: known now, so look again (at most once per crossing).
      if (!tramo) return intento < 40 ? this.buscar(a, b, intento + 1) : undefined;
      out.push(...tramo.slice(1));
    }
    return out;
  }
}
