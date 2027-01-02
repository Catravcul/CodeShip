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

/** Their id may go to the next one made: whoever was chosen for the free mode goes with them. */
export function borraPersonaje(id: string): boolean {
  const era = personajeLibre()?.id === id;
  const ok = escribe(personajesGuardados().filter((p) => p.id !== id));
  if (ok && era) eligePersonajeLibre(undefined);
  return ok;
}

/** Whom the player chose for the free mode; none, Doménica. */
const CLAVE_LIBRE = "codeship.personaje-libre";

export function personajeLibre(): PersonajeGuardado | undefined {
  try {
    const id = localStorage.getItem(CLAVE_LIBRE);
    return id ? personajesGuardados().find((p) => p.id === id) : undefined;
  } catch {
    return undefined;
  }
}

export function eligePersonajeLibre(id: string | undefined): void {
  try {
    if (id) localStorage.setItem(CLAVE_LIBRE, id);
    else localStorage.removeItem(CLAVE_LIBRE);
  } catch {
    /* private mode: Doménica */
  }
}
