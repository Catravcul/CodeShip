import type { ActionPad } from "./action-pad";
import type { PadMove } from "./game-pad";

/**
 * The gears on the shared pad (domain/gears.ts; Berón 2026-11-28 and ronda 5): flying or running, ◀ ▶ are «Marcha −» and
 * «Marcha +» and the gear is written over the moving stick («x3»); otherwise the arrows are free. The same for every
 * level with Correr (sanctuaries 1 and 3).
 */
export function gearMoves(shift: (dir: 1 | -1) => void): PadMove[] {
  return [
    { letter: "left", label: "Marcha −", key: "BracketLeft", run: (on) => void (on && shift(-1)) },
    { letter: "right", label: "Marcha +", key: "BracketRight", run: (on) => void (on && shift(1)) },
  ];
}

/** Show the gear `gear` of `what` («vuelo», «carrera») on the arrows and over the stick, or free them (undefined). */
export function showGears(pad: ActionPad, tag: (text: string | undefined) => void, gear: number | undefined, what = "vuelo"): void {
  if (gear === undefined) {
    pad.setButton("left", undefined);
    pad.setButton("right", undefined);
    tag(undefined);
    return;
  }
  pad.setButton("left", { letter: "left", label: "Marcha −", aria: `Marcha de ${what} más lenta (ahora x${gear})`, key: "BracketLeft" });
  pad.setButton("right", { letter: "right", label: "Marcha +", aria: `Marcha de ${what} más rápida (ahora x${gear})`, key: "BracketRight" });
  tag(`x${gear}`);
}
