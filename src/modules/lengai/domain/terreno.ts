import { LENGAI } from "../data/lengai";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "./escuela";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_CONVIVENCIA } from "./convivencia";
import { EDIFICIO_RESIDENCIAS } from "./residencias";

/**
 * EL SUELO DE LA SABANA (receta-escenario.md, fase 1.2): qué hay en cada punto y a qué altura. Todo lo demás lo consulta
 * (el dibujo, la colisión, el Mapa, los hogares): lo que se ve es lo que se pisa. Puro.
 *
 * Coordenadas: x este, z sur (el norte es −z), m. Las piezas (FUENTES_LENGAI):
 * - los kopjes de Gol al oeste: cúpulas de granito con bloques redondeados encima (se suben; las paredes de los bloques
 *   altos, volando);
 * - la charca al sur del centro con su orilla de barro; su agua baja en la seca y deja más barro (`Opciones.charca`);
 * - el baobab junto a unas rocas, al este de la charca (su tronco es pared);
 * - el bosque de acacias al suroeste; la hierba alta al este y al sureste; la llanura de hierba corta al norte, hacia el
 *   volcán;
 * - los termiteros (atalayas del guepardo) y la madriguera comunal de las hienas.
 */
export const MEDIO = LENGAI.medio;

/** Its tree-buildings: the plain is level under them, and no acacia grows into their trees. */
export const EDIFICIOS = [EDIFICIO_CENTRO, EDIFICIO_ESCUELA, EDIFICIO_MATRIZ, EDIFICIO_RESIDENCIAS, EDIFICIO_CONVIVENCIA] as const;

/** A stable hash in [0, 1) of two numbers. */
export const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth value noise in [0, 1). */
export function ruido(x: number, z: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = h01(xi, zi);
  const b = h01(xi + 1, zi);
  const c = h01(xi, zi + 1);
  const d = h01(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x: number, z: number): number => (ruido(x, z) * 0.6 + ruido(x * 2.1 + 5, z * 2.1 - 3) * 0.3 + ruido(x * 4.3 - 9, z * 4.3 + 7) * 0.1);

// ── Los kopjes ───────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Bloque {
  readonly x: number;
  readonly z: number;
  /** Its centre's height and its radius, m. */
  readonly y: number;
  readonly r: number;
}
export interface Kopje {
  readonly id: string;
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  /** The dome's base radius and height, m. */
  readonly r: number;
  readonly alto: number;
  readonly giro: number;
  /** How many rounded boulders sit on it. */
  readonly nBloques: number;
}

/** Gol's kopjes (the photo of the red granite with its trees and the giraffes) and the rocks by the baobab. */
export const KOPJES: readonly Kopje[] = [
  { id: "gol", nombre: "El kopje grande de Gol", x: -380, z: -90, r: 62, alto: 20, giro: 0.4, nBloques: 26 },
  { id: "gol-norte", nombre: "El kopje del norte", x: -300, z: -205, r: 34, alto: 12, giro: 1.7, nBloques: 12 },
  { id: "gol-sur", nombre: "El kopje del sur", x: -470, z: 40, r: 28, alto: 10, giro: 2.6, nBloques: 10 },
  { id: "gol-chico", nombre: "Las rocas chicas", x: -255, z: 5, r: 18, alto: 6, giro: 0.9, nBloques: 7 },
  { id: "baobab", nombre: "Las rocas del baobab", x: 215, z: 345, r: 16, alto: 5, giro: 2.2, nBloques: 7 },
];

/** A kopje's edge at an angle, m (irregular, not a circle). */
export function radioKopje(k: Kopje, ang: number): number {
  return k.r * (1 + 0.16 * Math.sin(3 * ang + k.giro) + 0.08 * Math.sin(5 * ang - k.giro * 2) + 0.05 * Math.sin(9 * ang + k.giro));
}

