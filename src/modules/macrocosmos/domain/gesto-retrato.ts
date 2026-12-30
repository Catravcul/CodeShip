import { bocaEn, parpadoEn } from "@modules/cinematicas/domain/dialogo";
import type { Animo } from "./ficha";

/**
 * HOW A FACE MOVES IN ITS FRAME (docs/design/macrocosmos.md §7.12): the same for everyone, people or beasts. It breathes,
 * looks about and blinks; at play it is quicker and wide awake; with little energy left its head hangs and its lids fall;
 * and just chosen, it answers: it nods and its mouth moves (`habla`, 1 at first and gone in `HABLA_S`).
 */
export interface GestoRetrato {
  /** Its head's turn (rad): down, to its left, on one side. */
  readonly giro: readonly [number, number, number];
  /** 0 open … 1 shut. */
  readonly parpado: number;
  readonly boca: number;
  readonly sonrisa: number;
}
export const HABLA_S = 1.8;

/** Its lids at rest, by how it is. */
const LIDS: Readonly<Record<Animo, number>> = { paz: 0, pelea: 0, cansada: 0.45 };

export function gestoRetrato(t: number, animo: Animo, habla = 0): GestoRetrato {
  const parpado = Math.max(LIDS[animo], parpadoEn(t));
  const boca = bocaEn(t, habla > 0.05) * Math.min(1, habla * 2);
  const asiente = habla * 0.07 * Math.sin(t * 9);
  if (animo === "cansada") return { giro: [0.2 + 0.04 * Math.sin(t * 2.2) + asiente, 0.1 * Math.sin(t * 0.3), 0.07], parpado, boca: Math.max(boca, 0.18 + 0.14 * Math.sin(t * 2.2)), sonrisa: 0.15 };
  if (animo === "pelea") return { giro: [0.03 + 0.04 * Math.sin(t * 2.6) + asiente, 0.26 * Math.sin(t * 1.1) + 0.05 * Math.sin(t * 2.9), 0.04 * Math.sin(t * 1.7)], parpado, boca, sonrisa: 0.75 };
  return { giro: [0.03 * Math.sin(t * 0.9) + asiente, 0.2 * Math.sin(t * 0.37) + 0.05 * Math.sin(t * 0.9), 0.03 * Math.sin(t * 0.53)], parpado, boca, sonrisa: 0.4 + 0.4 * habla };
}
