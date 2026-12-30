import { EVOLUCION, edificio } from "./ejercito";

/**
 * WORK INSIDE THE BUILDINGS (Berón 2026-12-30 17:05: «los edificios ya no producirán recursos de forma pasiva, como base
 * los edificios necesitarán al menos una persona allí para cualquier desarrollo, como producir energía y demás
 * recursos, cuando se amplíe a su máximo nivel tendrá todo automatizado de modo que ya no necesitará de una persona
 * dentro, además su producción dependerá de las unidades dentro con un máximo por nivel, en el nivel máximo se
 * produciría igual a tener todos los puestos llenos pero sin gente, la producción también crece con el nivel del
 * trabajador»). The numbers, ours.
 */
export const TRABAJO = {
  /**
   * The posts of a producer at each step short of its last (`EVOLUCION`): with all of them taken by people of the first
   * level it gives what that step gives (`rinde`). At its last step it has none: it runs by itself.
   */
  puestos: [2, 3],
  /** What each level of whoever works above the first adds to their share. */
  porNivel: 0.25,
  /** How many of its people begin inside each producer a side starts with: a match is never without an income to start on. */
  inicio: 2,
} as const;

/** The last step a building grows to: automated. */
export const PASO_MAXIMO = EVOLUCION.niveles.length + 1;

/**
 * Whether people work inside that building: those that make a resource. Not a colossal commander, which is no workplace:
 * what it gives is its own (the Fire one's heat).
 */
export function conPuestos(tipo: string): boolean {
  const e = edificio(tipo);
  return !!e?.produce && !e.nucleo;
}
