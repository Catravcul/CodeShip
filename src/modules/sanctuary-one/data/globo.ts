import { LOBES, SEA, WATER_Y, lobeRadius } from "./site";
import { EGG, ML_ADULTO, RECIEN_NACIDO_M } from "../domain/pulpo";
import { ENVOLTURA_CHORRO } from "../domain/pulpo-miembro";

/**
 * The whales' globe (Berón 2026-11-22: «el 62 % era sobre el espacio total disponible… el espacio entre casquetes e
 * islas… no hace falta que el globo de agua sea redondo ni su base, si no más bien que siga la forma de la base total…
 * en mi mente es más pixelado y el ángulo de nacimiento de la boquilla es menos visible y cuando se va abriendo hacia
 * arriba sigue abriéndose y alineándose para formar el globo… una sola estructura incluso junto al área de agua entre
 * casquetes e islas… al ser una masa de agua natural tan grande quizás debería ser más oscura»).
 *
 * Ours, built from the map: the open sea between the caps and the islands (its shape on a grid of GLOBE_CELL m), and a
 * body of water that rises out of it in layers of GLOBE_LAYER m, each layer that sea's own shape grown or shrunk by the
 * same distance all round: at the water it covers 6/10 of the sea, narrows to its nozzle, and on it stands its body (an
 * octopus' head since T39, `cuerpoCabeza`). Pixelated: whole cells. It is one with the sea under it.
 */
/**
 * T27 (Berón 2026-12-08, D4) made it twice as wide, with three shapes to choose from (a balloon, an octopus, a
 * jellyfish). T39 (Berón 2026-12-09, D25: «el chiste de pedir el ancho era que el pulpo pudiera subir y bajar sin
 * problema al globo… el globo de agua se ve muy triangular, no parece real… me gustó la cabeza de pulpo: sin cuerpo,
 * solo la cabeza, úsala, y recuerda que lo más importante es que el pulpo adulto pueda entrar entero y también la
 * cabeza de la anaconda»): one shape, an octopus' head (its mantle over its head with two eyes, no arms), sized from the
 * grown octopus (`ML_ADULTO`, ~161 m of mantle) so that it sleeps in it whole, gets in and out of it whole up and down
 * its nozzle, and the anaconda's head reaches its middle. Its pixels: cells and layers of 16 m.
 */
export const GLOBE_CELL = 16;
export const GLOBE_LAYER = 16;
/** Its foot under the sea surface, m. */
export const GLOBE_FOOT_Y = -GLOBE_LAYER;
/** Its foot (6/10 of the sea at the water) narrowing to the nozzle by this height, m. */
export const NECK_Y = 48;
/** The grown octopus' mantle length, the measure of the head (m). */
const U = ML_ADULTO;
/**
 * The nozzle's radius (m): wider than the grown octopus by jet (its body a column 0,5 of its mantle wide,
 * `ENVOLTURA_CHORRO`) and than the anaconda's neck, so both go up and down it without squeezing (D25).
 */
export const NECK_R = 0.62 * U;
/**
 * The head (ficción, ours; proportions after a real octopus' head and mantle, in the grown octopus' mantle lengths):
 * the head, wide and low, with its two eyes bulging at its sides; on it the mantle, taller, leaning back a little.
 */
export const CABEZA = {
  cabeza: { rx: 1.85 * U, ry: 1.3 * U },
  ojo: { r: 0.55 * U, fuera: 1.6 * U, alto: 0.35 * U, delante: 0.55 * U },
  manto: { rx: 2.1 * U, ry: 2.3 * U, sobre: 1.95 * U, atras: 0.35 },
} as const;
/** How close the sea's shape comes to a cap, m (its water never touches the ice). */
const SHORE = 6;
/** How far out the sea between the caps reaches at most from its centre, m (beyond, the gaps lead out to the ocean). */
const SEA_REACH = 270;

export interface GlobeLayer {
  readonly y0: number;
  readonly y1: number;
  /** Its cells: "i,j" (centre at (i + ½) × GLOBE_CELL, (j + ½) × GLOBE_CELL). */
  readonly cells: ReadonlySet<string>;
}

