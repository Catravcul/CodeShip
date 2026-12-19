import { LOBES, SEA, WATER_Y, lobeRadius } from "./site";
import { RECIEN_NACIDO_M } from "../domain/pulpo";
import { SACO } from "../domain/cerdo";

/**
 * THE FLOATING WATER SPHERE (K9, Berón 2026-12-16 04:17: «el globo de agua se retira y en su lugar se deja una esfera de
 * agua flotante con el tamaño suficiente para que quepa el cerdo hasta nacer, imagino que con eso se puede decrecer
 * mucho su tamaño y tenemos más área para que el ártico quede a detalle»). Until K9 it was the whales' globe: a body of
 * water rising out of the middle sea (its foot 6/10 of that sea at the water, Berón 2026-11-22), narrowing to a nozzle
 * and opening in a sphere of 560 m (T40, D29) made for the grown octopus (gone to sanctuary 2, T63) and the anaconda's
 * head (no more, K2). Now only the sphere is left, as small as the pig needs until it is born, floating in the air over
 * the polynya (Berón 2026-12-16 08:18: «flota»; K9 had it resting on the sea): its bottom `ESFERA_ALTO` over the water,
 * so the newborn swims down out of it onto the anaconda, reared up under it, and down her back to the sea. Ficción: water standing
 * in a sphere in the air (Cold Sanctuary's magic). Pixelated, as since 2026-11-22: whole cells and layers of 16 m.
 */
export const GLOBE_CELL = 16;
export const GLOBE_LAYER = 16;
/**
 * How high its bottom floats over the sea, m: over every tree-building (Berón 2026-12-16 13:31: «sube el globo de agua,
 * que se vea por encima de cualquier edificio-arbol»; the highest, the carpet station on top of «servicios», ~133 m), by
 * more than a layer: ten layers, 160 m (it was three, 48 m). The anaconda rears up under it for the newborn to come
 * down her back (`bajadaPorElLomo`, domain/anaconda.ts).
 */
export const ESFERA_ALTO = 10 * GLOBE_LAYER;
/** Its bottom: `ESFERA_ALTO` over the sea surface (whole layers), m. */
export const GLOBE_FOOT_Y = ESFERA_ALTO;
/**
 * The water left round the sac (ours): so the sac floats in water seen through the sphere's skin and the cinematic's
 * camera (D104, `radioVista`) has room to frame it from inside, m.
 */
export const MARGEN_AGUA = 24;
/**
 * The sphere's radius, m (K9, ours; the sizes real × `ESCALA_EMBLEMA`, domain/cerdo.ts): the biggest of the pig before
 * birth is its amniotic sac, 1,5 × 1 of the newborn (`SACO`: 326 × 217 m, the newborn 0,28 m × 776 = 217 m; the thread
 * of days 12–16 and the curled fetus are inside it, s1-cerdo.ts). Half the sac's length (163 m) + one cell (the
 * pixelated skin can be a cell inside the true sphere) + `MARGEN_AGUA`: 203 m, 406 m across (the globe's sphere was 560
 * m, `antes`; and its foot covered 6/10 of the middle sea, now free for the Arctic's pack ice and polynya, K9).
 */
export const ESFERA = { r: SACO.largo / 2 + GLOBE_CELL + MARGEN_AGUA, antes: 280 } as const;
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
  /** The sea between the caps (the polynya and its pack ice, K9): its cells and area (m²). */
  readonly sea: ReadonlySet<string>;
  readonly seaArea: number;
  readonly layers: readonly GlobeLayer[];
  readonly topY: number;
  /** The centre of the middle sea on the plan (its deepest cells): the sphere's axis. */
  readonly x: number;
  readonly z: number;
  /** Its widest, m. */
  readonly across: number;
  /** The octopus hatchling's length (domain/pulpo.ts), for its code kept unhooked since T63 (layout.ts embryoBox), m. */
  readonly embryo: number;
  /** The sphere's bottom (its way out, down to the sea under it) and how wide its lowest layer is, m. */
  readonly neckTop: number;
  readonly neckWide: number;
  /** The sphere's centre (kept for the octopus' code, unhooked since T63), m. */
  readonly duermeY: number;
  /** The sphere's centre, on the axis, m. */
  readonly centroY: number;
  /** The sphere's radius, m. */
  readonly radio: number;
  /** Where the sac hangs (its centre): in the sphere's middle, on the axis, m. */
  readonly huevo: { readonly x: number; readonly y: number; readonly z: number };
  /** Over the sac, half way to the top, m (kept for old callers). */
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

