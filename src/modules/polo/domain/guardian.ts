import { HEROE_WENDIGO } from "@modules/sanctuary-one/data/wendigo";

/**
 * EL WENDIGO EN EL POLO, AHORA HÉROE (Berón 2026-12-17 21:03: «el wendigo dejará de ser un gigante y pasará a ser 3 m de
 * alto y pasa a ser héroe»; antes, 17:34, era el guardián del 1 a ~3,6 km fuera de la ventisca). Anda su ronda corta en la
 * banquisa, junto a donde ella llega, y vuela bajo con el grimorio de la magnate. El guardián del polo (dracónico o
 * dinosaurio, docs/design/macrocosmos.md nivel 4) queda pendiente. Nuestro (ficción): su ronda.
 */
export const RONDA_POLO = { x: -150, z: 190, r: 18 } as const;

/** Where it stands at its clock t (s), anticlockwise at the hero's pace, and where it faces (rad, from +z towards +x). */
export function dondeGuardianPolo(t: number): { readonly x: number; readonly z: number; readonly rumbo: number } {
  const a = (HEROE_WENDIGO.pasoMs.value * t) / RONDA_POLO.r;
  return { x: RONDA_POLO.x + Math.cos(a) * RONDA_POLO.r, z: RONDA_POLO.z + Math.sin(a) * RONDA_POLO.r, rumbo: Math.atan2(-Math.sin(a), Math.cos(a)) };
}