export interface Globe {
  /** The sea between the caps: its cells and area (m²). */
  readonly sea: ReadonlySet<string>;
  readonly seaArea: number;
  readonly layers: readonly GlobeLayer[];
  readonly topY: number;
  /** The centre of its foot on the plan (the deepest cells of the sea): its axis. */
  readonly x: number;
  readonly z: number;
  /** Its widest, m. */
  readonly across: number;
  /** The octopus hatchling's length (domain/pulpo.ts RECIEN_NACIDO_M), m. */
  readonly embryo: number;
  /** The top of the nozzle (where the head begins) and its width, m. */
  readonly neckTop: number;
  readonly neckWide: number;
  /** Where the grown octopus sleeps: its mouth on the axis, its arms curled under it in the head, its mantle up in the globe's (D27), m. */
  readonly duermeY: number;
  /** Its middle, on the axis, where the anaconda rests her head when the octopus is not there (D27), m. */
  readonly centroY: number;
  /** Where the octopus egg hangs (its centre): beside the sleeping octopus' mantle, above its arms, m. */
  readonly huevo: { readonly x: number; readonly y: number; readonly z: number };
  /** Where its whales swim: over the sleeping octopus, m (layout.ts puts the globe's nests there). */
  readonly ballenasY: number;
}

const key = (i: number, j: number) => `${i},${j}`;
const centre = (i: number) => (i + 0.5) * GLOBE_CELL;

/** Where the sea between the caps ends along the ray from the sea's centre at angle a (the first cap's shore). */
function reachAt(a: number): number {
  const ux = Math.cos(a);
  const uz = Math.sin(a);
  for (let r = 0; r < SEA_REACH; r += 2) {
    const x = SEA.x + ux * r;
    const z = SEA.z + uz * r;
    if (LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z) + SHORE)) return r;
  }
  return SEA_REACH;
}

/** The head's water: whether a point (dx, dz from its axis, at height y) is in it, and its heights (m). */
export interface Cuerpo {
  readonly dentro: (dx: number, y: number, dz: number) => boolean;
  readonly top: number;
  /** The nozzle's column goes up to here (the head's bottom). */
  readonly cuello: number;
  /** The head's centre (the octopus' curled arms) and the mantle's, m. */
  readonly cabezaY: number;
  readonly mantoY: number;
  readonly across: number;
}

/** An octopus' head on the nozzle at `base` (no arms, D25): `CABEZA`, in metres. */
export function cuerpoCabeza(base = NECK_Y): Cuerpo {
  const { cabeza, ojo, manto } = CABEZA;
  const cuello = base + GLOBE_LAYER;
  const hy = cuello + cabeza.ry;
  const my = hy + manto.sobre;
  const c = Math.cos(manto.atras);
  const sn = Math.sin(manto.atras);
  const ojos = [-1, 1].map((s) => [s * ojo.fuera, hy + ojo.alto, ojo.delante] as const);
  const dentro = (dx: number, y: number, dz: number): boolean => {
    // The nozzle's column goes on up into the head, as wide (no step where the head begins).
    if (y >= base && y <= hy && Math.hypot(dx, dz) <= NECK_R) return true;
    if ((dx / cabeza.rx) ** 2 + ((y - hy) / cabeza.ry) ** 2 + (dz / cabeza.rx) ** 2 <= 1) return true;
    // The mantle, leaning back (its top towards −z) about its centre.
    const ly = (y - my) * c - dz * sn;
    const lz = (y - my) * sn + dz * c;
    if ((dx / manto.rx) ** 2 + (ly / manto.ry) ** 2 + (lz / manto.rx) ** 2 <= 1) return true;
    return ojos.some((e) => Math.hypot(dx - e[0], y - e[1], dz - e[2]) <= ojo.r);
  };
  const top = my + Math.hypot(manto.ry * c, manto.rx * sn);
  return { dentro, top, cuello, cabezaY: hy, mantoY: my, across: 2 * Math.max(cabeza.rx, ojo.fuera + ojo.r, manto.rx) };
}

/** The share of the sea held by the foot and nozzle at height y (6/10 at the water, eased down to the nozzle's cells). */
function footShare(y: number, seaCells: number): number {
  const neck = NECK_CELLS / seaCells;
  if (y <= 0) return 0.6;
  if (y >= NECK_Y) return neck;
  return neck + (0.6 - neck) * (0.5 + 0.5 * Math.cos((Math.PI * y) / NECK_Y));
}

/** The nozzle's cells: as many as a circle of `NECK_R`. */
const NECK_CELLS = Math.round((Math.PI * NECK_R * NECK_R) / (GLOBE_CELL * GLOBE_CELL));

