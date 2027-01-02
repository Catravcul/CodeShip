import { NIVELES, edificio } from "../data/ejercito";
import { formacionDe } from "../data/heroes";
import { INVESTIGACIONES } from "../data/investigaciones";
import { TERMINAL } from "../data/turismo";
import { ATENCION, PASO_MAXIMO, TRABAJO, conPuestos } from "../data/trabajo";

/**
 * The rules of the work inside the buildings (data/trabajo.ts): how many posts a producer has, what each worker's level
 * weighs, and the share of its full yield a building gives with those inside. Pure: the match says who is inside.
 */

/** At its last step a building runs by itself: nobody inside, and all it would give with every post taken. */
export const automatico = (paso = 1): boolean => paso >= PASO_MAXIMO;

/**
 * The posts of that building at that step: a producer's (more at each step), one for whoever attends any other, and none
 * once it runs by itself. `paso`: its step; the main building's, which is not enlarged, is its tier.
 */
export const puestosDe = (tipo: string, paso = 1): number => (!edificio(tipo) || automatico(paso) ? 0 : conPuestos(tipo) ? TRABAJO.puestos[paso - 1]! : TRABAJO.encargados);

/**
 * Whether that building is attended (Berón 2026-12-31 14:03): someone works inside, or it runs by itself. Without it, it
 * researches nothing and calls nobody in.
 */
export const atendido = (paso: number | undefined, dentro: number): boolean => automatico(paso) || dentro > 0;

/** Which of those things (`ATENCION`) whoever attends that building does: its researches, receiving who is called from it, its classes. */
export function atencionDe(tipo: string): readonly (typeof ATENCION)[number][] {
  const hace = [INVESTIGACIONES.some((i) => i.edificio === tipo), NIVELES.some((n) => n.edificio === tipo) || !!edificio(tipo)?.nucleo, tipo === TERMINAL.edificio, formacionDe(tipo).length > 0];
  return ATENCION.filter((_, i) => hace[i]);
}

/** What a worker of that level counts for, in times one of the first. */
export const pesoTrabajo = (nivel: number): number => 1 + TRABAJO.porNivel * (nivel - 1);

/**
 * The share of what its step gives that a producer yields with those inside (their levels): nothing with nobody, all of
 * it with every post taken by people of the first level, more with people of more level. 1 where it does not go with
 * who is inside (what a colossal commander gives is its own).
 */
export function rendimiento(tipo: string, paso: number | undefined, niveles: readonly number[]): number {
  const n = conPuestos(tipo) ? puestosDe(tipo, paso) : 0;
  if (!n) return 1;
  return niveles.slice(0, n).reduce((s, v) => s + pesoTrabajo(v), 0) / n;
}
