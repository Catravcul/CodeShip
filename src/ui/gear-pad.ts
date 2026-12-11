import type { ActionPad, ActionPadButton } from "./action-pad";
import type { PadMove } from "./game-pad";
import { runWord, type Medium } from "@modules/aerial-sanctuary/domain/gears";

/**
 * The gears on the shared pad (domain/gears.ts; Berón 2026-11-28 and ronda 5): flying, running or swimming, L and R are
 * «Marcha −» and «Marcha +» and the gear is written over the moving stick («x3»); otherwise they are free. On the right,
 * round «Mirar» (Berón 2026-12-07 17:53: «debería poder cambiar marchas mientras me muevo»), so the right thumb shifts
 * while the left one moves her. The same for every level with Correr (sanctuaries 1 and 3). Keys `[` and `]`.
 */
export const GEAR_DOWN = "L" as const;
export const GEAR_UP = "R" as const;
export function gearMoves(shift: (dir: 1 | -1) => void): PadMove[] {
  return [
    { letter: GEAR_DOWN, label: "Marcha −", key: "BracketLeft", run: (on) => void (on && shift(-1)) },
    { letter: GEAR_UP, label: "Marcha +", key: "BracketRight", run: (on) => void (on && shift(1)) },
  ];
}

/** Show the gear `gear` of `what` («vuelo», «carrera», «nado») on L and R and over the stick, or free them (undefined). */
export function showGears(pad: ActionPad, tag: (text: string | undefined) => void, gear: number | undefined, what = "vuelo"): void {
  if (gear === undefined) {
    pad.setButton(GEAR_DOWN, undefined);
    pad.setButton(GEAR_UP, undefined);
    tag(undefined);
    return;
  }
  pad.setButton(GEAR_DOWN, { letter: GEAR_DOWN, label: "Marcha −", aria: `Marcha de ${what} más lenta (ahora x${gear})`, key: "BracketLeft" });
  pad.setButton(GEAR_UP, { letter: GEAR_UP, label: "Marcha +", aria: `Marcha de ${what} más rápida (ahora x${gear})`, key: "BracketRight" });
  tag(`x${gear}`);
}

/**
 * B, the run toggle, by where she moves (Berón 2026-12-07): «Correr» on foot, «Acelerar» swimming (a fast crawl) and
 * flying (the gear × the same ratio); its light stays as it was when she changes medium.
 */
export function runButton(m: Medium): ActionPadButton {
  const aria = m === "suelo" ? "Correr: esprint" : m === "agua" ? "Acelerar: crol rápido" : "Acelerar el vuelo";
  return { letter: "B", label: runWord(m), aria, toggle: true, key: "ShiftLeft" };
}

/**
 * T70: the gears on foot and in the water without B (domain/gears.ts `Marchas`): always on L and R, the gear's word over
 * the stick («andar», «correr», «x3»… or «nadar», «crol», «x3»…).
 */
export function showMarcha(pad: ActionPad, tag: (text: string | undefined) => void, label: string, what: string): void {
  pad.setButton(GEAR_DOWN, { letter: GEAR_DOWN, label: "Marcha −", aria: `Marcha de ${what} más lenta (ahora ${label})`, key: "BracketLeft" });
  pad.setButton(GEAR_UP, { letter: GEAR_UP, label: "Marcha +", aria: `Marcha de ${what} más rápida (ahora ${label})`, key: "BracketRight" });
  tag(label);
}
