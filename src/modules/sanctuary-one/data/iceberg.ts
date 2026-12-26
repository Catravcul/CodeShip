import { C, type Part } from "./models/kit";
import { LOBES, TOWERS, WATER_Y } from "./site";

/**
 * The tabular icebergs of sanctuary 1 (D9, Berón 2026-12-08: «el iceberg del santuario 1 no está habitado. Averigua si
 * es por la altura o por el modelo, hazlo como un iceberg real y habítalo»; docs/design/santuario1.md §Icebergs).
 *
 * Why nobody lived on it: Cold Sanctuary's model was one box with a wall of 24–30 m all round, no way up and no floor on
 * its top (only a solid), and its four visitors were put still in the water beside it. Not too high: a real tabular
 * berg stands 30–50 m out of the water. What was missing is what lets the real ones be used: a low ice foot at the
 * water and a ramp of snow in an ice creek up to the top (Fretwell et al. 2014), and the animals on it.
 *
 * The model, in its own frame (x along, z across, y = 0 at the waterline): vertical walls with a jagged plan of calved
 * blocks, horizontal bands, a white cap of snow and firn, blue ice at the waterline, deep blue under the water, a few
 * crevasses on top; the ice foot at the −x end and the ramp from it up a gully to the top. Deterministic.
 */
export interface BergSpec {
  readonly id: string;
  readonly name: string;
  /** Along (x) and across (z), m. */
  readonly length: number;
  readonly width: number;
  /** Height out of the water, m. */
  readonly freeboard: number;
  /** How deep it goes here: to the sanctuary's sea bottom (40 m; a real one goes 200–400 m down). */
  readonly keel: number;
  /** The ice foot's length at the −x end, m. */
  readonly foot: number;
  /** The gully's width and its centre across (z), m. */
  readonly gully: number;
  readonly gullyZ: number;
  readonly seed: number;
  /** She can walk on it (its decks are walk floors): the grounded one, which does not move. */
  readonly walkable: boolean;
}

/**
 * The real facts the model follows. K9 (Berón 2026-12-16: the Arctic in detail, «no tabulares antárticos»): until then
 * an Antarctic tabular berg (200–400 m thick, 30–50 m out of the water); now an ice island of the Petermann Glacier
 * in Nares Strait: «a large piece of floating ice protruding about 5 m above sea level… a thickness of 30–50 m… usually
 * characterized by a regularly undulating surface which gives it a ribbed appearance» (WMO Sea-Ice Nomenclature), the
 * tongue's front being ~50 m thick (Münchow et al. 2014). Its plan, a small piece of one (the ice islands of 2010 and
 * 2012 were 253 and 130 km²; they break up into fragments of hundreds of metres as they drift south: Crawford et al.
 * 2018, J. Glaciol. 64:669).
 */
export const BERG_FACTS = {
  freeboard: [4, 8] as const,
  thickness: [30, 50] as const,
  /** Flat and low: far more than 5 : 1 long to high. */
  lengthToHeight: 5,
  colors: {
    /** White: the compressed snow on top keeps its air bubbles and reflects every colour. */
    nieve: 0xf5f9fc,
    pared: 0xe0eff8,
    banda: 0xa4cde6,
    /** Blue: washed bubble-free ice at the waterline and under water absorbs red and yellow. */
    ola: 0x6db6da,
    hondo: 0x3b7ea6,
    /** The snow of the drift ramp, a touch greyer than the firn, and the ice foot, wet. */
    rampa: 0xeef4f8,
    pie: 0xa9d3e6,
    grieta: 0x2a5d84,
  },
  /** The ribs: troughs across it this far apart, m (ours, from the photos of Petermann's ice islands). */
  costillas: 14,
  source:
    "WMO Sea-Ice Nomenclature (WMO-No. 259), «ice island»: ~5 m fuera del agua, 30–50 m de grosor, superficie ondulada en costillas; " +
    "Münchow et al. 2014, J. Glaciol. 60:489 (la lengua de Petermann y sus islas de hielo de 2010 y 2012); Crawford et al. 2018, J. Glaciol. 64:669 (se rompen en trozos al bajar por el estrecho de Nares); " +
    "NOAA Ocean Service, «Why are some icebergs blue?»: blanco por la nieve con burbujas, azul el hielo sin ellas; " +
    "Fretwell et al. 2014, PLoS ONE 9(1) e85285: los pingüinos emperador suben a las barreras de hielo por rampas poco empinadas, arroyos de hielo y ventisqueros",
} as const;

