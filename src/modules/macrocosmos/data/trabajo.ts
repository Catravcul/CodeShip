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
  /**
   * The post of a building that makes no resource (Berón 2026-12-31 14:03: «llamar gente e investigar requieren a alguien…
   * los recién llegados deben pasar por una iniciación para lo cual es necesario un trabajador, de igual manera es
   * necesario tener alguien dando las clases de yoga y en la cocina»): whoever attends it. With nobody inside a building
   * researches nothing and calls nobody in; whoever attends it is also the first to give its classes, if of more level
   * than the pupil (else someone comes to give them: `Partida.instructorDe`). In one that produces, any of its workers attends it.
   */
  encargados: 1,
  /** What each level of whoever works above the first adds to their share. */
  porNivel: 0.25,
  /** How many of its people begin inside each producer a side starts with: a match is never without an income to start on. */
  inicio: 2,
} as const;

/**
 * What whoever attends a building does there, in the words the game says it with. The first three stop with nobody inside
 * (`PARA_SIN_NADIE`); a class is then given by someone who comes for it.
 */
export const ATENCION = ["investiga", "llama gente", "recibe los vuelos", "da clases"] as const;
export const PARA_SIN_NADIE: readonly (typeof ATENCION)[number][] = ["investiga", "llama gente", "recibe los vuelos"];

/** The last step a building grows to: automated. */
export const PASO_MAXIMO = EVOLUCION.niveles.length + 1;

/**
 * Whether that building's posts are for making a resource (its yield goes with who is inside); the others have one, for
 * whoever attends it (`TRABAJO.encargados`). Not a colossal commander, which is no workplace:
 * what it gives is its own (the Fire one's heat).
 */
export function conPuestos(tipo: string): boolean {
  const e = edificio(tipo);
  return !!e?.produce && !e.nucleo;
}
