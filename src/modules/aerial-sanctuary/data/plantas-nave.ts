import type { Floor, Rect } from "../domain/walk";
import { fact } from "./sources";
import { HOLLOW, NAVE, SHORE } from "./montana";
import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE HALL'S PLANTS (Berón 2026-11-28: «alrededor de la abeja se puede poner la tierra junto a los helechos gigantes
 * para los insectos gigantes, es importante que haya suficientes plantas para que todos los insectos gocen de un espacio
 * para posarse y hacer vida, ahora mismo me ha parecido que se ha colocado plantas en una esquina de la pirámide»;
 * docs/design/santuario3-estructura.md §Plantas). The trees of the coal swamps at their real size (data/carbonifero.ts:
 * Lepidodendron, Sigillaria, Calamites, the tree fern Psaronius and Cordaites), spread along the WHOLE shore of the hall
 * (three staggered rows on its four sides, none on the gates' docks) and, round the bee's pupa, a garden of earth with
 * giant tree ferns. Pure: where each one stands. Its rule, tested with the insects' own homes (plantas-nave.test.ts and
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
/** How often each grows on the shore (the old forest's mix: 22, 16, 30, 26 and 12; ours). */
const SHORE_MIX: Readonly<Record<NaveTree, number>> = { lepidodendron: 22, sigillaria: 16, calamites: 30, psaronius: 26, cordaites: 12 };

/** The rows of the shore (from the middle, m) and the step along them (staggered by half a step row to row). */
export const SHORE_ROWS = { at: [SHORE.inner + 20, SHORE.inner + 60, SHORE.inner + 100], stepM: 36 } as const;
/** The Carboniferous forest's stretch (its zone on the shore), thicker than the rest. */
export const FOREST = { stepM: 16 } as const;
/** The pupa's garden: the earth round its gallery, its tree ferns every so many metres along its middle line. */
export const GARDEN = { stepM: 9 } as const;

export interface NavePlant {
  readonly species: NaveTree;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** On the shore along the walls, or in the pupa's garden. */
  readonly where: "orilla" | "jardin";
}

const inside = (r: Rect, x: number, z: number, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;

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
 * on (the gates' docks, the pupa's pier); `forest`: the Carboniferous forest's stretch of the shore (thicker).
 */
export function navePlants(garden: { readonly gallery: Rect; readonly island: Rect }, keepOut: readonly Rect[], forest?: { readonly x: number; readonly z: number; readonly r: number }): NavePlant[] {
  const out: NavePlant[] = [];
  SHORE_ROWS.at.forEach((d, row) => {
    if (d >= NAVE.half - 4) return;
    for (const p of squareRing(HOLLOW.x, HOLLOW.z, d, SHORE_ROWS.stepM, (row * SHORE_ROWS.stepM) / 2)) {
      if (keepOut.some((k) => inside(k, p.x, p.z, 3))) continue;
      out.push({ species: pick(SHORE_MIX, Math.round(p.x * 7 + p.z * 13)), x: p.x, y: SHORE.y, z: p.z, where: "orilla" });
    }
  });
  // The Carboniferous forest's stretch of the shore (its giants' home): thicker, a tree every FOREST.stepM.
  if (forest)
    for (let x = forest.x - forest.r; x <= forest.x + forest.r; x += FOREST.stepM)
      for (let z = forest.z - forest.r; z <= forest.z + forest.r; z += FOREST.stepM) {
        const d = Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z));
        if (Math.hypot(x - forest.x, z - forest.z) > forest.r || d < SHORE.inner + 6 || d > NAVE.half - 6) continue;
        if (keepOut.some((k) => inside(k, x, z, 3)) || out.some((p) => Math.hypot(p.x - x, p.z - z) < FOREST.stepM * 0.6)) continue;
        out.push({ species: pick(SHORE_MIX, Math.round(x * 11 + z * 5)), x, y: SHORE.y, z, where: "orilla" });
      }
  // The garden: tree ferns (and a horsetail every third) along the middle of the earth round the gallery.
  const g = garden.gallery;
  const I = garden.island;
  const cx = (g.x0 + g.x1) / 2;
  const cz = (g.z0 + g.z1) / 2;
  const d = ((g.x1 - cx) + (I.x1 - cx)) / 2;
  squareRing(cx, cz, d, GARDEN.stepM, 0).forEach((p, i) => {
    if (keepOut.some((k) => inside(k, p.x, p.z, 3))) return;
    out.push({ species: i % 3 === 2 ? "calamites" : "psaronius", x: p.x, y: SHORE.y, z: p.z, where: "jardin" });
  });
  return out;
}

/** What no plant stands on: the gates' docks and the pupa's pier (its boards past the gallery), from the hall's floors. */
export function plantKeepOut(floors: readonly Floor[], gallery: Rect): Rect[] {
  const within = (f: Rect) => f.x0 >= gallery.x0 - 0.01 && f.x1 <= gallery.x1 + 0.01 && f.z0 >= gallery.z0 - 0.01 && f.z1 <= gallery.z1 + 0.01;
  return floors.filter((f) => /^entrenamiento:compuerta-[^:]+:muelle$/.test(f.area) || (f.area === "entrenamiento:pupa" && !within(f))).map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1 }));
}

/** The distance from (x, z) to the nearest plant, m. */
export function nearestPlant(plants: readonly NavePlant[], x: number, z: number): number {
  let best = Infinity;
  for (const p of plants) best = Math.min(best, Math.hypot(p.x - x, p.z - z));
  return best;
}