/** The granite dome's height over the plain at a point (0 off it). Steep sides, a rounded top (exfoliation). */
export function cupula(k: Kopje, x: number, z: number): number {
  const d = Math.hypot(x - k.x, z - k.z);
  const R = radioKopje(k, Math.atan2(z - k.z, x - k.x));
  if (d >= R) return 0;
  const u = d / R;
  // Steep faces cut by joints (the granite splits in sheets and blocks): a stepped, rugged surface, not a smooth dome.
  const juntas = 0.82 + 0.1 * ruido(x * 0.2, z * 0.2) + 0.08 * Math.abs(Math.sin(x * 0.31 + z * 0.17)) + 0.06 * ruido(x * 0.7, z * 0.7);
  return k.alto * Math.pow(1 - u * u, 0.45) * juntas;
}

const bloquesMemo = new Map<string, readonly Bloque[]>();
/** The rounded boulders on a kopje: big ones on top, smaller ones down its sides (seeded). */
export function bloques(k: Kopje): readonly Bloque[] {
  const hecho = bloquesMemo.get(k.id);
  if (hecho) return hecho;
  const out: Bloque[] = [];
  for (let i = 0; i < k.nBloques; i++) {
    const a = h01(i, k.x) * Math.PI * 2;
    const u = Math.sqrt(h01(k.z, i)) * 0.78;
    const x = k.x + Math.cos(a) * u * k.r;
    const z = k.z + Math.sin(a) * u * k.r;
    const r = k.alto * (0.3 + 0.32 * h01(i, i + k.r)) * (1.15 - u * 0.6);
    // Sitting on the dome, a little sunk in.
    out.push({ x, z, r, y: cupula(k, x, z) + r * 0.45 });
  }
  bloquesMemo.set(k.id, out);
  return out;
}

/** The rock's top at a point (dome and boulders), or undefined off every kopje. */
export function roca(x: number, z: number): number | undefined {
  let top: number | undefined;
  for (const k of KOPJES) {
    if (Math.abs(x - k.x) > k.r * 1.4 || Math.abs(z - k.z) > k.r * 1.4) continue;
    const c = cupula(k, x, z);
    if (c > 0.25) top = Math.max(top ?? 0, c);
    for (const b of bloques(k)) {
      const d2 = (x - b.x) ** 2 + (z - b.z) ** 2;
      if (d2 < b.r * b.r) top = Math.max(top ?? 0, b.y + Math.sqrt(b.r * b.r - d2));
    }
  }
  return top;
}

// ── La charca ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The waterhole at its full size (the rains): an irregular oval, deepest at the hippos' end. */
export const CHARCA = { x: 80, z: 255, a: 82, b: 54, giro: 0.35, hondoM: 3.4 } as const;

/** How far a point is into the waterhole: 0 its middle, 1 its full shore (≥1 outside). */
export function uCharca(x: number, z: number): number {
  const dx = x - CHARCA.x;
  const dz = z - CHARCA.z;
  const c = Math.cos(CHARCA.giro);
  const s = Math.sin(CHARCA.giro);
  const lx = dx * c + dz * s;
  const lz = -dx * s + dz * c;
  const ang = Math.atan2(lz, lx);
  const irreg = 1 + 0.1 * Math.sin(3 * ang + 1) + 0.06 * Math.sin(7 * ang);
  return Math.hypot(lx / CHARCA.a, lz / CHARCA.b) / irreg;
}

/** The water's top: the bed's height at the shore of this season's size. */
export const nivelCharca = (charca: number): number => -CHARCA.hondoM * (1 - charca * charca);

export interface Opciones {
  /** The waterhole's size this season (ESTACIONES_LENGAI). */
  readonly charca: number;
}

// ── El baobab, las acacias, los termiteros y la madriguera ───────────────────────────────────────────────────────────────

/** ×2 outdoors (the sanctuaries' rule for flora): a big real baobab is ~4,5 m across and ~22 m tall. */
export const BAOBAB = { x: 178, z: 318, radioTronco: 4.6, alto: 44, real: { diametroM: 4.6, altoM: 22 } } as const;

export interface Acacia {
  readonly x: number;
  readonly z: number;
  /** Height and the flat crown's radius, m (×2 outdoors). */
  readonly alto: number;
  readonly copa: number;
  readonly giro: number;
  /** The trunk's lean, rad. */
  readonly inclina: number;
}

