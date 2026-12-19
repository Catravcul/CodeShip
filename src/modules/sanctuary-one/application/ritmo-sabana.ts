import { runGearMs, type Marchas } from "@modules/aerial-sanctuary/domain/gears";
import { VUELO } from "@modules/aerial-sanctuary/domain/vuelo-libre";
import { ACCELERATE_X, SPRINT_MS } from "../domain/effort";

/** Her pace on the ice at the first gear (m/s): walking and swimming (src/sanctuary-one.ts, nuestro). */
export const PASO_HIELO = { andar: 1.6, nadar: 2.2 } as const;

/**
 * Her pace in the 1's second area (m/s): the ice's own, gear for gear (walking, running, swimming, the crawl, flying at
 * the flight's gear). One source for the ice's scene and for the savanna loaded on its own (src/escena-suelta.ts).
 */
export function ritmoSabana(m: "suelo" | "agua" | "aire", marchas: Marchas, vueloGear: number): number {
  if (m === "aire") return VUELO.flyMs * vueloGear;
  if (m === "agua") return PASO_HIELO.nadar * (marchas.corre("agua") ? ACCELERATE_X : 1) * marchas.gear("agua");
  return marchas.corre("suelo") ? runGearMs(SPRINT_MS, marchas.gear("suelo")) : PASO_HIELO.andar;
}
