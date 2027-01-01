import { pasoLiberacion } from "@modules/jefes/domain/liberacion";
import type { Hechizado } from "./hechizos";

/**
 * THE FREED FORM OF WHOM NEVAEH MAKES (Berón 2027-01-01: «los quimera, […] abominaciones y titanes son como los wendigos,
 * tienen su forma humana […] y luego tienen la forma liberada […] las liberaciones otorgan más poder a sus usuarios»;
 * docs/design/macrocosmos.md §7.8d). The Wendigos' own rule (jefes/domain/liberacion.ts): a person until a blow or a spell
 * leaves it under half its energy; then it has it whole again and its blows and spells are worth twice as much, until the
 * duel is over. Out of one, or beaten, it is a person again: it has no duel then, and so nothing of this.
 */
export interface EnDuelo extends Hechizado {
  energia: number;
}

/** It has just felt something: whether that has freed it, even if it would have beaten it. `lleno`: its energy when whole. */
export function seLiberaAlSentir(d: EnDuelo, lleno: number): boolean {
  const antes = { energia: Math.max(0, d.energia) / lleno, liberado: !!d.liberado };
  if (antes.liberado || !pasoLiberacion(antes, { enCombate: true }).liberado) return false;
  d.liberado = true;
  d.energia = lleno;
  return true;
}

/** What it takes to beat it from here: what it has and, not freed yet, the whole of it that freeing itself gives it, less the half it will not need to lose twice. */
export const energiaPorVencer = (d: EnDuelo | undefined, lleno: number): number => {
  const e = d?.energia ?? lleno;
  return d?.liberado ? e : Math.max(0, e - lleno / 2) + lleno;
};
