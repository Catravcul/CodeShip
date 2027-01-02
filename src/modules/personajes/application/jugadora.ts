import { FRASES_NEUTRAS } from "../data/frases-neutras";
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

const NEUTRA = new Map(FRASES_NEUTRAS);
const DE_ELLA = new RegExp(FRASES_NEUTRAS.map(([f]) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");

/**
 * A text of the game as it is said to whom is played (docs/design/creador-personajes.md §3): the missions and lessons are
 * written for Doménica; for the player's own character, with that name and with no phrase in the feminine
 * (data/frases-neutras.ts). A name that already holds hers is left alone, so that naming twice changes nothing.
 */
export function conNombre(texto: string): string {
  if (!propia) return texto;
  const n = propia.nombre;
  const neutro = texto.replace(DE_ELLA, (f) => NEUTRA.get(f) ?? f);
  return n.includes(DOMENICA) ? neutro : neutro.replaceAll(DOMENICA, () => n);
}
