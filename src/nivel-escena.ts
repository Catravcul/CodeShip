/**
 * WHICH SANCTUARY THE AERIAL SCENE PLAYS (D61, T61; Berón 2026-12-11: «esta nave se va a mover a sanctuary2 pues veo que
 * encaja mejor allí»): the same `aerial-sanctuary.ts` (never a copy) loads as level 3, the Santuario Aéreo (the islands,
 * outside), or as level 2, the Santuario Marino (the ship full of water: it starts inside it and sees neither the islands
 * nor the gates). boot.ts fixes it before the scene's dynamic import; the scene reads it once, as it loads.
 */
export type NivelEscena = 2 | 3;

let nivel: NivelEscena = 3;

/** The start screen chose this level (boot.ts, before `import("./aerial-sanctuary")`). */
export function fijarNivelEscena(n: NivelEscena): void {
  nivel = n;
}

/** The level the aerial scene plays: 2 (the ship) or 3 (the islands). */
export const nivelEscena = (): NivelEscena => nivel;

/**
 * Back in the 2's ship from an escenario behind one of its gates loaded on its own (src/escena-suelta.ts, boot.ts): the
 * way point she arrives at (in the water in front of the gate she came through), instead of the ship's start.
 */
let puntoNave: string | undefined;
export function fijarPuntoNave(p: string): void {
  puntoNave = p;
}
export const puntoNaveEscena = (): string | undefined => puntoNave;

/**
 * WHICH ZONE OF THE 3 (D110, T88; Berón 2026-12-12: «el reino de las nubes… y la isla bajo las nubes… Dos escenas»): the
 * same scene loads the kingdom of the clouds (~40 km: the floors, the bee) or the island (at sea level), like the level.
 * Passing the door (the sea of clouds) saves the game and loads the page again into the other zone (boot.ts reads
 * `ZONA_KEY`), arriving as it was passed: falling from above, flying up from below, or from the Mapa.
 */
export type ZonaEscena = "reino" | "isla";
export type LlegadaEscena = "cayendo" | "subiendo" | "mapa";
export const ZONA_KEY = "codeship.zona-s3";

let zona: ZonaEscena | undefined;
let llegada: LlegadaZonaEscena | undefined;
/** How she arrives through the door: how, the place (a way point) and, flying (D156, T118), over which x, z. */
export interface LlegadaZonaEscena {
  readonly como: LlegadaEscena;
  readonly punto?: string;
  readonly en?: { readonly x: number; readonly z: number };
}

/** boot.ts: the zone to load (and how she arrives), before `import("./aerial-sanctuary")`. */
export function fijarZonaEscena(z: ZonaEscena, l?: LlegadaZonaEscena): void {
  zona = z;
  llegada = l;
}
/** The zone fixed by the door, if any (else the saved game's, or her place's, or the kingdom: aerial-sanctuary.ts). */
export const zonaEscena = (): ZonaEscena | undefined => zona;
/** How she arrives through the door, if she came by it. */
export const llegadaEscena = (): LlegadaZonaEscena | undefined => llegada;