/** How dense the acacias are at a point: the woodland in the south-west, a few scattered on the plain. */
export function densidadAcacias(x: number, z: number): number {
  // A ragged edge (not a circle seen from the sky): the radius breathes with the noise.
  const bosque = Math.max(0, 1 - (Math.hypot(x + 330, z - 380) / 260) * (0.75 + 0.55 * ruido(x * 0.009 + 4, z * 0.009 - 2)));
  const sueltas = 0.06 + 0.06 * ruido(x * 0.01, z * 0.01);
  return Math.min(0.9, bosque * 0.9 + sueltas);
}

let acaciasMemo: readonly Acacia[] | undefined;
/** Every umbrella thorn (seeded): on a jittered 34 m grid, kept by the density; none on rock, water or the baobab. */
export function acacias(): readonly Acacia[] {
  if (acaciasMemo) return acaciasMemo;
  const out: Acacia[] = [];
  const P = 34;
  for (let x = -MEDIO; x <= MEDIO; x += P)
    for (let z = -MEDIO; z <= MEDIO; z += P) {
      const px = x + (h01(x, z) - 0.5) * P * 0.8;
      const pz = z + (h01(z, x) - 0.5) * P * 0.8;
      if (h01(px * 0.37, pz * 0.71) > densidadAcacias(px, pz)) continue;
      if (roca(px, pz) !== undefined || uCharca(px, pz) < 1.35 || Math.hypot(px - BAOBAB.x, pz - BAOBAB.z) < 40) continue;
      if (enMadriguera(px, pz) || TERMITEROS.some((t) => Math.hypot(px - t.x, pz - t.z) < 12)) continue;
      const k = h01(px, pz * 2);
      const copa = 2 * (3.5 + 4 * h01(pz, px * 3));
      if (EDIFICIOS.some((e) => e.ocupa(px, pz, copa))) continue;
      out.push({ x: px, z: pz, alto: 2 * (5 + 5 * k), copa, giro: h01(px * 5, pz) * Math.PI * 2, inclina: (h01(pz * 3, px) - 0.5) * 0.3 });
    }
  acaciasMemo = out;
  return out;
}

export interface Termitero {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  /** Height and base radius, m (real size: a structure, not flora). */
  readonly alto: number;
  readonly r: number;
}
/** Macrotermes mounds: the cheetah's lookouts on the plain and at the tall grass's edge. */
export const TERMITEROS: readonly Termitero[] = [
  { id: "atalaya", x: 352, z: -170, alto: 3, r: 3.2 },
  { id: "llanura", x: 120, z: -470, alto: 2.4, r: 2.6 },
  { id: "pastizal", x: 520, z: 250, alto: 2.2, r: 2.4 },
  { id: "acacias", x: -150, z: 470, alto: 2.6, r: 2.8 },
];

/** The termite mound's height at a point (a steep cone with a rounded top), or 0. */
export function termitero(x: number, z: number): number {
  let h = 0;
  for (const t of TERMITEROS) {
    const d = Math.hypot(x - t.x, z - t.z);
    if (d < t.r) h = Math.max(h, t.alto * Math.pow(1 - d / t.r, 0.7));
  }
  return h;
}

/** The hyena clan's den: a low mound of earth with its mouths (old aardvark holes, enlarged). */
export const MADRIGUERA = { x: 455, z: 165, r: 11, alto: 1.3, bocas: 6 } as const;
export const enMadriguera = (x: number, z: number): boolean => Math.hypot(x - MADRIGUERA.x, z - MADRIGUERA.z) < MADRIGUERA.r;
/** Where its mouths open, round the mound's side. */
export function bocasMadriguera(): readonly { readonly x: number; readonly z: number; readonly ang: number }[] {
  return Array.from({ length: MADRIGUERA.bocas }, (_, i) => {
    const ang = (i / MADRIGUERA.bocas) * Math.PI * 2 + 0.3 * h01(i, 7);
    const r = MADRIGUERA.r * (0.45 + 0.25 * h01(7, i));
    return { x: MADRIGUERA.x + Math.cos(ang) * r, z: MADRIGUERA.z + Math.sin(ang) * r, ang };
  });
}

/** The floors' depth under their top (a deck's 1 m and its ribs), for what passes under them. */
const BAJO_PISO_M = 1.2;

