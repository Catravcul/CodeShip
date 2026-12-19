/**
 * R9 (Berón 2026-12-17 11:25: «el nuevo guardián sería quien recoge al emblema, se supone que debemos poder hacer cambios
 * fáciles entre emblemas y guardianes»): the guardians the 1's emblem can have, and WHICH ONE RECEIVES IT. To swap back,
 * change `GUARDIAN_DE_EMBLEMA_S1` (one line): the guard (fauna/application/guardias.ts), the scene's guardian
 * (adapters/three/guardian-s1.ts), the census and the tests all follow it.
 */
export const GUARDIANES_S1 = {
  wendigo: { id: "protector:wendigo", nombre: "El Wendigo (guardián)", especie: "wendigo" },
  anaconda: { id: "protector:anaconda", nombre: "La anaconda (protectora)", especie: "anaconda" },
} as const;
export type GuardianS1Id = keyof typeof GUARDIANES_S1;
/**
 * The guardian that receives the pig at its birth and takes it along on its guard: the anaconda (Berón 2026-12-17 21:03:
 * the Wendigo stops being a giant and becomes a 3 m hero, data/wendigo.ts HEROE_WENDIGO; R9 had it here from 11:25).
 */
export const GUARDIAN_DE_EMBLEMA_S1: GuardianS1Id = "anaconda";
