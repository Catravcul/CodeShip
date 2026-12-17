import { PASO_WENDIGO } from "@modules/sanctuary-one/domain/wendigo";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";

/**
 * EL GUARDIÁN EN EL POLO (Berón 2026-12-17 17:34: «en el polo agrega al guardián»): el Wendigo del 1 (el que recibe al
 * cerdo en el glaciar: sanctuary-one/data/guardian-emblema.ts), el mismo cuerpo y la misma escala de guardián
 * (×776: ~3,6 km de alto). En el polo no cabe dentro: anda su ronda fuera de la ventisca, sus pies en el mar y en el
 * casquete de Austfonna, y vuela con el grimorio de la magnate como en el glaciar; desde el hielo se ve alzarse tras la
 * nieve. En su leyenda «llega con la ventisca»: aquí la ventisca es su borde. Nuestro (ficción): su ronda.
 */
export const RONDA_POLO = { x: LIMITE_POLO.centro.x, z: LIMITE_POLO.centro.z, r: 1150 } as const;

/** Where it stands at its guard's clock t (s), anticlockwise at its own pace, and where it faces (rad, from +z towards +x). */
export function dondeGuardianPolo(t: number): { readonly x: number; readonly z: number; readonly rumbo: number } {
  const a = (PASO_WENDIGO * t) / RONDA_POLO.r;
  return { x: RONDA_POLO.x + Math.cos(a) * RONDA_POLO.r, z: RONDA_POLO.z + Math.sin(a) * RONDA_POLO.r, rumbo: Math.atan2(-Math.sin(a), Math.cos(a)) };
}
