/**
 * Which escenario src/escena-suelta.ts plays (boot.ts fixes it before its `import()`), and the hand-off between escenarios
 * of a sanctuary by their own ways (out of the trench floor by its gate into the ship, from the savanna to the ice): the
 * page saves this under `ESCENARIO_KEY` and reloads; boot.ts starts that escenario at once. Light: boot.ts imports it.
 */
export type EscenaSuelta = "s1-sabana" | "s1-selva" | "s1-earth-medium" | "s1-polo-dragon" | "s1-terreno-polar" | "edificio-ring" | "s2-planta" | "s2-fondo" | "s3-nubes" | "s4-oasis";
export const ESCENARIO_KEY = "codeship.escenario";

/** Where to go: an escenario's id (levels/data/escenarios.ts), the game's slot and, in the 2's ship, its way point. */
export interface SaltoEscenario {
  readonly escenario: string;
  readonly slot?: string;
  readonly punto?: string;
}

let suelta: EscenaSuelta | undefined;
export function fijarEscenaSuelta(e: EscenaSuelta): void {
  suelta = e;
}
export const escenaSuelta = (): EscenaSuelta | undefined => suelta;

/** The story goes on in this escenario (from the Sun's star lake: the wake-up in the ring, Berón 2026-12-17). */
let historia = false;
export function fijarHistoria(on: boolean): void {
  historia = on;
}
export const enHistoria = (): boolean => historia;

/** Leaves for escenario `s` (saved for boot.ts) and reloads the page. */
export function saltarAEscenario(s: SaltoEscenario): void {
  try {
    sessionStorage.setItem(ESCENARIO_KEY, JSON.stringify(s));
  } catch {
    /* private mode: the start screen opens instead */
  }
  location.reload();
}