/**
 * The grounded one (Cold Sanctuary's Iceberg_varado), walkable: a piece of a Petermann ice island, 220 × 150 m and 5,5 m
 * out of the water (~45 m thick: it touches the 40 m bottom, hence grounded; K9, until then 32 m out).
 */
export const VARADO: BergSpec = { id: "iceberg-varado", name: "Iceberg varado", length: 220, width: 150, freeboard: 5.5, keel: 40, foot: 22, gully: 20, gullyZ: -18, seed: 11, walkable: true };
/** The drifting one (Iceberg_deriva), smaller: 180 × 120 m and 5 m out (K9; until then 30). */
export const DERIVA: BergSpec = { id: "iceberg-deriva", name: "Iceberg a la deriva", length: 180, width: 120, freeboard: 5, keel: 40, foot: 18, gully: 18, gullyZ: 14, seed: 23, walkable: false };
export const BERGS: readonly BergSpec[] = [VARADO, DERIVA];

/** The ice foot's top over the waterline (she and the seals come out of the water onto it). */
const FOOT_Y = 0.25;
/** The ramp's step (under her 0,6 m step) and run: about 17°. */
const RISE_MAX = 0.5;
const RUN = 1.6;

export interface Deck {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
  readonly y: number;
}

export interface Berg {
  readonly parts: Part[];
  /** Where one stands, in the model's frame: [0] the ice foot, then the ramp's steps, then the top's blocks. */
  readonly decks: Deck[];
  /** The ice walls (solid from the keel to the top), in the model's frame. */
  readonly blocks: { x0: number; x1: number; z0: number; z1: number }[];
  readonly rise: number;
  readonly run: number;
  /** The ramp's centre across. */
  readonly rampZ: number;
  /** Where the ramp starts (x) and ends, and how many steps. */
  readonly rampX0: number;
  readonly rampX1: number;
  readonly steps: number;
  /** Rectangles on top fully inside its decks (for the colonies), north and south of the gully, and the east block. */
  readonly north: Deck;
  readonly south: Deck;
  readonly east: Deck;
  /** The ice foot. */
  readonly foot: Deck;
}

