/**
 * THE EMBLEM CREATURES' COMMON SCALE (D128, T99; Berón 2026-12-12: «la abeja, el emblema del 2 y el cerdo con un solo
 * factor de escala; cambiar uno cambia todos»). Shared by every sanctuary: the pig of the 1 (sanctuary-one/domain/
 * cerdo.ts `ESCALA`), the bee of the 3 (aerial-sanctuary/data/pupa-abeja.ts `PUPA_RULES.r`) and the horseshoe crab of
 * the 2 (aerial-sanctuary/domain/limulo.ts) are each this many times their real size, at every phase of their life.
 *
 * Ficción (D85, Berón 2026-12-11: «el cerdo al ser animal emblema se debe crear a escala con la anaconda»): the
 * anaconda's scale (her head as wide as the octopus' mantle, sanctuary-one/domain/anaconda.ts `escalaAnaconda`;
 * sanctuary-one/data/emblema.test.ts checks they agree), so the pig is 776 times a real one. Docs:
 * docs/design/emblemas-y-protectores.md.
 */
export const ESCALA_EMBLEMA = 776;

/** An emblem's size in the scene (m) for its real size `real` (m), at the common scale (or another, for the tests). */
export const tallaEmblema = (real: number, escala: number = ESCALA_EMBLEMA): number => real * escala;
