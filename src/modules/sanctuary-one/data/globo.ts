import { LOBES, SEA, WATER_Y, lobeRadius } from "./site";
import { EGG, PULPO_SIZE } from "../domain/pulpo";

/**
 * The whales' globe (Berón 2026-11-22: «el 62 % era sobre el espacio total disponible… el espacio entre casquetes e
 * islas… no hace falta que el globo de agua sea redondo ni su base, si no más bien que siga la forma de la base total…
 * en mi mente es más pixelado y el ángulo de nacimiento de la boquilla es menos visible y cuando se va abriendo hacia
 * arriba sigue abriéndose y alineándose para formar el globo… una sola estructura incluso junto al área de agua entre
 * casquetes e islas… al ser una masa de agua natural tan grande quizás debería ser más oscura»).
 *
 * Ours, built from the map: the open sea between the caps and the islands (its shape on a grid of GLOBE_CELL m), and a
 * body of water that rises out of it in layers of GLOBE_LAYER m, each layer that sea's own shape grown or shrunk by the
 * same distance all round: at the water it covers 6/10 of the sea, narrows to its nozzle, and on it stands its body (T27:
 * a balloon, an octopus or a jellyfish, `cuerpoGlobo`). Pixelated: whole cells. It is one with the sea under it.
 */
/**
 * T27 (Berón 2026-12-08, D4: «el globo de agua del santuario 1 se agranda (¿al doble?)… que tenga forma de globo y no
 * de esfera, o de animal marino (pulpo o medusa): enséñame variantes antes de cerrar»). Twice as wide as the sphere of
 * 2026-11-22 (280 → 560 m across), its pixels twice as big too (cells and layers of 16 m), so it costs the phone what it
 * did: the same faces and water boxes. `GLOBO_FORMA` picks its shape: a balloon (the default), an octopus or a jellyfish.
 */
export const GLOBE_ESCALA = 2;
export type FormaGlobo = "globo" | "pulpo" | "medusa";
export const FORMAS_GLOBO: readonly FormaGlobo[] = ["globo", "pulpo", "medusa"];
export const GLOBO_FORMA: FormaGlobo = "globo";
export const GLOBE_CELL = 8 * GLOBE_ESCALA;
export const GLOBE_LAYER = 8 * GLOBE_ESCALA;
/** Its foot under the sea surface, m. */
export const GLOBE_FOOT_Y = -GLOBE_LAYER;
/** Its foot (6/10 of the sea at the water) narrowing to the nozzle by this height, m. */
export const NECK_Y = 48;
/**
 * The nozzle, the balloon's knot: about 32 m across (four cells), m. Through it go the dolphins and the seals, the octopus
 * (only its beak is hard: it squeezes through any hole wider than that) and the anaconda's head, never its body once grown
 * (domain/anaconda.ts).
 */
export const NECK_CELLS = 4;
/** The body's radius (half its width), m: the sphere of 2026-11-22 (140 m) times the scale. */
export const BODY_R = 140 * GLOBE_ESCALA;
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
  readonly forma: FormaGlobo;
  /** The sea between the caps: its cells and area (m²). */
  readonly sea: ReadonlySet<string>;
  readonly seaArea: number;
  readonly layers: readonly GlobeLayer[];
  readonly topY: number;
  /** Its belly: the middle of the room where the egg hangs (the balloon's widest, the octopus' mantle, the jellyfish's bell), and the centre of its foot on the plan. */
  readonly bellyY: number;
  readonly x: number;
  readonly z: number;
  /** The room's width at the belly (the egg is half of it), m. */
  readonly across: number;
  /** The octopus hatchling's length (0,4 of `across`, so the egg is half of it: domain/pulpo.ts PULPO_SIZE), m. */
  readonly embryo: number;
  /** The top of the nozzle (where the body begins) and its width (of a circle as big as its cells), m. */
  readonly neckTop: number;
  readonly neckWide: number;
  /** Where its whales swim: halfway between the egg's top and its own, m (layout.ts puts the globe's nests there). */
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