function rng(seed: number): (a: number, b: number) => number {
  let s = seed >>> 0;
  return (a, b) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return a + ((s >>> 8) / 0x1000000) * (b - a);
  };
}

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: number): Part => C((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c);

/** The berg's model: parts, decks and walls. */
export function tabularBerg(s: BergSpec): Berg {
  const R = rng(s.seed);
  const K = BERG_FACTS.colors;
  const F = s.freeboard;
  const parts: Part[] = [];
  const blocks: Berg["blocks"] = [];
  const xb0 = -s.length / 2 + s.foot;
  const xb1 = s.length / 2;
  const steps = Math.ceil((F - FOOT_Y) / RISE_MAX);
  const rise = (F - FOOT_Y) / steps;
  const xg1 = xb0 + steps * RUN;
  const gz0 = s.gullyZ - s.gully / 2;
  const gz1 = s.gullyZ + s.gully / 2;
  /** One calved block: under water, the waterline, the wall with two bands, the cap of firn. */
  // Each block's layers dip a little and its cap of firn is thicker or thinner, as in the photos of real ones.
  const block = (x0: number, x1: number, z0: number, z1: number) => {
    blocks.push({ x0, x1, z0, z1 });
    // K9: scaled to its height (an ice island's 5 m: ~1 m of firn, the wave's blue band, one band of layers).
    const cap = F * R(0.15, 0.22);
    const ola = Math.min(2, F * 0.3);
    parts.push(box(x0, x1, -s.keel, -0.3, z0, z1, K.hondo));
    parts.push(box(x0, x1, -0.3, ola, z0, z1, K.ola));
    parts.push(box(x0, x1, ola, F - cap, z0, z1, K.pared));
    const y = ola + (F - cap - ola) * R(0.35, 0.55);
    parts.push(box(x0 - 0.15, x1 + 0.15, y, y + F * R(0.05, 0.1), z0 - 0.15, z1 + 0.15, K.banda));
    parts.push(box(x0, x1, F - cap, F, z0, z1, K.nieve));
  };
  const decks: Deck[] = [];
  // The ice foot: low, wet, at the −x end round the ramp's foot.
  const fz0 = Math.max(-s.width / 2 + 8, s.gullyZ - 30);
  const fz1 = Math.min(s.width / 2 - 8, s.gullyZ + 30);
  const foot: Deck = { x0: -s.length / 2, x1: xb0, z0: fz0, z1: fz1, y: FOOT_Y };
  decks.push(foot);
  parts.push(box(foot.x0, foot.x1, -s.keel, -0.3, fz0, fz1, K.hondo));
  parts.push(box(foot.x0, foot.x1, -0.3, FOOT_Y, fz0, fz1, K.pie));
  // Broken edge of the foot: two lower slabs awash beside it (not stood on).
  parts.push(box(foot.x0 + 3, foot.x1 - 4, -0.3, 0.1, fz1, fz1 + R(4, 8), K.ola));
  parts.push(box(foot.x0 + 6, foot.x1, -0.3, 0.1, fz0 - R(3, 7), fz0, K.ola));
  // The ramp: a drift of snow up the gully, step by step.
  for (let i = 0; i < steps; i++) {
    const x0 = xb0 + i * RUN;
    const y = FOOT_Y + (i + 1) * rise;
    decks.push({ x0, x1: x0 + RUN, z0: gz0, z1: gz1, y });
    parts.push(box(x0, x0 + RUN, -s.keel, y, gz0, gz1, K.rampa));
  }
  // North and south of the gully: seven calved blocks each, their outer faces jagged; the east block closes the gully.
  const tops: Deck[] = [];
  const SEGS = 7;
  const seg = (xb1 - xb0) / SEGS;
  let jagN = 0;
  let jagS = 0;
  for (let k = 0; k < SEGS; k++) {
    const x0 = xb0 + k * seg;
    const end = k === SEGS - 1 ? R(0, 8) : 0;
    const x1 = xb0 + (k + 1) * seg - end;
    const jn = R(0, 12);
    const js = R(0, 12);
    jagN = Math.max(jagN, jn);
    jagS = Math.max(jagS, js);
    block(x0, x1, gz1, s.width / 2 - jn);
    block(x0, x1, -s.width / 2 + js, gz0);
    tops.push({ x0, x1, z0: gz1, z1: s.width / 2 - jn, y: F }, { x0, x1, z0: -s.width / 2 + js, z1: gz0, y: F });
  }
  const eEnd = xb1 - R(0, 10);
  block(xg1, eEnd, gz0, gz1);
  tops.push({ x0: xg1, x1: eEnd, z0: gz0, z1: gz1, y: F });
  decks.push(...tops);
  // Crevasses across the top, on the blocks north and south (dark blue slits).
  for (let k = 0; k < 6; k++) {
    const t = tops[(k * 3) % (2 * SEGS)]!;
    const len = Math.min(R(14, 30), t.z1 - t.z0 - 6);
    const cx = R(t.x0 + 4, t.x1 - 4);
    const cz = (t.z0 + t.z1) / 2 + R(-2, 2);
    parts.push(box(cx - 0.4, cx + 0.4, F, F + 0.05, cz - len / 2, cz + len / 2, K.grieta));
  }
  // K9: the ice island's ribs: shallow troughs right across it every `costillas` m, their meltwater blue (WMO).
  for (const t of tops)
    for (let x = t.x0 + BERG_FACTS.costillas / 2; x < t.x1 - 2; x += BERG_FACTS.costillas) parts.push(box(x - 1.2, x + 1.2, F, F + 0.03, t.z0 + 1, t.z1 - 1, K.ola));
  const north: Deck = { x0: xb0 + 6, x1: xb1 - 12, z0: gz1 + 2, z1: s.width / 2 - jagN - 2, y: F };
  const south: Deck = { x0: xb0 + 6, x1: xb1 - 12, z0: -s.width / 2 + jagS + 2, z1: gz0 - 2, y: F };
  const east: Deck = { x0: xg1 + 2, x1: eEnd - 2, z0: gz0 + 1, z1: gz1 - 1, y: F };
  return { parts, decks, blocks, rise, run: RUN, rampZ: s.gullyZ, rampX0: xb0, rampX1: xg1, steps, north, south, east, foot };
}

/** Where the berg stands and how it is turned (about y, as Three.js: (x, z) → (x cos + z sin, −x sin + z cos)). */
export interface BergPose {
  readonly x: number;
  readonly z: number;
  readonly rot: number;
}

export function toWorld(p: { x: number; z: number }, at: BergPose): { x: number; z: number } {
  const c = Math.cos(at.rot);
  const s = Math.sin(at.rot);
  return { x: at.x + p.x * c + p.z * s, z: at.z - p.x * s + p.z * c };
}

/** Half its diagonal: what it covers whichever way it is turned. */
export const bergHalf = (s: BergSpec) => Math.hypot(s.length, s.width) / 2;

/**
 * How far from the sanctuary's centre a berg must stand to be clear of every trunk (40 m) and every cap or island
 * (30 m), whatever its bearing: relative to them, so when the caps and the island move or grow the bergs follow.
 */
export function clearRadius(s: BergSpec): number {
  const half = bergHalf(s);
  const trees = Math.max(...TOWERS.map((t) => Math.hypot(t.x, t.z) + half + 40));
  const caps = Math.max(...LOBES.filter((l) => l.r > 0).map((l) => Math.hypot(l.x, l.z) + l.r + half + 30));
  return Math.ceil(Math.max(trees, caps) + 10);
}

/** The berg at `deg` (x = cos, z = sin) out of the ring, turned in right angles with its ice foot towards the centre. */
export function bergAt(s: BergSpec, deg: number, radius = clearRadius(s)): BergPose {
  const a = (deg * Math.PI) / 180;
  const x = Math.round(radius * Math.cos(a));
  const z = Math.round(radius * Math.sin(a));
  // Its −x (the foot) towards the centre: (−cos θ, sin θ) = −(x, z)/|p|.
  const want = Math.atan2(-z, x);
  const rot = Math.round(want / (Math.PI / 2)) * (Math.PI / 2);
  return { x, z, rot };
}

/** The walls of a placed berg as walk solids (right angles only, so the gully stays open). */
export function bergSolids(s: BergSpec, at: BergPose, y: number): { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }[] {
  return tabularBerg(s).blocks.map((b) => {
    const p = toWorld({ x: b.x0, z: b.z0 }, at);
    const q = toWorld({ x: b.x1, z: b.z1 }, at);
    return { x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z), y0: -40, y1: y + s.freeboard };
  });
}

