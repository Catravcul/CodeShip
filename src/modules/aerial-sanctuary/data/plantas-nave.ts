import type { Floor, Rect } from "../domain/walk";
import { fact } from "./sources";
import { HOLLOW, ISLE, ISLE_BAND, colossalTrees } from "./montana";
import type { BranchPerch, NestSite } from "./arboles-colosales";
import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE HALL'S PLANTS (Berón 2026-11-28: «alrededor de la abeja se puede poner la tierra junto a los helechos gigantes
 * para los insectos gigantes, es importante que haya suficientes plantas para que todos los insectos gocen de un espacio
 * para posarse y hacer vida, ahora mismo me ha parecido que se ha colocado plantas en una esquina de la pirámide»;
 * docs/design/santuario3-estructura.md §Plantas). The trees of the coal swamps at their real size (data/carbonifero.ts:
 * Lepidodendron, Sigillaria, Calamites, the tree fern Psaronius and Cordaites), spread over the WHOLE island at the
 * hall's middle (Berón 2026-11-28: «en el centro existe una isla con toda la flora y fauna»; data/montana.ts ISLE: rings
 * of trees round it, none on its rooms or its station) and, round the bee's pupa, a garden of earth with giant tree
 * ferns. Pure: where each one stands. Its rule, tested with the insects' own homes (plantas-nave.test.ts and
 * inventario.test.ts): every giant insect has a plant to perch on within `PERCH.maxM`, and there are enough of them for
 * all the insects of the largest setting (`PERCH.perPlant` each).
 */
export const PERCH = fact(
  {
    /** No insect's home farther than this from a plant, m (ours: a ×400 insect of 1 cm is 4 m long; ten of its lengths). */
    maxM: 40,
    /** Insects that perch on one plant at a time (ours: a crown of fronds or branches). */
    perPlant: 4,
  },
  "ficcion",
  "nuestro (Berón 2026-11-28: que todos los insectos gigantes tengan dónde posarse)",
);

/** The trees of the coal swamps that grow in the hall (their shapes: adapters/three/s3-carbon.ts). */
export const NAVE_TREES = ["lepidodendron", "sigillaria", "calamites", "psaronius", "cordaites"] as const;
export type NaveTree = (typeof NAVE_TREES)[number];
/** How often each grows on the island (the old forest's mix: 22, 16, 30, 26 and 12; ours). */
const SHORE_MIX: Readonly<Record<NaveTree, number>> = { lepidodendron: 22, sigillaria: 16, calamites: 30, psaronius: 26, cordaites: 12 };

/** The rings of the island (from the middle, m: every 40 m across its band) and the step along them (staggered half a step ring to ring). */
export const ISLE_ROWS = { at: [ISLE_BAND.inner + 15, ISLE_BAND.inner + 55, ISLE_BAND.inner + 95, ISLE_BAND.inner + 135, ISLE_BAND.inner + 175, ISLE_BAND.outer - 4], stepM: 36 } as const;
/** The Carboniferous forest's stretch (its zone on the island), thicker than the rest. */
export const FOREST = { stepM: 16 } as const;
/** The pupa's garden: the earth round its gallery, its tree ferns every so many metres along its middle line. */
export const GARDEN = { stepM: 9 } as const;

export interface NavePlant {
  readonly species: NaveTree;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** On the island, or in the pupa's garden at its middle. */
  readonly where: "isla" | "jardin";
}

