import { conPersonaje, leePersonajes, type PersonajeGuardado } from "@modules/personajes/domain/guardados";

/** The player's own characters, in this browser (docs/design/creador-personajes.md). */
const CLAVE = "codeship.personajes";

export function personajesGuardados(): readonly PersonajeGuardado[] {
  try {
    return leePersonajes(localStorage.getItem(CLAVE));
  } catch {
    return [];
  }
}

function escribe(l: readonly PersonajeGuardado[]): boolean {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(l));
    return true;
  } catch {
    return false; // private mode, or no room left
  }
}

/** False when it could not be kept: no room for one more, or a browser that keeps nothing. */
export function guardaPersonaje(p: PersonajeGuardado): boolean {
  const l = personajesGuardados();
  const con = conPersonaje(l, p);
  return con !== l && escribe(con);
}

export const borraPersonaje = (id: string): boolean => escribe(personajesGuardados().filter((p) => p.id !== id));
