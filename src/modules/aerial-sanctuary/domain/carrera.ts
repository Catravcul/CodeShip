import { GEARS, runGearMs, type Medium } from "./gears";
import { FLY_GEARS, VUELO } from "./vuelo-libre";
import { SPRINT_MS, SWIM_SPRINT_MS } from "@modules/sanctuary-one/domain/effort";

/**
 * A LOS PUESTOS A LA CARRERA (D47, Berón 2026-12-10: «todos los miembros de los sanctuarys deben correr a sus puestos de
 * trabajo a máxima velocidad»). Los integrantes de los santuarios 1 y 3 (las personas, los maestros a talla humana y la
 * abeja en su forma humana) no van andando por su jornada: corren a la velocidad más alta del juego, la del sprint real
 * (6,5 m/s, domain/effort.ts) en la marcha más alta (×9, domain/gears.ts: las personas de los santuarios son así de
 * rápidas, ficción); nadando, el sprint de nado en esa marcha, y volando, el vuelo en la suya (domain/vuelo-libre.ts).
 * Puro.
 */
const MAX_GEAR = Math.max(...GEARS);
export const CARRERA = {
  /** A pie, m/s. */
  corre: runGearMs(SPRINT_MS, MAX_GEAR as (typeof GEARS)[number]),
  /** En el agua, m/s. */
  nada: SWIM_SPRINT_MS * MAX_GEAR,
  /** En el aire (con su hechizo de volar, o las personas del 1, que vuelan solas), m/s. */
  vuela: VUELO.flyMs * Math.max(...FLY_GEARS),
} as const;

/** Lo que tarda (s) en recorrer `m` metros a la carrera por `medio`. */
export function aLaCarrera(m: number, medio: Medium): number {
  return m / (medio === "suelo" ? CARRERA.corre : medio === "agua" ? CARRERA.nada : CARRERA.vuela);
}