const inside = (r: Rect, x: number, z: number, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;

/** Points every `step` m round the circle of radius `r` about (cx, cz), starting `shift` m along. */
function circleRing(cx: number, cz: number, r: number, step: number, shift: number): { x: number; z: number }[] {
  const n = Math.max(6, Math.round((2 * Math.PI * r) / step));
  return Array.from({ length: n }, (_, i) => {
    const a = (i + shift / step) * ((2 * Math.PI) / n);
    return { x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r };
  });
}

/** Points every `step` m round the square ring `d` m from (cx, cz), starting `shift` m along. */
function squareRing(cx: number, cz: number, d: number, step: number, shift: number): { x: number; z: number }[] {
  const side = 2 * d;
  const n = Math.max(4, Math.round((4 * side) / step));
  const out: { x: number; z: number }[] = [];
  for (let i = 0; i < n; i++) {
    const s = ((i * 4 * side) / n + shift) % (4 * side);
    const k = Math.floor(s / side);
    const u = s - k * side - d;
    out.push(k === 0 ? { x: cx + u, z: cz - d } : k === 1 ? { x: cx + d, z: cz + u } : k === 2 ? { x: cx - u, z: cz + d } : { x: cx - d, z: cz - u });
  }
  return out;
}

/** The species of a spot (seeded by its place, weighted by the mix). */
function pick(mix: Readonly<Record<NaveTree, number>>, seed: number): NaveTree {
  const total = NAVE_TREES.reduce((t, s) => t + mix[s], 0);
  let r = hash01(seed, 7) * total;
  for (const s of NAVE_TREES) {
    r -= mix[s];
    if (r < 0) return s;
  }
  return "psaronius";
}

/**
 * Every plant of the hall. `garden`: the pupa's gallery and its earth (their squares); `keepOut`: what no plant stands
 * on (the island's rooms and station, the pupa's pier); `forest`: the Carboniferous forest's stretch of the island (thicker).
 */
export function navePlants(garden: { readonly gallery: Rect; readonly island: Rect }, keepOut: readonly Rect[], forest?: { readonly x: number; readonly z: number; readonly r: number }): NavePlant[] {
  const out: NavePlant[] = [];
  ISLE_ROWS.at.forEach((d, row) => {
    for (const p of circleRing(HOLLOW.x, HOLLOW.z, d, ISLE_ROWS.stepM, (row * ISLE_ROWS.stepM) / 2)) {
      if (keepOut.some((k) => inside(k, p.x, p.z, 3))) continue;
      out.push({ species: pick(SHORE_MIX, Math.round(p.x * 7 + p.z * 13)), x: p.x, y: ISLE.y, z: p.z, where: "isla" });
    }
  });
  // The Carboniferous forest's stretch of the island (its giants' home): thicker, a tree every FOREST.stepM.
  if (forest)
    for (let x = forest.x - forest.r; x <= forest.x + forest.r; x += FOREST.stepM)
      for (let z = forest.z - forest.r; z <= forest.z + forest.r; z += FOREST.stepM) {
        const d = Math.hypot(x - HOLLOW.x, z - HOLLOW.z);
        if (Math.hypot(x - forest.x, z - forest.z) > forest.r || d < ISLE_BAND.inner + 4 || d > ISLE_BAND.outer) continue;
        if (keepOut.some((k) => inside(k, x, z, 3)) || out.some((p) => Math.hypot(p.x - x, p.z - z) < FOREST.stepM * 0.6)) continue;
        out.push({ species: pick(SHORE_MIX, Math.round(x * 11 + z * 5)), x, y: ISLE.y, z, where: "isla" });
      }
  // The garden: tree ferns (and a horsetail every third) along the middle of the earth round the gallery.
  const g = garden.gallery;
  const I = garden.island;
  const cx = (g.x0 + g.x1) / 2;
  const cz = (g.z0 + g.z1) / 2;
  const d = ((g.x1 - cx) + (I.x1 - cx)) / 2;
  squareRing(cx, cz, d, GARDEN.stepM, 0).forEach((p, i) => {
    if (keepOut.some((k) => inside(k, p.x, p.z, 3))) return;
    out.push({ species: i % 3 === 2 ? "calamites" : "psaronius", x: p.x, y: ISLE.y, z: p.z, where: "jardin" });
  });
  return out;
}

/** What no plant stands on: the gates' docks, the pupa's pier (its boards past the gallery), the island's rooms and its station, from the hall's floors. */
export function plantKeepOut(floors: readonly Floor[], gallery: Rect): Rect[] {
  const within = (f: Rect) => f.x0 >= gallery.x0 - 0.01 && f.x1 <= gallery.x1 + 0.01 && f.z0 >= gallery.z0 - 0.01 && f.z1 <= gallery.z1 + 0.01;
  const pad = floors.filter((f) => f.id === "entrenamiento:isla:alfombras-rellano" || f.id === "entrenamiento:maestros:pasillo");
  return [
    ...floors.filter((f) => /^entrenamiento:compuerta-[^:]+:muelle$/.test(f.area) || (f.area === "entrenamiento:pupa" && !within(f)) || ISLE_ROOM_AREAS.some((a) => f.area === a || f.area.startsWith(`${a}:`))),
    ...pad,
  ].map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1 }));
}
/** The island's rooms' areas (no plant on them). */
const ISLE_ROOM_AREAS = ["entrenamiento:crianza", "entrenamiento:maestros"];