/** The distance from a point to a segment, in 3D. */
function segDist(p: readonly number[], a: readonly number[], b: readonly number[]): number {
  const ab = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!];
  const ap = [p[0]! - a[0]!, p[1]! - a[1]!, p[2]! - a[2]!];
  const l2 = ab[0]! ** 2 + ab[1]! ** 2 + ab[2]! ** 2 || 1;
  const t = Math.max(0, Math.min(1, (ap[0]! * ab[0]! + ap[1]! * ab[1]! + ap[2]! * ab[2]!) / l2));
  return Math.hypot(ap[0]! - ab[0]! * t, ap[1]! - ab[1]! * t, ap[2]! - ab[2]! * t);
}

/**
 * A body of water shaped like a creature: whether a point (dx, dz from its axis, at height y) is in it, how high it
 * goes, and its room (belly height and width) for the egg. Each tube is a run of points with their thickness.
 */
export interface Cuerpo {
  readonly dentro: (dx: number, y: number, dz: number) => boolean;
  readonly top: number;
  /** The nozzle's column goes up to here (the body's mouth or knot). */
  readonly cuello: number;
  readonly bellyY: number;
  readonly across: number;
}

/** The three shapes (ours, D4), all as wide as `BODY_R` × 2 and standing on the nozzle at `NECK_Y`. */
export function cuerpoGlobo(forma: FormaGlobo, R = BODY_R, base = NECK_Y): Cuerpo {
  const ell = (dx: number, dy: number, dz: number, rx: number, ry: number) => (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rx) ** 2 <= 1;
  switch (forma) {
    case "globo": {
      // A party balloon: from the knot it opens slowly, like the neck of a balloon, to its widest at 58 % of its height,
      // then closes in a round top; a little taller than wide (2,15 radii).
      const H = 2.15 * R;
      const sw = 0.58;
      const knot = GLOBE_CELL;
      const rAt = (y: number) => {
        const s = (y - base) / H;
        if (s < 0 || s > 1) return 0;
        if (s < sw) return knot + (R - knot) * Math.sin((Math.PI / 2) * (s / sw)) ** 1.6;
        return R * Math.sqrt(Math.max(0, 1 - ((s - sw) / (1 - sw)) ** 2));
      };
      return { dentro: (dx, y, dz) => Math.hypot(dx, dz) <= rAt(y), top: base + H, cuello: base + GLOBE_LAYER, bellyY: base + sw * H, across: 2 * R * 0.98 };
    }
    case "medusa": {
      // A jellyfish: the bell (a dome 0,8 radii high, its rim a little flared) high up; under it four frilled oral arms
      // round the nozzle's column (the manubrium), and sixteen thin tentacles hanging from the rim.
      const rim = base + R;
      const hb = 0.8 * R;
      const tubes: { pts: number[][]; th: number }[] = [];
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + (k * Math.PI) / 2;
        const pts: number[][] = [];
        for (let n = 0; n <= 10; n++) {
          const y = rim - ((rim - base) * n) / 10;
          const rho = 0.14 * R + 0.12 * R * (n / 10) + 0.03 * R * Math.sin(n * 1.3 + k);
          pts.push([Math.cos(a + 0.12 * Math.sin(n * 0.8 + k)) * rho, y, Math.sin(a + 0.12 * Math.sin(n * 0.8 + k)) * rho]);
        }
        tubes.push({ pts, th: 0.09 * R });
      }
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8 + Math.PI / 16;
        const pts: number[][] = [];
        const len = (0.7 + 0.25 * ((k * 7) % 3)) * R;
        for (let n = 0; n <= 8; n++) {
          const y = rim + 0.02 * R - (len * n) / 8;
          const rho = 0.9 * R + 0.06 * R * Math.sin(n * 0.9 + k);
          pts.push([Math.cos(a) * rho, y, Math.sin(a) * rho]);
        }
        tubes.push({ pts, th: GLOBE_CELL * 0.75 });
      }
      const bell = (dx: number, y: number, dz: number) => {
        const h = (y - rim) / hb;
        if (h < 0 || h > 1) return false;
        const flare = 1 + 0.06 * (1 - h) ** 4;
        return Math.hypot(dx, dz) <= R * flare * Math.sqrt(1 - h * h);
      };
      return {
        dentro: (dx, y, dz) => bell(dx, y, dz) || tubes.some((t) => inTube(t, dx, y, dz)),
        top: rim + hb,
        cuello: rim + GLOBE_LAYER,
        bellyY: rim + 0.42 * hb,
        across: 1.6 * hb,
      };
    }
    case "pulpo": {
      // An octopus: the mantle (a tall ellipsoid) over the head with its two eyes, and eight arms from the mouth, out
      // and down and their tips curling up (never hanging), the nozzle's column up to the mouth.
      const mouth = base + 0.65 * R;
      const head = { y: mouth + 0.28 * R, rx: 0.5 * R, ry: 0.3 * R };
      const mantle = { y: head.y + 0.24 * R + 0.62 * R * 0.75, rx: 0.55 * R, ry: 0.62 * R };
      const eyes = [-1, 1].map((s) => [Math.sin(s * 0.9) * head.rx * 0.95, head.y + 0.12 * R, Math.cos(s * 0.9) * head.rx * 0.95]);
      const tubes: { pts: number[][]; th: number; thin: number }[] = [];
      for (let k = 0; k < 8; k++) {
        const a = ((k + 0.5) * Math.PI) / 4;
        const pts: number[][] = [];
        for (let n = 0; n <= 12; n++) {
          const u = n / 12;
          const rho = 0.3 * R + 0.68 * R * u;
          const y = mouth - 0.6 * R * Math.sin((Math.PI / 2) * Math.min(1, u / 0.75)) + 0.28 * R * Math.max(0, (u - 0.75) / 0.25) ** 2;
          const sway = 0.15 * Math.sin(u * 3 + k);
          pts.push([Math.cos(a + sway) * rho, y, Math.sin(a + sway) * rho]);
        }
        tubes.push({ pts, th: 0.15 * R, thin: 0.75 });
      }
      return {
        dentro: (dx, y, dz) =>
          ell(dx, y - mantle.y, dz, mantle.rx, mantle.ry) ||
          ell(dx, y - head.y, dz, head.rx, head.ry) ||
          eyes.some((e) => Math.hypot(dx - e[0]!, y - e[1]!, dz - e[2]!) <= 0.13 * R) ||
          tubes.some((t) => inTube(t, dx, y, dz)),
        top: mantle.y + mantle.ry,
        cuello: mouth + GLOBE_LAYER,
        bellyY: mantle.y,
        across: 2 * mantle.rx * 1.1,
      };
    }
  }
}

