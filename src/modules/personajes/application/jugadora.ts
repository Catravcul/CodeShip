import type { PersonajeGuardado } from "../domain/guardados";

/**
 * WHO IS PLAYED (Berón 2026-12-30: the character creator «serviría para jugar modo libre y guerras»;
 * docs/design/creador-personajes.md §3): Doménica, or in the free mode the character the player chose. boot.ts sets it
 * before any scene is loaded; the scenes only read it (adapters/three/jugadora.ts).
 */
export const DOMENICA = "Doménica";
let propia: PersonajeGuardado | undefined;

export function fijarJugadora(p: PersonajeGuardado | undefined): void {
  propia = p;
}
/** The player's own character being played; undefined, Doménica. */
export const jugadoraPropia = (): PersonajeGuardado | undefined => propia;
export const nombreJugadora = (): string => propia?.nombre ?? DOMENICA;

/**
 * A text of the game with the name of whom is played (docs/design/creador-personajes.md §3): the missions and lessons are
 * written with Doménica's. A name that already holds hers is left alone, so that naming twice changes nothing.
 */
export function conNombre(texto: string): string {
  const n = propia?.nombre;
  return !n || n.includes(DOMENICA) ? texto : texto.replaceAll(DOMENICA, () => n);
}