/** The distance from (x, z) to the nearest plant, m. */
export function nearestPlant(plants: readonly NavePlant[], x: number, z: number): number {
  let best = Infinity;
  for (const p of plants) best = Math.min(best, Math.hypot(p.x - x, p.z - z));
  return best;
}

/**
 * Where each tree is perched on, over its foot (m): the drawn crown of each (adapters/three/s3-carbon.ts: Lepidodendron
 * 26 m, Sigillaria 16, Calamites ~11, Psaronius ~7, Cordaites 22), a little under its top (ours).
 */
export const PERCH_AT: Readonly<Record<NaveTree, number>> = { lepidodendron: 22, sigillaria: 15, calamites: 9, psaronius: 6, cordaites: 18 };

/**
 * THE PERCHES ON THE COLOSSAL TREES' BRANCHES (Berón 2026-12-07: «cuando se hagan a detalle tendrán suficiente área en
 * sus ramas para todos los insectos (posarse, hacer nidos)»): the top of every arm and branch of the hall's wisterias
 * wide and flat enough for a giant insect's feet (data/arboles-colosales.ts GLICINIA.perch), and the nest sites under
 * their forks, for the fauna (T2) and the insects' days (T11).
 */
let perchesCache: readonly BranchPerch[] | undefined;
export const branchPerches = (): readonly BranchPerch[] => (perchesCache ??= colossalTrees().flatMap((t) => t.perches));
export const nestSites = (): readonly NestSite[] => colossalTrees().flatMap((t) => t.nests);
/** How far a flier goes from its home to a perch on a colossal tree, m (ours: a honeybee forages ~1–2 km; ×400, the hall). */
export const BRANCH_REACH_M = 400;
/**
 * A perch on the colossal trees' branches for an insect at rest near (x, z): of the `seed`-th nearest few (so they
 * spread over the branches, not all on one), within `reach` m on the plan; undefined if none. Pure.
 */
export function branchPerchOf(x: number, z: number, seed: number, reach = BRANCH_REACH_M): BranchPerch | undefined {
  const near = branchPerches()
    .map((p) => ({ p, d: Math.hypot(p.x - x, p.z - z) }))
    .filter((q) => q.d <= reach)
    .sort((a, b) => a.d - b.d)
    .slice(0, 24);
  if (!near.length) return undefined;
  return near[Math.floor(hash01(seed, 41) * near.length)]!.p;
}

/**
 * Where an insect at rest near (x, z) perches (Berón 2026-11-28: «deben verse volando o posados en las plantas»): on
 * the crown of the nearest plant within `PERCH.maxM`, on one of its branches by `seed` (up to 3 m off its trunk), or
 * undefined if none is near. Pure.
 */
export function perchOf(plants: readonly NavePlant[], x: number, z: number, seed: number): { x: number; y: number; z: number; plant?: NavePlant; branch?: BranchPerch } | undefined {
  let best: NavePlant | undefined;
  let d = PERCH.value.maxM;
  for (const p of plants) {
    const e = Math.hypot(p.x - x, p.z - z);
    if (e <= d) {
      d = e;
      best = p;
    }
  }
  // A branch of a colossal tree nearer than any plant (the island's shore under their crowns): perch there.
  const branch = branchPerchOf(x, z, seed, d);
  if (branch && (!best || Math.hypot(branch.x - x, branch.z - z) < d)) return { x: branch.x, y: branch.y, z: branch.z, branch };
  if (!best) return undefined;
  const a = hash01(seed, 31) * Math.PI * 2;
  const r = 1 + 2 * hash01(seed, 37);
  return { x: best.x + Math.cos(a) * r, y: best.y + PERCH_AT[best.species], z: best.z + Math.sin(a) * r, plant: best };
}
