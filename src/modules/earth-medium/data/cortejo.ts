import { cabezaNivelada, type Cabeza, type Puesto } from "@modules/insignias/domain/cortejo";

/**
 * The six insignias of earth medio: the Amazon's, whose place it takes (insignias.ts `selva`), as the clouds took the kingdom's.
 * They go round over the middle of the sanctuary, over its towers: its guardian walks far outside, past the fog, and by its head nobody would see them.
 */
const RADIO = 340;
const VUELTA_S = 420;
export const CORTEJO_TIERRA: { readonly tope: number; readonly puestos: readonly Puesto[] } = {
  tope: 120,
  puestos: Array.from({ length: 6 }, (_, i) => ({ delante: RADIO * Math.cos((i * Math.PI) / 3), izquierda: RADIO * Math.sin((i * Math.PI) / 3), arriba: i % 2 ? 40 : 0 })),
};
/** What they turn round, as others turn round their guardian's head: it stays in its place and turns once in `VUELTA_S`. */
export const centroTierra = (t: number): Cabeza => {
  const a = (t / VUELTA_S) * Math.PI * 2;
  return cabezaNivelada({ x: 0, y: 290, z: 0, r: 0 }, { x: Math.sin(a), y: 0, z: Math.cos(a) });
};
