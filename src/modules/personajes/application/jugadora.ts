import type { Personaje } from "../domain/receta";

/**
 * WHO IS PLAYED (Berón 2026-12-30: the character creator «serviría para jugar modo libre y guerras»;
 * docs/design/creador-personajes.md §3): Doménica, or in the free mode the character the player chose. boot.ts sets it
 * before any scene is loaded; the scenes only read it (adapters/three/jugadora.ts).
 */
export const DOMENICA = "Doménica";
let propia: Personaje | undefined;

export function fijarJugadora(p: Personaje | undefined): void {
  propia = p;
}
/** The player's own character being played; undefined, Doménica. */
export const jugadoraPropia = (): Personaje | undefined => propia;
export const nombreJugadora = (): string => propia?.nombre ?? DOMENICA;
