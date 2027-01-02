import type { Corro, Pisa } from "@modules/personajes/domain/corros";
import { CLAROS_TIERRA, LLEGADA_TIERRA, NODOS_TIERRA, PLAZA, type NodoTierra } from "../data/earth-medium";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { agua, altura, alturaIsla } from "../domain/terreno";

/**
 * DÓNDE ESTÁ LA GENTE DE EARTH MEDIO en cada parte del día (docs/design/earth-medium.md «Su gente»; reglas.md §6.6: todos los
 * humanos, en todos los santuarios): en los claros del terreno y en las plazas de cuatro edificios.
 */
export const LLEGADA_GENTE = LLEGADA_TIERRA;

/** A point of an island's own metres, in the world: its building looks to +z, turned to the middle of the sanctuary. */
export function enIsla(n: NodoTierra, x: number, z: number): { readonly x: number; readonly z: number } {
  const g = giroDe(n);
  return { x: n.x + x * Math.cos(g) + z * Math.sin(g), z: n.z - x * Math.sin(g) + z * Math.cos(g) };
}
const HACE: Readonly<Record<(typeof CLAROS_TIERRA)[number]["id"], Corro["hace"]>> = {
  llegada: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "estudiar", comida: "comer", libre: "mirar" },
  laguna: { desayuno: "comer", entrenamiento: "asana", tareas: "mirar", comida: "comer", libre: "meditar" },
  bosque: { dormir: "dormir", entrenamiento: "fuerza", tareas: "estudiar", comida: "comer", libre: "asana" },
  lomas: { entrenamiento: "lucha", tareas: "estudiar", libre: "mirar" },
};
const PLAZAS: Readonly<Record<string, { readonly sitio: string; readonly hace: Corro["hace"] }>> = {
  maestro: { sitio: "la plaza del Edificio Maestro", hace: { dormir: "meditar", desayuno: "comer", tareas: "estudiar", libre: "meditar" } },
  residencias: { sitio: "la plaza de las Residencias", hace: { dormir: "dormir", desayuno: "comer", comida: "comer", libre: "mirar" } },
  entrenamiento: { sitio: "el patio del Centro de Entrenamiento", hace: { entrenamiento: "lucha", tareas: "fuerza" } },
  convivencia: { sitio: "la plaza de Artes y Cultura", hace: { tareas: "estudiar", comida: "comer", libre: "asana" } },
};
export const CORROS_TIERRA: readonly Corro[] = [
  ...CLAROS_TIERRA.map((c): Corro => ({ ...c, hace: HACE[c.id] })),
  ...NODOS_TIERRA.filter((n) => PLAZAS[n.id]).map((n): Corro => ({ id: n.id, ...PLAZAS[n.id]!, ...enIsla(n, PLAZA.x, PLAZA.z), y: alturaIsla(n), r: PLAZA.r - 2 })),
];

/** Where one can stand: on a plaza, its ground; on the land, dry and nearly level. */
export const pisaTierra: Pisa = (x, z, c) => {
  if (c.y !== undefined) return c.y;
  const y = altura(x, z);
  return agua(x, z, y) === undefined && Math.abs(altura(x + 1, z) - y) < 0.6 && Math.abs(altura(x, z + 1) - y) < 0.6 ? y : undefined;
};
