import { LEJOS_DE_JEFE_M, salvo, type Corro, type Pisa } from "@modules/personajes/domain/corros";
import { ARBOL, COLOSALES, ISLAS, MESETA, MIRADOR, REPISAS } from "../data/oasis";
import { suelo } from "../domain/caverna";
import { puestoJefe, seco } from "./sitios";

/** Where one arrives: on the ledge, the lake ahead and people between. */
export const LLEGADA_OASIS = { x: MIRADOR.x, z: MIRADOR.z - 16 } as const;

/** Where the humans of the oasis gather in each part of the day (reglas.md §6.6): the first places, by where one arrives. */
export const CORROS_OASIS: readonly Corro[] = [
  { id: "mirador", sitio: "el mirador", x: MIRADOR.x - 4, z: MIRADOR.z - 33, r: 34, hace: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "estudiar", comida: "comer", libre: "mirar" } },
  { id: "repisa-sur", sitio: "la repisa del sur, sobre el lago", x: REPISAS[0].x, z: REPISAS[0].z, r: 34, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "fuerza", tareas: "mirar", comida: "comer", libre: "asana" } },
  { id: "repisa-este", sitio: "la repisa al pie de las Residencias", x: REPISAS[1].x, z: REPISAS[1].z, r: 38, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "lucha", tareas: "estudiar", comida: "comer", libre: "meditar" } },
  { id: "arbol", sitio: "el claro del gran árbol violeta", x: ARBOL.x, z: ARBOL.z + 50, r: 40, hace: { dormir: "dormir", entrenamiento: "asana", tareas: "meditar", libre: "meditar" } },
  { id: "meseta", sitio: "la meseta de la cascada", x: MESETA.x, z: MESETA.z, r: 50, hace: { entrenamiento: "fuerza", tareas: "mirar", libre: "mirar" } },
  { id: "isla", sitio: "la isla de los árboles sombrilla", x: ISLAS[0].x, z: ISLAS[0].z, r: ISLAS[0].r, hace: { tareas: "estudiar", libre: "asana" } },
];

/** The ground where one can stand in the oasis: dry rock, near flat, and not on its final bosses. */
export const pisaOasis = COLOSALES.reduce<Pisa>((p, c) => salvo(p, puestoJefe(c.id), LEJOS_DE_JEFE_M), (x, z) => (seco(x, z) ? suelo(x, z) : undefined));