export function buildGlobe(): Globe {
  // The sea between the caps: star-shaped from its centre, each direction out to the first cap (a little eased so a
  // gap between two caps does not cut a channel out to the ocean).
  const N = 360;
  const raw = Array.from({ length: N }, (_, k) => reachAt((k / N) * Math.PI * 2));
  const reach = raw.map((_, k) => Math.min(...Array.from({ length: 9 }, (_, d) => raw[(k + d - 4 + N) % N]!)));
  const span = Math.ceil((SEA_REACH + 200) / GLOBE_CELL);
  const sea = new Set<string>();
  for (let i = -span; i < span; i++)
    for (let j = -span; j < span; j++) {
      const dx = centre(i) - SEA.x;
      const dz = centre(j) - SEA.z;
      const a = Math.atan2(dz, dx);
      const k = Math.round(((a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2)) * N) % N;
      if (Math.hypot(dx, dz) < reach[k]!) sea.add(key(i, j));
    }
  // Signed distance to the sea's shore, cell by cell (+ inside, − outside), m.
  const shore: [number, number][] = [];
  for (const c of sea) {
    const [i, j] = c.split(",").map(Number) as [number, number];
    if (!sea.has(key(i + 1, j)) || !sea.has(key(i - 1, j)) || !sea.has(key(i, j + 1)) || !sea.has(key(i, j - 1))) shore.push([i, j]);
  }
  const dist = new Map<string, number>();
  for (let i = -span; i < span; i++)
    for (let j = -span; j < span; j++) {
      let d = Infinity;
      for (const [a, b] of shore) d = Math.min(d, Math.hypot(i - a, j - b));
      const inside = sea.has(key(i, j));
      dist.set(key(i, j), (inside ? d + 0.5 : -d + 0.5) * GLOBE_CELL);
    }
  const sorted = [...dist.entries()].sort((p, q) => q[1] - p[1]);
  const seaCells = sea.size;
  // The centre of its foot (the deepest cells of the sea): the body stands over it.
  const deep = sorted.slice(0, Math.max(1, Math.round(0.05 * seaCells)));
  const x = deep.reduce((s, [k]) => s + centre(Number(k.split(",")[0])), 0) / deep.length;
  const z = deep.reduce((s, [k]) => s + centre(Number(k.split(",")[1])), 0) / deep.length;
  /**
   * The cells of the foot and nozzle holding `share` of the sea's area: at the water the sea's shape shrunk evenly, more
   * and more round about the centre as it rises (t from 0 to 1), so the nozzle is a round knot.
   */
  const footCells = (share: number, t: number): Set<string> => {
    const score = (k: string, d: number) => {
      const [i, j] = k.split(",").map(Number) as [number, number];
      return (1 - t) * d - t * Math.hypot(centre(i) - x, centre(j) - z);
    };
    const ranked = t <= 0 ? sorted : [...dist.entries()].map(([k, d]) => [k, score(k, d)] as const).sort((p, q) => q[1] - p[1]);
    return new Set(ranked.slice(0, Math.max(1, Math.round(share * seaCells))).map(([k]) => k));
  };
  const body = cuerpoCabeza();
  const R = Math.ceil(body.across / 2 / GLOBE_CELL) + 2;
  const [ci, cj] = [Math.floor(x / GLOBE_CELL), Math.floor(z / GLOBE_CELL)];
  const layers: GlobeLayer[] = [];
  let top = 0;
  for (let y0 = GLOBE_FOOT_Y; y0 < body.top; y0 += GLOBE_LAYER) {
    const ym = y0 + GLOBE_LAYER / 2;
    const cells = ym < body.cuello ? footCells(footShare(ym, seaCells), Math.max(0, Math.min(1, ym / NECK_Y))) : new Set<string>();
    for (let i = ci - R; i <= ci + R; i++)
      for (let j = cj - R; j <= cj + R; j++) if (body.dentro(centre(i) - x, ym, centre(j) - z)) cells.add(key(i, j));
    if (!cells.size) continue;
    layers.push({ y0, y1: y0 + GLOBE_LAYER, cells });
    top = y0 + GLOBE_LAYER;
  }
  // The sleeping octopus: its curled arms (1,2–2,5 mantles under its mouth, domain/pulpo-miembro.ts ENVOLTURA) round
  // the head's centre, where it is widest; its mantle up in the globe's.
  const duermeY = body.cabezaY + 2.1 * U;
  // The egg: beside the sleeping octopus' mantle (0,47 of a mantle wide), clear of it and above its curled arms.
  const eggR = (RECIEN_NACIDO_M * EGG.width) / 2;
  const huevo = { x: x + 0.47 * U + eggR + 0.15 * U, y: duermeY - 0.3 * U, z };
  return {
    sea,
    seaArea: seaCells * GLOBE_CELL * GLOBE_CELL,
    layers,
    topY: top,
    x,
    z,
    across: body.across,
    embryo: RECIEN_NACIDO_M,
    neckTop: body.cuello,
    neckWide: 2 * Math.sqrt((NECK_CELLS * GLOBE_CELL * GLOBE_CELL) / Math.PI),
    duermeY,
    centroY: (body.cuello + top) / 2,
    huevo,
    ballenasY: (duermeY + ENVOLTURA_CHORRO.delante * U + top) / 2,
  };
}