/** One animal of a berg, in the world. */
export interface Dweller {
  readonly model: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rot: number;
  readonly name: string;
  readonly area: string;
  readonly wander?: { readonly x: number; readonly z: number; readonly r: number; readonly speed: number; readonly seed: number };
}

/**
 * Who lives on a berg (ours: how many and where; the species and their use of ice, real). K8 (Berón 2026-12-16: the
 * polar area is Arctic, its tabular bergs the ice islands the Petermann Glacier calves, Falkner et al. 2011,
 * Oceanography 24(3):26): Brünnich's guillemots on its top, on their way up the ramp and on the ice foot (they rest on
 * floes and gather at the ice edge: Gaston & Hipfner 2000, The Birds of North America 497); a flock of ivory gulls
 * sitting on it (they perch on icebergs: Mallory et al. 2008, The Birds of North America); ringed seals hauled out on
 * the ice foot (they rest on the ice by the water: Kelly et al. 2010, Polar Biol 33:1095) and two in the water by it.
 * Until K8, Adélies, emperors, snow petrels and Weddell seals (kept for a future biome: guardadas-polo.ts). On the
 * grounded one the colonies wander on the top and the foot; on the drifting one all stay still and travel with it.
 */
export function bergDwellers(s: BergSpec, at: BergPose): Dweller[] {
  const g = tabularBerg(s);
  const y0 = WATER_Y;
  const out: Dweller[] = [];
  const of = s.name.toLowerCase();
  const yawTo = (dx: number, dz: number) => {
    const a = toWorld({ x: dx, z: dz }, { x: 0, z: 0, rot: at.rot });
    return Math.atan2(a.x, a.z);
  };
  const put = (model: string, label: string, p: { x: number; z: number }, y: number, rot: number, wander?: { r: number; speed: number; seed: number }, area = "fauna") => {
    const w = toWorld(p, at);
    out.push({ model, x: w.x, y, z: w.z, rot, name: `${label} del ${of}`, area, ...(wander && s.walkable ? { wander: { x: w.x, z: w.z, r: wander.r, speed: wander.speed, seed: wander.seed } } : {}) });
  };
  const mid = (d: Deck) => ({ x: (d.x0 + d.x1) / 2, z: (d.z0 + d.z1) / 2 });
  const fit = (d: Deck, cap: number) => Math.min(cap, (d.x1 - d.x0) / 2 - 1, (d.z1 - d.z0) / 2 - 1);
  const top = y0 + s.freeboard;
  // A colony: on the walkable berg each wanders round the colony's centre; on the drifting one, in a still cluster.
  const colony = (model: string, label: string, n: number, d: Deck, cap: number, y: number, seed: number) => {
    const c = mid(d);
    const r = fit(d, cap);
    for (let i = 0; i < n; i++) {
      const p = s.walkable ? c : { x: c.x + ((i % 4) - 1.5) * 2.2, z: c.z + (Math.floor(i / 4) - 1) * 2.2 };
      put(model, label, p, y, i * 1.7, { r, speed: 0.4, seed: seed + i * 31 });
    }
  };
  colony("arao", "Arao de Brünnich", 10, g.north, 14, top, s.seed * 100);
  colony("arao", "Arao de Brünnich", 4, g.south, 8, top, s.seed * 100 + 50);
  // The ivory gulls' flock, sitting in a row on the east block, looking out to sea (+x).
  for (let i = 0; i < 6; i++) put("gaviota-marfil", "Gaviota marfil", { x: g.east.x0 + 4 + i * 3, z: g.rampZ + (i % 2 ? 3 : -3) }, top, yawTo(1, 0));
  // Three guillemots on their way up the ramp.
  for (const k of [0.25, 0.5, 0.75]) {
    const i = Math.floor(g.steps * k);
    put("arao", "Arao de Brünnich subiendo", { x: g.rampX0 + (i + 0.5) * g.run, z: g.rampZ + (k - 0.5) * 6 }, y0 + 0.25 + (i + 1) * g.rise, yawTo(1, 0));
  }
  // On the ice foot: guillemots about to dive and ringed seals hauled out, looking to the water (−x).
  const footC = mid(g.foot);
  for (let i = 0; i < 4; i++) put("arao", "Arao de Brünnich", s.walkable ? { x: footC.x, z: g.rampZ + 14 } : { x: footC.x + (i % 2 ? 2 : -2), z: g.rampZ + 12 + i * 1.5 }, y0 + 0.25, i * 1.3, { r: 4, speed: 0.4, seed: s.seed * 100 + 80 + i * 7 });
  for (let i = 0; i < 3; i++) put("foca-anillada", "Foca anillada", { x: footC.x + (i - 1) * 2, z: g.rampZ - 12 - i * 6 }, y0 + 0.25, yawTo(-1, 0));
  // Two seals in the water off the foot.
  for (let i = 0; i < 2; i++) put("foca-anillada", "Foca anillada", { x: -s.length / 2 - 12, z: g.rampZ + (i ? 8 : -8) }, y0 - 0.6 * 0.4, yawTo(0, 1), { r: 5, speed: 0.7, seed: s.seed * 100 + 90 + i }, "mar");
  return out;
}
