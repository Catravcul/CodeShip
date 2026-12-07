/**
 * The gears (Berón 2026-11-28: «al volar existen velocidades… x1, x3, x6, x9»; ronda 5: «las velocidades también se
 * deben agregar a correr»): one ladder for flying (gravity-control.ts) and for running (free-walk.ts), changed with the
 * pad's ◀ ▶ and shown over the moving stick (ui/gear-pad.ts). Each multiplies the speed of what she does: x1 is the
 * real pace (a sprint, 6,5 m/s: domain/effort.ts); x3 to x9 are fiction (the people of sanctuary 1 are that fast).
 */
export const GEARS = [1, 3, 6, 9] as const;
export type Gear = (typeof GEARS)[number];

/** One gear up (+1) or down (−1), stopping at x1 and x9. */
export function gearShift(g: Gear, dir: 1 | -1): Gear {
  const i = GEARS.indexOf(g) + dir;
  return GEARS[Math.max(0, Math.min(GEARS.length - 1, i))]!;
}

/** Running in gear `g`: her sprint × the gear, m/s. */
export function runGearMs(sprintMs: number, g: Gear): number {
  return sprintMs * g;
}

/** Where she moves: on foot, in the water or in the air. */
export type Medium = "suelo" | "agua" | "aire";

/**
 * The name of the pad's B (Berón 2026-12-07: «al nado le falta su versión de correr… ¿en nado existe una palabra
 * propia? ¿o lo llamamos acelerar?»): «Correr» on foot; swimming (one says sprint) and flying, «Acelerar».
 */
export function runWord(m: Medium): "Correr" | "Acelerar" {
  return m === "suelo" ? "Correr" : "Acelerar";
}