/** Whether an animal `alto` metres tall fits at a point: nothing of a tree-building over it lower than it, and no roots. */
function cabe(x: number, z: number, alto: number): boolean {
  return EDIFICIOS.every((e) => {
    if (Math.hypot(x - e.sitio.en.x, z - e.sitio.en.z) > e.sitio.llano.r + 4) return true;
    const t = e.techo(x, z);
    return t === undefined || t - BAJO_PISO_M >= alto;
  });
}

/** Whether it fits all along a short way from `p` to `q` (every 25 cm: a post can stand between two points). */
function pasa(p: { x: number; z: number }, q: { x: number; z: number }, alto: number): boolean {
  const L = Math.hypot(q.x - p.x, q.z - p.z);
  for (let t = 0.25; t < L; t += 0.25) if (!cabe(p.x + ((q.x - p.x) * t) / L, p.z + ((q.z - p.z) * t) / L, alto)) return false;
  return cabe(q.x, q.z, alto);
}

/** The search round a building runs on a 2 m grid, its cells kept (a nomad asks the same ones frame after frame). */
const RODEO_CELDA = 2;
const clave = (i: number, j: number): number => (i + 32768) * 65536 + (j + 32768);
const cabenCeldas = new Map<number, Map<number, boolean>>();
function cabeCelda(i: number, j: number, alto: number): boolean {
  let m = cabenCeldas.get(alto);
  if (!m) cabenCeldas.set(alto, (m = new Map()));
  const k = clave(i, j);
  let v = m.get(k);
  if (v === undefined) m.set(k, (v = cabe((i + 0.5) * RODEO_CELDA, (j + 0.5) * RODEO_CELDA, alto)));
  return v;
}

/**
 * The clear spots nearest `c` (up to 60 m off): of those up to 4 m further than the nearest, the one closest to `antes`
 * (so it keeps to one side); without `antes`, the nearest. Undefined if none.
 */
function claroCerca(c: { x: number; z: number }, alto: number, antes?: { x: number; z: number }): { x: number; z: number } | undefined {
  const ci = Math.floor(c.x / RODEO_CELDA);
  const cj = Math.floor(c.z / RODEO_CELDA);
  const holgura = antes ? 4 : 0;
  const vistos: { x: number; z: number; d: number }[] = [];
  let d0 = Infinity;
  for (let k = 0; (k - 1) * RODEO_CELDA <= Math.min(60, d0 + holgura); k++)
    for (let di = -k; di <= k; di++)
      for (let dj = -k; dj <= k; dj++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== k || !cabeCelda(ci + di, cj + dj, alto)) continue;
        const x = (ci + di + 0.5) * RODEO_CELDA;
        const z = (cj + dj + 0.5) * RODEO_CELDA;
        const d = Math.hypot(x - c.x, z - c.z);
        d0 = Math.min(d0, d);
        vistos.push({ x, z, d });
      }
  let mejor: { x: number; z: number } | undefined;
  let m = Infinity;
  for (const v of vistos) {
    if (v.d > d0 + holgura) continue;
    const f = antes ? Math.hypot(v.x - antes.x, v.z - antes.z) : v.d;
    if (f < m) [mejor, m] = [v, f];
  }
  return mejor && { x: mejor.x, z: mejor.z };
}

/**
 * Where a big animal on its way stands by the tree-buildings (2026-12-22, N2's walkways at ~10 m and the fauna at twice its
 * size): if its way goes under a floor lower than it (`alto`, metres) or through a tree's roots, a clear spot round it, so
 * it walks round the building; from `antes` at most `paso` metres a call, so it never jumps (it catches up with its way
 * afterwards). If it stands where it does not fit (pushed there by a charge, or born there), it walks out the shortest way.
 */
