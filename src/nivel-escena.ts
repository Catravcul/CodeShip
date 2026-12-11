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
