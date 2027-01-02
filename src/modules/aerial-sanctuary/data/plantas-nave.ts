import type { BranchPerch, NestSite } from "./arboles-colosales";
import { colossalTrees } from "./montana";
import { hash01 } from "@modules/fauna/domain/roam";

/**
 * THE HALL'S PLANTS. The trees of the coal swamps at their real size (data/carbonifero.ts: Lepidodendron, Sigillaria,
 * Calamites, the tree fern Psaronius and Cordaites) grew all over the island at the hall's middle and round the bee's
 * perch (Berón 2026-11-28: «es importante que haya suficientes plantas para que todos los insectos gocen de un espacio
 * para posarse»). RETIRED WITH THE ISLAND (D18, Berón 2026-12-09: «quita la isla de modo que es más fácil ver las paredes
 * y punta de abajo»): they stood on its earth, and since D7 the only giant insects of the hall are the maestros, who rest
 * and sleep on the colossal trees' branches (below). Where they could grow again (on the cedars of T37, on floors of the
 * walls) is in docs/relevo.md (T35); their species stay here for whoever brings them back.
 */
export const NAVE_TREES = ["lepidodendron", "sigillaria", "calamites", "psaronius", "cordaites"] as const;
export type NaveTree = (typeof NAVE_TREES)[number];
/** A plant of the hall where it stands (none since T35). */
export interface NavePlant {
  readonly species: NaveTree;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly where: "isla" | "jardin";
}

/**
 * THE PERCHES ON THE COLOSSAL TREES' BRANCHES (Berón 2026-12-07: «cuando se hagan a detalle tendrán suficiente área en
 * sus ramas para todos los insectos (posarse, hacer nidos)»; D19: «los insectos gigantes posados sobre las ramas»): the
 * top of every limb of the hall's cedars wide and level enough for a giant insect's feet, with room over it
 * (data/arboles-colosales.ts CEDRO.perch), and the nest sites under the limbs, for the maestros' days (T11, T26).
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
