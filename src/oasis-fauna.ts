import { FaunaPropia } from "./fauna-propia";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import type { MedioAnimal } from "@modules/fauna/domain/especie-en-escena";
import { FAUNA_OASIS, FUERA_OASIS, TRATOS_OASIS } from "@modules/oasis/data/fauna";
import { agua, buceo, suelo } from "@modules/oasis/domain/caverna";

/** THE OASIS'S ANIMALS IN THEIR PLACES (modules/oasis/data/fauna.ts): on the lake's bed, in its water, on the rock or in the air. */

/** Whether a kind can be there. */
export function habita(medio: MedioAnimal, x: number, z: number): boolean {
  const y = suelo(x, z);
  if (y === undefined) return false;
  const w = agua(x, z);
  return medio === "aire" ? true : medio === "suelo" ? w === undefined || w < y : buceo(x, z) && w !== undefined && w - y > 3;
}

/** How high it goes there: `alza` is its own (0–1), `ola` its sway now (−1 to 1). */
export function altura(medio: MedioAnimal, largo: number, x: number, z: number, alza: number, ola: number): number {
  const y = suelo(x, z) ?? 0;
  const w = agua(x, z);
  if (medio === "suelo") return y;
  if (medio === "aire") return Math.max(y, w ?? -Infinity) + 3 + 5 * alza + 0.8 * ola;
  const hondo = (w ?? 0) - y;
  return medio === "fondo" ? y + largo * 0.4 + 0.3 + Math.min(1.6, hondo * 0.2) * alza + 0.15 * ola : y + hondo * (0.35 + 0.35 * alza) + 0.3 * ola;
}

export class FaunaOasis extends FaunaPropia {
  constructor(o: { say(t: string, s?: number): void; golpe?(g: Golpe): void }) {
    super({ nombre: "fauna-oasis", especies: FAUNA_OASIS, tratos: TRATOS_OASIS, fuera: FUERA_OASIS, habita, altura }, o);
  }
}