export function rodeaEdificios(p: { x: number; z: number }, alto: number, antes?: { x: number; z: number }, paso = Infinity): { x: number; z: number } {
  const hacia = (de: { x: number; z: number }, a: { x: number; z: number }) => {
    const d = Math.hypot(a.x - de.x, a.z - de.z);
    return d <= paso ? a : { x: de.x + ((a.x - de.x) / d) * paso, z: de.z + ((a.z - de.z) / d) * paso };
  };
  if (antes && !cabe(antes.x, antes.z, alto)) {
    const fuera = claroCerca(antes, alto);
    return fuera ? hacia(antes, fuera) : p;
  }
  const q = cabe(p.x, p.z, alto) ? p : (claroCerca(p, alto, antes) ?? antes ?? p);
  if (!antes || (Math.hypot(q.x - antes.x, q.z - antes.z) <= paso && pasa(antes, q, alto))) return q;
  // Too far for one step: the clear step nearest it (round the building's edge, not through it; along it at a corner).
  let mejor = antes;
  let falta = Infinity;
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * Math.PI * 2;
    const x = antes.x + Math.cos(a) * paso;
    const z = antes.z + Math.sin(a) * paso;
    const f = Math.hypot(x - q.x, z - q.z);
    if (f < falta && pasa(antes, { x, z }, alto)) [mejor, falta] = [{ x, z }, f];
  }
  return mejor;
}

/** Its clearance round it on the grid (cells), for a loop's way round a building: a fifth of its height (an elephant's flank). */
const holguraDe = (alto: number): number => Math.max(1, Math.round((alto * 0.2) / RODEO_CELDA));
const holgados = new Map<number, Map<number, boolean>>();
function cabeHolgado(i: number, j: number, alto: number): boolean {
  let m = holgados.get(alto);
  if (!m) holgados.set(alto, (m = new Map()));
  const k = clave(i, j);
  let v = m.get(k);
  if (v === undefined) {
    const h = holguraDe(alto);
    v = true;
    for (let di = -h; di <= h && v; di++) for (let dj = -h; dj <= h && v; dj++) if (di * di + dj * dj <= h * h && !cabeCelda(i + di, j + dj, alto)) v = false;
    m.set(k, v);
  }
  return v;
}

type Punto = { readonly x: number; readonly z: number };

/** The best way on the grid between two points (A*, eight neighbours, no corner cutting), within `caja`; undefined if none. */
function caminoEnRejilla(de: Punto, a: Punto, alto: number, caja: { i0: number; j0: number; i1: number; j1: number }, estrecho: boolean, vetadas: ReadonlySet<number>): Punto[] | undefined {
  const C = RODEO_CELDA;
  const [si, sj, ti, tj] = [Math.floor(de.x / C), Math.floor(de.z / C), Math.floor(a.x / C), Math.floor(a.z / C)];
  const w = caja.i1 - caja.i0 + 1;
  const idx = (i: number, j: number) => (j - caja.j0) * w + (i - caja.i0);
  const g = new Map<number, number>();
  const de0 = new Map<number, number>();
  const monton: [number, number, number, number][] = []; // f, g, i, j
  const empuja = (e: [number, number, number, number]) => {
    monton.push(e);
    for (let k = monton.length - 1; k > 0; ) {
      const p = (k - 1) >> 1;
      if (monton[p]![0] <= monton[k]![0]) break;
      [monton[p], monton[k]] = [monton[k]!, monton[p]!];
      k = p;
    }
  };
  const saca = (): [number, number, number, number] => {
    const top = monton[0]!;
    const fin = monton.pop()!;
    if (monton.length) {
      monton[0] = fin;
      for (let k = 0; ; ) {
        const [l, r] = [2 * k + 1, 2 * k + 2];
        let m = k;
        if (l < monton.length && monton[l]![0] < monton[m]![0]) m = l;
        if (r < monton.length && monton[r]![0] < monton[m]![0]) m = r;
        if (m === k) break;
        [monton[m], monton[k]] = [monton[k]!, monton[m]!];
        k = m;
      }
    }
    return top;
  };
  /** What a cell costs to cross: 1 with room for its flanks; where it only just fits, 20 if `estrecho` (to get out of a tight spot), else never. */
  const coste = (i: number, j: number) =>
    i < caja.i0 || i > caja.i1 || j < caja.j0 || j > caja.j1
      ? Infinity
      : (i === si && j === sj) || (i === ti && j === tj)
        ? 1
        : vetadas.has(clave(i, j))
          ? Infinity
          : cabeHolgado(i, j, alto)
            ? 1
            : estrecho && cabeCelda(i, j, alto)
              ? 20
              : Infinity;
  const libre = (i: number, j: number) => coste(i, j) < Infinity;
  g.set(idx(si, sj), 0);
  empuja([Math.hypot(ti - si, tj - sj), 0, si, sj]);
  for (let vueltas = 0; monton.length && vueltas < 400000; vueltas++) {
    const [, gc, i, j] = saca();
    if (gc > (g.get(idx(i, j)) ?? Infinity)) continue;
    if (i === ti && j === tj) {
      const out: Punto[] = [];
      for (let k: number | undefined = idx(i, j); k !== undefined; k = de0.get(k)) out.push({ x: (caja.i0 + (k % w) + 0.5) * C, z: (caja.j0 + Math.floor(k / w) + 0.5) * C });
      return out.reverse();
    }
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++) {
        if ((!di && !dj) || !libre(i + di, j + dj) || (di && dj && (!libre(i + di, j) || !libre(i, j + dj)))) continue;
        const ng = gc + (di && dj ? Math.SQRT2 : 1) * coste(i + di, j + dj);
        const k = idx(i + di, j + dj);
        if (ng >= (g.get(k) ?? Infinity)) continue;
        g.set(k, ng);
        de0.set(k, idx(i, j));
        empuja([ng + Math.hypot(ti - i - di, tj - j - dj), ng, i + di, j + dj]);
      }
  }
  return undefined;
}

