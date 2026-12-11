/**
 * The gears (Berón 2026-11-28: «al volar existen velocidades… x1, x3, x6, x9»; ronda 5: «las velocidades también se
 * deben agregar a correr»): one ladder for flying (vuelo-libre.ts) and for running (free-walk.ts), changed with the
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

/**
 * LAS MARCHAS SIN «ACELERAR» (T74; Berón 2026-12-11: «el botón de acelerar ya no hace falta porque tenemos directamente
 * los botones de marchas de modo que lo podemos quitar para correr, nadar y volar»). B deja de existir: en tierra y en
 * el agua la primera marcha es su paso de siempre (andar, nadar) y las siguientes son correr / el crol rápido × x1, x3,
 * x6, x9; en el aire, las marchas de vuelo de siempre (x1…x9). L y R las cambian siempre (no solo corriendo).
 */
export type MedioMarcha = "suelo" | "agua";
/** Cuántas marchas en tierra y en el agua: la del paso y las cuatro de `GEARS`. */
export const MARCHAS_N = GEARS.length + 1;
const PASO: Readonly<Record<MedioMarcha, readonly [string, string]>> = { suelo: ["andar", "correr"], agua: ["nadar", "crol"] };

export class Marchas {
  /** La marcha (0 el paso; 1…4 correr o el crol × GEARS) en tierra y en el agua. */
  readonly i: Record<MedioMarcha, number> = { suelo: 0, agua: 0 };

  /** Sube (+1) o baja (−1) una marcha; true si cambió. */
  shift(m: MedioMarcha, dir: 1 | -1): boolean {
    const was = this.i[m];
    this.i[m] = Math.max(0, Math.min(MARCHAS_N - 1, was + dir));
    return this.i[m] !== was;
  }
  /** ¿Corre (o hace el crol rápido)? En el aire, nunca: vuela con sus marchas. */
  corre(m: Medium): boolean {
    return m !== "aire" && this.i[m] > 0;
  }
  /** El multiplicador de `GEARS` de esa marcha (1 en el paso). */
  gear(m: MedioMarcha): Gear {
    const i = this.i[m];
    return i > 0 ? GEARS[i - 1]! : 1;
  }
  /** Lo que dice sobre el joystick: «andar», «correr», «x3»… (en el agua «nadar», «crol», «x3»…). */
  etiqueta(m: MedioMarcha): string {
    const i = this.i[m];
    return i < 2 ? PASO[m][i]! : `x${GEARS[i - 1]}`;
  }
}