export const GLOBE: Globe = buildGlobe();

/** The cell (i, j) of a point on the plan. */
export const globeCell = (x: number, z: number): [number, number] => [Math.floor(x / GLOBE_CELL), Math.floor(z / GLOBE_CELL)];

/** The globe's water surface over (x, z): the top of its highest layer there (undefined if none). */
export function globeTopAt(x: number, z: number): number | undefined {
  const [i, j] = globeCell(x, z);
  const k = key(i, j);
  let top: number | undefined;
  for (const l of GLOBE.layers) if (l.cells.has(k)) top = l.y1;
  return top;
}

/**
 * How deep in the globe's water a point is, for its light (Berón 2026-11-22: «la luz debe venir de la superficie y
 * oscurecerse con la profundidad… ¿cómo es posible que el fondo sea más claro que la superficie?»): in the sea, below
 * its surface; in the nozzle and the globe, to the nearest face of its skin (up to its top, or out through its side,
 * since the sky is all round it), m.
 */
export function globeDepth(x: number, y: number, z: number): number {
  if (y <= WATER_Y) return WATER_Y - y;
  const l = GLOBE.layers.find((q) => y >= q.y0 && y < q.y1);
  const top = globeTopAt(x, z);
  if (!l || top === undefined) return 0;
  const [i, j] = globeCell(x, z);
  // The nearest cell of this layer that is not water, ring by ring (at most the body's half-width out).
  const most = Math.ceil(GLOBE.across / 2 / GLOBE_CELL) + 1;
  let side = most * GLOBE_CELL;
  for (let r = 1; r <= most && side === most * GLOBE_CELL; r++)
    for (let a = -r; a <= r; a++)
      for (const [di, dj] of [[a, -r], [a, r], [-r, a], [r, a]] as const)
        if (!l.cells.has(key(i + di, j + dj))) side = Math.min(side, (r - 0.5) * GLOBE_CELL);
  return Math.max(0, Math.min(top - y, side));
}

/** The layer's cells as boxes on the plan (runs along x, merged across rows when equal), m. */
export function layerBoxes(l: GlobeLayer): { x0: number; x1: number; z0: number; z1: number }[] {
  const rows = new Map<number, number[]>();
  for (const c of l.cells) {
    const [i, j] = c.split(",").map(Number) as [number, number];
    rows.set(j, [...(rows.get(j) ?? []), i]);
  }
  const runs = new Map<string, { i0: number; i1: number; j0: number; j1: number }>();
  for (const j of [...rows.keys()].sort((a, b) => a - b)) {
    const is = rows.get(j)!.sort((a, b) => a - b);
    let s = is[0]!;
    for (let k = 1; k <= is.length; k++) {
      if (k < is.length && is[k] === is[k - 1]! + 1) continue;
      const e = is[k - 1]!;
      const prev = runs.get(`${s},${e},${j - 1}`);
      if (prev) {
        runs.delete(`${s},${e},${j - 1}`);
        prev.j1 = j;
        runs.set(`${s},${e},${j}`, prev);
      } else runs.set(`${s},${e},${j}`, { i0: s, i1: e, j0: j, j1: j });
      if (k < is.length) s = is[k]!;
    }
  }
  return [...runs.values()].map((r) => ({ x0: r.i0 * GLOBE_CELL, x1: (r.i1 + 1) * GLOBE_CELL, z0: r.j0 * GLOBE_CELL, z1: (r.j1 + 1) * GLOBE_CELL }));
}

/**
 * The globe's skin: a quad (two triangles, as x, y, z positions) on every face between a cell of water and air, the
 * foot's underside left open to the sea. What the scene draws, and what the performance budget counts (rendimiento.test.ts).
 */
export function globeSkin(): number[] {
  const C = GLOBE_CELL;
  const L0 = GLOBE.layers;
  const pos: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  L0.forEach((l, n) => {
    const below = L0[n - 1]?.cells;
    const above = L0[n + 1]?.cells;
    for (const k of l.cells) {
      const [i, j] = k.split(",").map(Number) as [number, number];
      const x0 = i * C, x1 = x0 + C, z0 = j * C, z1 = z0 + C, y0 = l.y0, y1 = l.y1;
      if (!l.cells.has(`${i + 1},${j}`)) quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
      if (!l.cells.has(`${i - 1},${j}`)) quad([x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]);
      if (!l.cells.has(`${i},${j + 1}`)) quad([x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]);
      if (!l.cells.has(`${i},${j - 1}`)) quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]);
      if (!above?.has(k)) quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
      if (!below?.has(k) && n > 0) quad([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]);
    }
  });
  return pos;
}