/** Whether it fits at a point with room for its flanks (far from every building, at once). */
function cabePunto(p: Punto, alto: number): boolean {
  const C = RODEO_CELDA;
  if (EDIFICIOS.every((e) => Math.hypot(p.x - e.sitio.en.x, p.z - e.sitio.en.z) > e.sitio.llano.r + 8 + 2 * holguraDe(alto) * C)) return true;
  return cabe(p.x, p.z, alto) && cabeHolgado(Math.floor(p.x / C), Math.floor(p.z / C), alto);
}

/**
 * A clear way from `de` to `a` round the tree-buildings for an animal `alto` metres tall (A* on the grid, then pulled straight
 * wherever it sees ahead), searched within 80 m of them and of `tambien`, then within 240 m; undefined if there is none.
 * `estrecho`: through spots where it only just fits too, if it must (to get out from where a charge left it).
 */
export function rutaLibre(de: Punto, a: Punto, alto: number, tambien: readonly Punto[] = [], estrecho = false): Punto[] | undefined {
  const C = RODEO_CELDA;
  const ve = (p: Punto, q: Punto) => {
    const L = Math.hypot(q.x - p.x, q.z - p.z);
    for (let t = 0.5; t < L; t += 0.5) if (!cabePunto({ x: p.x + ((q.x - p.x) * t) / L, z: p.z + ((q.z - p.z) * t) / L }, alto)) return false;
    return true;
  };
  if (ve(de, a)) return [de, a];
  const xs = [de.x, a.x, ...tambien.map((p) => p.x)];
  const zs = [de.z, a.z, ...tambien.map((p) => p.z)];
  const celda = (p: Punto) => clave(Math.floor(p.x / C), Math.floor(p.z / C));
  /** The first point of a way where it does not fit (between the grid's cells a thin post can be in the way), with its stretch. */
  const tropieza = (via: readonly Punto[]): { en: Punto; k: number } | undefined => {
    for (let k = 0; k < via.length - 1; k++) {
      const [p, q] = [via[k]!, via[k + 1]!];
      const L = Math.hypot(q.x - p.x, q.z - p.z);
      for (let t = 0.25; t < L; t += 0.25) {
        const en = { x: p.x + ((q.x - p.x) * t) / L, z: p.z + ((q.z - p.z) * t) / L };
        if (!cabe(en.x, en.z, alto)) return { en, k };
      }
    }
    return undefined;
  };
  for (const margen of [80, 240]) {
    const caja = { i0: Math.floor((Math.min(...xs) - margen) / C), j0: Math.floor((Math.min(...zs) - margen) / C), i1: Math.floor((Math.max(...xs) + margen) / C), j1: Math.floor((Math.max(...zs) + margen) / C) };
    // Where a way found trips, that cell is left out and it is sought again.
    const vetadas = new Set<number>();
    for (let intento = 0; intento < 40; intento++) {
      const celdas = caminoEnRejilla(de, a, alto, caja, estrecho, vetadas);
      if (!celdas) break;
      const bruto = [de, ...celdas.slice(1, -1), a];
      const via = [de];
      for (let k = 0; k < bruto.length - 1; ) {
        let m = k + 1;
        while (m + 1 < bruto.length && ve(bruto[k]!, bruto[m + 1]!)) m++;
        via.push(bruto[m]!);
        k = m;
      }
      const t = tropieza(via);
      if (!t) return via;
      const c = celda(t.en);
      // In its first or last cell it is the turn there that trips: leave out the next (or the one before) instead.
      const otra = c === celda(de) ? via[t.k + 1]! : c === celda(a) ? via[t.k]! : undefined;
      const veta = otra ? celda(otra) : c;
      if (veta === celda(de) || veta === celda(a) || vetadas.has(veta)) break;
      vetadas.add(veta);
    }
  }
  return undefined;
}