/** The sphere's water: whether a point (dx, dz from its axis, at height y) is in it, and its heights (m). */
export interface Cuerpo {
  readonly dentro: (dx: number, y: number, dz: number) => boolean;
  readonly top: number;
  /** Its bottom. */
  readonly fondo: number;
  /** Its centre and radius, m. */
  readonly centro: number;
  readonly r: number;
  readonly across: number;
}

/** The sphere with its bottom at `fondo` (floating `ESFERA_ALTO` over the sea). */
export function cuerpoEsfera(fondo = GLOBE_FOOT_Y, r: number = ESFERA.r): Cuerpo {
  const centro = fondo + r;
  const dentro = (dx: number, y: number, dz: number): boolean => Math.hypot(dx, y - centro, dz) <= r;
  return { dentro, top: centro + r, fondo, centro, r, across: 2 * r };
}

/** The middle sea between the caps: star-shaped from its centre, each direction out to the first cap. */
export function marCentral(): { readonly cells: Set<string>; readonly x: number; readonly z: number } {
  // A little eased so a gap between two caps does not cut a channel out to the ocean.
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
  // Its deepest cells (the farthest from its shore): their centre is the sphere's axis.
  const shore: [number, number][] = [];
  for (const c of sea) {
    const [i, j] = c.split(",").map(Number) as [number, number];
    if (!sea.has(key(i + 1, j)) || !sea.has(key(i - 1, j)) || !sea.has(key(i, j + 1)) || !sea.has(key(i, j - 1))) shore.push([i, j]);
  }
  const dist: [string, number][] = [];
  for (const c of sea) {
    const [i, j] = c.split(",").map(Number) as [number, number];
    let d = Infinity;
    for (const [a, b] of shore) d = Math.min(d, Math.hypot(i - a, j - b));
    dist.push([c, d]);
  }
  dist.sort((p, q) => q[1] - p[1]);
  const deep = dist.slice(0, Math.max(1, Math.round(0.05 * sea.size)));
  const x = deep.reduce((s, [k]) => s + centre(Number(k.split(",")[0])), 0) / deep.length;
  const z = deep.reduce((s, [k]) => s + centre(Number(k.split(",")[1])), 0) / deep.length;
  return { cells: sea, x, z };
}

export function buildGlobe(): Globe {
  const { cells: sea, x, z } = marCentral();
  const body = cuerpoEsfera();
  const R = Math.ceil(body.across / 2 / GLOBE_CELL) + 2;
  const [ci, cj] = [Math.floor(x / GLOBE_CELL), Math.floor(z / GLOBE_CELL)];
  const layers: GlobeLayer[] = [];
  let top = 0;
  for (let y0 = GLOBE_FOOT_Y; y0 < body.top; y0 += GLOBE_LAYER) {
    const ym = y0 + GLOBE_LAYER / 2;
    const cells = new Set<string>();
    for (let i = ci - R; i <= ci + R; i++)
      for (let j = cj - R; j <= cj + R; j++) if (body.dentro(centre(i) - x, ym, centre(j) - z)) cells.add(key(i, j));
    if (!cells.size) continue;
    layers.push({ y0, y1: y0 + GLOBE_LAYER, cells });
    top = y0 + GLOBE_LAYER;
  }
  // Its bottom: its lowest layer, as wide as its cells.
  const boca = layers[0]!.cells.size;
  const huevo = { x, y: body.centro, z };
  return {
    sea,
    seaArea: sea.size * GLOBE_CELL * GLOBE_CELL,
    layers,
    topY: top,
    x,
    z,
    across: body.across,
    embryo: RECIEN_NACIDO_M,
    neckTop: body.fondo,
    neckWide: 2 * Math.sqrt((boca * GLOBE_CELL * GLOBE_CELL) / Math.PI),
    duermeY: body.centro,
    centroY: body.centro,
    radio: body.r,
    huevo,
    ballenasY: (body.centro + top) / 2,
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
