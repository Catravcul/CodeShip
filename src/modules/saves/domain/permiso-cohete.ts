import { isRecord } from "@core/snapshot";
import { AERIAL_LEVEL, MARINO_LEVEL } from "./aerial-state";

/**
 * THE PERMIT TO TAKE SANCTUARY 3'S ROCKET (D119, T95; Berón 2026-12-12: the training goes to sanctuary 2, «que tiene más
 * pinta de espacio exterior»; once it is done, the permit to take the 3's rocket). The training's ten posts are in the
 * 2's «Cuartel de entrenamiento» (docs/design/santuario3-puestos.md); the suit-up (post 13) and the launch stay in the 3,
 * the union with the 6. The 2's game keeps the permit (`AerialState.permisoCohete`); the 3 looks for it in its own game
 * or in any game of the 2. Which posts give it is ours (nuestro: those of the cuartel). Pure.
 */
export const PUESTOS_DEL_PERMISO: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** The posts of the cuartel still to pass before the permit (none: it is given). */
export function faltanParaElPermiso(passed: ReadonlySet<number>): number[] {
  return PUESTOS_DEL_PERMISO.filter((p) => !passed.has(p));
}

/** Whether a saved sanctuary state (2 or 3) holds the permit: kept, or every post of the cuartel passed. */
export function tienePermiso(s: unknown): boolean {
  if (!isRecord(s)) return false;
  if (s.permisoCohete === true) return true;
  const posts = Array.isArray(s.posts) ? new Set(s.posts.filter((n): n is number => typeof n === "number")) : new Set<number>();
  return faltanParaElPermiso(posts).length === 0;
}

/** Whether any of these saved games (of the 2 or the 3) holds the permit. */
export function permisoEnPartidas(slots: readonly { readonly level: number; readonly state: unknown }[]): boolean {
  return slots.some((s) => (s.level === MARINO_LEVEL || s.level === AERIAL_LEVEL) && tienePermiso(s.state));
}

/** What the 3's launch says without the permit. */
export const SIN_PERMISO = "Sin permiso para el cohete: primero hay que completar el entrenamiento en el Cuartel de entrenamiento del santuario 2 (puestos 1 a 10)";