/**
 * One step, at most `paso` metres, of a big animal from `de` towards `a` (back onto its loop after a charge) along a clear way
 * round the tree-buildings, `ruta` the way it is on (worked out again when `a` has moved off its end).
 */
export function pasoHacia(de: Punto, a: Punto, alto: number, paso: number, ruta?: readonly Punto[]): { p: Punto; ruta?: Punto[] } {
  if (Math.hypot(a.x - de.x, a.z - de.z) <= paso) return { p: a };
  const fin = ruta?.[ruta.length - 1];
  const hallada = fin && Math.hypot(fin.x - a.x, fin.z - a.z) < 6 ? [...ruta!] : rutaLibre(de, a, alto, [], true)?.slice(1);
  // No way round (shut in between posts closer than the grid sees, or born there): straight on, through them.
  const via = hallada ?? [a];
  let p = de;
  let queda = paso;
  while (via.length && queda > 0) {
    const q = via[0]!;
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    if (d > queda) {
      p = { x: p.x + ((q.x - p.x) / d) * queda, z: p.z + ((q.z - p.z) / d) * queda };
      break;
    }
    p = q;
    queda -= d;
    via.shift();
  }
  if (!hallada) return { p };
  // A way kept from before can clip a corner: then the clear step nearest it.
  if (cabe(de.x, de.z, alto) && !pasa(de, p, alto)) p = rodeaEdificios(p, alto, de, paso);
  return via.length ? { p, ruta: via } : { p };
}

/**
 * A big animal's loop (`lazo`, its point at each fraction 0–1 of a round) kept off the tree-buildings where it does not fit
 * (2026-12-22, N2's walkways at ~10 m and the fauna at twice its size): each stretch that goes under a floor lower than it
 * (`alto`, metres) or among a tree's roots is walked round instead, the shortest way clear of them with room for its flanks,
 * in the same time (a little quicker there). Worked out once; the rest of the loop is left as it was. A stretch with no
 * way round is left as it was too (the test of the nomads' loops catches it).
 */
