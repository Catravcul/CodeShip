import { PASO_MAXIMO, TRABAJO, conPuestos } from "../data/trabajo";

/**
 * The rules of the work inside the buildings (data/trabajo.ts): how many posts a producer has, what each worker's level
 * weighs, and the share of its full yield a building gives with those inside. Pure: the match says who is inside.
 */

/** At its last step a building runs by itself: nobody inside, and all it would give with every post taken. */
export const automatico = (paso = 1): boolean => paso >= PASO_MAXIMO;

/** The posts of that building at that step: none where nobody works (it does not produce, or it runs by itself). */
export const puestosDe = (tipo: string, paso = 1): number => (conPuestos(tipo) && !automatico(paso) ? TRABAJO.puestos[paso - 1]! : 0);

/** What a worker of that level counts for, in times one of the first. */
export const pesoTrabajo = (nivel: number): number => 1 + TRABAJO.porNivel * (nivel - 1);

/**
 * The share of what its step gives that a building yields with those inside (their levels): nothing with nobody, all of
 * it with every post taken by people of the first level, more with people of more level. 1 where nobody works.
 */
export function rendimiento(tipo: string, paso: number | undefined, niveles: readonly number[]): number {
  const n = puestosDe(tipo, paso);
  if (!n) return 1;
  return niveles.slice(0, n).reduce((s, v) => s + pesoTrabajo(v), 0) / n;
}
