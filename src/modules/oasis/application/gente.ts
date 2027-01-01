import type { Corro } from "@modules/personajes/domain/corros";
import { ARBOL, ISLAS, MESETA, MIRADOR, REPISAS } from "../data/oasis";
import { suelo } from "../domain/caverna";
import { seco } from "./sitios";

/** Where the humans of the oasis gather in each part of the day (reglas.md §6.6): the first places, by where one arrives. */
export const CORROS_OASIS: readonly Corro[] = [
  { id: "mirador", donde: "en el mirador", x: MIRADOR.x, z: MIRADOR.z, r: 34, hace: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "estudiar", comida: "comer", libre: "mirar" } },
  { id: "repisa-sur", donde: "en la repisa del sur, sobre el lago", x: REPISAS[0].x, z: REPISAS[0].z, r: 34, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "fuerza", tareas: "mirar", comida: "comer", libre: "asana" } },
  { id: "repisa-este", donde: "en la repisa al pie de las Residencias", x: REPISAS[1].x, z: REPISAS[1].z, r: 38, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "lucha", tareas: "estudiar", comida: "comer", libre: "meditar" } },
  { id: "arbol", donde: "bajo el gran árbol violeta", x: ARBOL.x, z: ARBOL.z + 50, r: 40, hace: { dormir: "dormir", entrenamiento: "asana", tareas: "meditar", libre: "meditar" } },
  { id: "meseta", donde: "en la meseta de la cascada", x: MESETA.x, z: MESETA.z, r: 50, hace: { entrenamiento: "fuerza", tareas: "mirar", libre: "mirar" } },
  { id: "isla", donde: "en la isla de los árboles sombrilla", x: ISLAS[0].x, z: ISLAS[0].z, r: ISLAS[0].r, hace: { tareas: "estudiar", libre: "asana" } },
];

/** The ground where one can stand in the oasis: dry rock, near flat. */
export const pisaOasis = (x: number, z: number): number | undefined => (seco(x, z) ? suelo(x, z) : undefined);