/** In a tube (its points, thickness `th` at the start, `thin` less by the end; never thinner than a cell). */
function inTube(t: { pts: number[][]; th: number; thin?: number }, dx: number, y: number, dz: number): boolean {
  const p = [dx, y, dz];
  const n = t.pts.length - 1;
  for (let k = 0; k < n; k++) {
    const th = Math.max(GLOBE_CELL * 0.75, t.th * (1 - (t.thin ?? 0) * (k / n)));
    if (segDist(p, t.pts[k]!, t.pts[k + 1]!) <= th) return true;
  }
  return false;
}

/** The share of the sea held by the foot and nozzle at height y (6/10 at the water, eased down to the nozzle's cells). */
function footShare(y: number, seaCells: number): number {
  const neck = NECK_CELLS / seaCells;
  if (y <= 0) return 0.6;
  if (y >= NECK_Y) return neck;
  return neck + (0.6 - neck) * (0.5 + 0.5 * Math.cos((Math.PI * y) / NECK_Y));
}

export function buildGlobe(forma: FormaGlobo = GLOBO_FORMA): Globe {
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
  const body = cuerpoGlobo(forma);
  const R = Math.ceil(BODY_R / GLOBE_CELL) + 2;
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
  const across = body.across;
  return {
    forma,
    sea,
    seaArea: seaCells * GLOBE_CELL * GLOBE_CELL,
    layers,
    topY: top,
    bellyY: body.bellyY,
    x,
    z,
    across,
    embryo: across * PULPO_SIZE.hatchling,
    neckTop: body.cuello,
    neckWide: 2 * Math.sqrt((NECK_CELLS * GLOBE_CELL * GLOBE_CELL) / Math.PI),
    ballenasY: (body.bellyY + (across * PULPO_SIZE.hatchling * EGG.length) / 2 + top) / 2,
  };
}

export const GLOBE: Globe = buildGlobe(GLOBO_FORMA);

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
  const most = Math.ceil(BODY_R / GLOBE_CELL) + 1;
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