export function rodeoDeLazo(lazo: (u: number) => Punto, alto: number, n = 1440): (u: number) => Punto {
  const pts = Array.from({ length: n }, (_, k) => lazo(k / n));
  const ok = pts.map((p) => cabePunto(p, alto));
  const k0 = ok.indexOf(true);
  if (k0 < 0 || ok.every(Boolean)) return lazo;
  /** From sample a to sample b (counted on from k0, so past n at the turn): the way and its length so far at each point. */
  const tramos: { a: number; b: number; via: Punto[]; largo: number[] }[] = [];
  for (let s = 0; s < n; ) {
    if (ok[(k0 + s) % n]) {
      s++;
      continue;
    }
    let e = s;
    while (!ok[(k0 + e) % n]) e++;
    const [a, b] = [k0 + s - 1, k0 + e];
    const via = rutaLibre(pts[a % n]!, pts[b % n]!, alto, Array.from({ length: e - s }, (_, k) => pts[(k0 + s + k) % n]!));
    if (via) {
      const largo = [0];
      for (let k = 1; k < via.length; k++) largo.push(largo[k - 1]! + Math.hypot(via[k]!.x - via[k - 1]!.x, via[k]!.z - via[k - 1]!.z));
      tramos.push({ a, b, via, largo });
    }
    s = e;
  }
  return (u: number) => {
    const x = (((u % 1) + 1) % 1) * n;
    for (const t of tramos)
      for (const xx of [x, x + n]) {
        if (xx < t.a || xx > t.b) continue;
        const L = ((xx - t.a) / (t.b - t.a)) * t.largo[t.largo.length - 1]!;
        let k = 1;
        while (k < t.largo.length - 1 && t.largo[k]! < L) k++;
        const [p, q] = [t.via[k - 1]!, t.via[k]!];
        const f = (L - t.largo[k - 1]!) / (t.largo[k]! - t.largo[k - 1]! || 1);
        return { x: p.x + (q.x - p.x) * f, z: p.z + (q.z - p.z) * f };
      }
    return lazo(u);
  };
}

// ── El suelo ────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The plain's swell: gentle rises (±3 m), lower towards the waterhole. */
export function llano(x: number, z: number): number {
  const ondula = (fbm(x * 0.004 + 3, z * 0.004 - 1) - 0.5) * 6;
  const u = uCharca(x, z);
  // Flattened round the waterhole (its catchment), so its shore is level.
  const plano = Math.min(1, Math.max(0, (u - 1) / 1.2));
  return EDIFICIOS.reduce((h, e) => h * e.ondulacion(x, z), ondula * plano); // and level under the tree-buildings
}

/** The ground's height at a point (undefined: a wall: the baobab's trunk). */
export function suelo(x: number, z: number, _o?: Opciones): number | undefined {
  if (Math.hypot(x - BAOBAB.x, z - BAOBAB.z) < BAOBAB.radioTronco) return undefined;
  const u = uCharca(x, z);
  let y = u < 1 ? -CHARCA.hondoM * (1 - u * u) : llano(x, z);
  const r = roca(x, z);
  if (r !== undefined) y = Math.max(y, r);
  y += termitero(x, z);
  if (enMadriguera(x, z)) y += MADRIGUERA.alto * (1 - Math.hypot(x - MADRIGUERA.x, z - MADRIGUERA.z) / MADRIGUERA.r);
  return y;
}

/** The water's top over a point (the waterhole this season), or undefined. */
export function agua(x: number, z: number, o: Opciones): number | undefined {
  return uCharca(x, z) < o.charca ? nivelCharca(o.charca) : undefined;
}

export type Lugar = "hierba-corta" | "hierba-alta" | "acacias" | "kopje" | "charca" | "orilla" | "claro";

/** What there is at a point (with the season's waterhole: by default the dry season's). */
export function lugar(x: number, z: number, o: Opciones = { charca: 0.75 }): Lugar {
  const u = uCharca(x, z);
  if (u < o.charca) return "charca";
  if (u < o.charca + 0.3) return "orilla";
  if (EDIFICIOS.some((e) => e.enClaro(x, z))) return "claro";
  if (roca(x, z) !== undefined) return "kopje";
  if (densidadAcacias(x, z) > 0.4) return "acacias";
  if (enHierbaAlta(x, z)) return "hierba-alta";
  return "hierba-corta";
}

/** The tall grass: east and south-east (Berón's photo of the giraffe in it), in patches. */
export function enHierbaAlta(x: number, z: number): boolean {
  const zona = (x - 200) / 260 + (z + 120) / 420;
  return zona + (ruido(x * 0.012, z * 0.012) - 0.5) * 0.9 > 0.6;
}

/** How tall the grass is at a point, m (real: grass is not ×2): short on the plain, ~1 m in the tall grass. */
export function altoHierba(l: Lugar, verde: number): number {
  switch (l) {
    case "hierba-alta":
      return 0.9 + 0.3 * verde;
    case "acacias":
      return 0.6;
    case "hierba-corta":
      return 0.12 + 0.1 * verde;
    case "orilla":
      return 0.05;
    default:
      return 0;
  }
}
