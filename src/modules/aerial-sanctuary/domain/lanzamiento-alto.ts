import { aire } from "./caida-libre";
import { requiredPadHeight, type ElevatedThing, type HeightRule, type PadHeight } from "./launch-height";

/**
 * LAUNCHING FROM HIGH UP (D116, T91; Berón 2026-12-12: «despegar desde 40 km sale del 99 % de la atmósfera»). The share
 * of the atmosphere's mass under height `h` m: 1 − p(h)/p(0), with the pressure of the U.S. Standard Atmosphere 1976
 * (domain/caida-libre.ts `aire`; the weight of the air above a height is its pressure). REAL physics: at 40 km about
 * 99,7 % of the air is below, at the Pegasus's 11,9 km about 80 %, at a rockoon's 21 km about 96 %.
 */
export function atmosferaDebajo(h: number): number {
  return 1 - aire(h).p / aire(0).p;
}

/**
 * Cold Sanctuary's height rule (LaunchHeightRule) in the kingdom of the clouds, with real heights over the sea: the pad's
 * deck at least `marginM` over the tallest thing round it and over the birds' band (at 40 km no bird flies: the highest
 * one seen, a Rüppell's vulture, was at 11,3 km). Pure: the same rule as the sanctuary's other pads (launch-height.ts).
 */
export function alturaDeLaPlataforma(cosas: readonly ElevatedThing[], regla: HeightRule): PadHeight {
  return requiredPadHeight(cosas, regla);
}
