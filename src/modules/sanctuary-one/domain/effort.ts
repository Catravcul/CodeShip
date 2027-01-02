import { GRAVITY_MS2, JUMP_V0_MS, jumpHeight } from "./climb";

/**
 * Running and jumping at full effort (Berón 2026-11-19: «correr y saltar no son muy notorios, deben ser realizados al
 * máximo de esfuerzo»). A sprint, not a jog: an active adult flat out runs 6–7 m/s (élite women ≈ 10 m/s; Weyand et
 * al., J Appl Physiol 89:1991, 2000). A jump: the countermovement (a quick crouch with the arms swung back), the
 * take-off with the arms thrown up, the knees tucked at the top, and the landing absorbed on bent legs.
 */
export const SPRINT_MS = 6.5;
/**
 * Swimming (Berón 2026-12-07: «al nado le falta su versión de correr… ¿o lo llamamos acelerar?»; in swimming one says
 * sprint, «Acelerar» names it in the water and in the air). Real: an average adult swims 100 m in ~2 min (0,83 m/s; Polar,
 * «What is a good swimming pace?»), so ~0,9 m/s calm; a fast crawl is ~2 m/s, a trained woman's sprint (the 100 m
 * freestyle world records: 51,68 s women, 1,93 m/s, Steenbergen 2026; 46,40 s men, 2,16 m/s, Pan Zhanle 2024; Wikipedia,
 * «World record progression 100 metres freestyle»).
 */
export const SWIM_EASY_MS = 0.9;
export const SWIM_SPRINT_MS = 2.0;
/**
 * Acelerar, swimming or flying: her pace × the fast crawl's ratio to the calm one (≈ 2,2). Real in the water at the
 * calm pace (0,9 → 2,0 m/s); at a level's own faster pace (sanctuary 1 swims at 2,2) and in the air, the same ratio.
 */
export const ACCELERATE_X = SWIM_SPRINT_MS / SWIM_EASY_MS;
/**
 * How fast she leaves the floor forward in a standing jump at full effort (a broad jump): an active adult woman jumps
 * 1,6–2,0 m from standing (ACSM's fitness norms for the standing long jump; ours, the middle of that) over the
 * flight of the 0,5 m vertical jump (≈ 0,64 s), so ≈ 2,8 m/s. A running jump keeps the sprint's speed.
 */
export const STANDING_JUMP_MS = 2.8;
/** The countermovement before a standing jump, s (≈ 0,2–0,3 s in a CMJ). */
export const CROUCH_S = 0.22;
/** A running take-off: the last stride is the countermovement. */
const CROUCH_RUNNING_S = 0.04;
/** Absorbing the landing on bent legs, s. */
export const LAND_S = 0.2;

export type JumpStage = "agacharse" | "impulso" | "recoger" | "bajar" | "amortiguar";

/** The jump's flight, s: up and down again at its take-off speed. */
export const JUMP_FLIGHT_S = (2 * JUMP_V0_MS) / GRAVITY_MS2;
/** The jump's take-off speed upward, m/s (and its landing speed downward). */
export { JUMP_V0_MS };

/** Where a jump is `t` s after pressing Saltar: its stage, the height of her feet over the floor, and whether it ended. */
export function jumpAt(t: number, running: boolean): { stage: JumpStage; height: number; done: boolean } {
  const crouch = running ? CROUCH_RUNNING_S : CROUCH_S;
  const flight = (2 * JUMP_V0_MS) / GRAVITY_MS2;
  if (t < crouch) return { stage: "agacharse", height: 0, done: false };
  const f = t - crouch;
  if (f < flight) {
    const k = f / flight;
    return { stage: k < 0.3 ? "impulso" : k < 0.75 ? "recoger" : "bajar", height: jumpHeight(JUMP_V0_MS, f), done: false };
  }
  return { stage: "amortiguar", height: 0, done: f >= flight + LAND_S };
}
