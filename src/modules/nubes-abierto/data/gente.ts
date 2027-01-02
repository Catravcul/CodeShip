import type { Activity } from "../../sanctuary-one/domain/motion";
import { LLEGADA } from "./nubes-abierto";

/**
 * DÓNDE ESTÁ LA GENTE EN LAS NUBES (docs/design/nubes-abierto.md «Su gente»; Berón 2027-01-01: los humanos que tenemos, en
 * todos los santuarios), a cada parte de la jornada: en las islas, lo suyo de cada edificio; en la isla colosal, el campo. Siempre hay
 * alguien en la pradera, donde ella llega. El reparto es nuestro.
 */
export type HaceNubes = "asana" | "meditar" | "fuerza" | "lucha" | "estudiar" | "comer" | "trabajar" | "charlar" | "mirar";
/** A spot of the colossal island: about where its people stand, in a ring. */
export const CAMPO = {
  llegada: { sitio: "la pradera", x: LLEGADA.x + 5, z: LLEGADA.z - 17 },
  corro: { sitio: "la pradera", x: LLEGADA.x - 14, z: LLEGADA.z - 30 },
  bosque: { sitio: "el bosque de niebla", x: -545, z: -70 },
  laguna: { sitio: "la orilla de la laguna", x: 120, z: 300 },
  farallones: { sitio: "los farallones", x: 575, z: -60 },
  meseta: { sitio: "la meseta", x: 120, z: -480 },
} as const;
export type CampoId = keyof typeof CAMPO;

/** A group: where (an island by its building, or a spot of the field), how many and what they do. */
export interface Grupo {
  readonly en: string;
  readonly campo?: CampoId;
  readonly n: number;
  readonly hace: readonly HaceNubes[];
}
const isla = (en: string, n: number, ...hace: HaceNubes[]): Grupo => ({ en, n, hace });
const campo = (c: CampoId, n: number, ...hace: HaceNubes[]): Grupo => ({ en: c, campo: c, n, hace });

/** Who goes where, by part of the day, for 33 (more go round again). Asleep, each in their room: not seen. */
export const JORNADA_NUBES: Readonly<Record<Exclude<Activity, "dormir">, readonly Grupo[]>> = {
  desayuno: [campo("corro", 6, "comer"), isla("alimentacion", 17, "comer", "comer", "charlar"), isla("residencias", 10, "comer", "charlar")],
  entrenamiento: [campo("corro", 8, "asana"), isla("entrenamiento", 17, "fuerza", "lucha", "fuerza"), isla("convivencia", 8, "asana")],
  tareas: [
    campo("llegada", 4, "charlar", "trabajar", "estudiar"), campo("bosque", 1, "trabajar"), campo("laguna", 2, "trabajar", "estudiar"), campo("farallones", 1, "mirar"), campo("meseta", 2, "trabajar"),
    isla("maestro", 2, "estudiar", "charlar"), isla("residencias", 2, "trabajar"), isla("alimentacion", 3, "trabajar"), isla("huerto", 2, "trabajar", "mirar"), isla("taller", 2, "trabajar"),
    isla("hidrica", 2, "trabajar", "mirar"), isla("ciencias", 3, "estudiar", "trabajar"), isla("hospital", 3, "trabajar", "charlar"), isla("convivencia", 2, "charlar"), isla("entrenamiento", 2, "lucha", "fuerza"),
  ],
  comida: [campo("corro", 7, "comer", "comer", "charlar"), isla("alimentacion", 18, "comer", "comer", "charlar"), isla("residencias", 8, "comer", "charlar")],
  libre: [campo("llegada", 5, "charlar", "meditar"), campo("laguna", 4, "mirar", "meditar"), isla("residencias", 14, "charlar", "mirar", "charlar"), isla("convivencia", 10, "charlar", "meditar", "mirar")],
};

/** The `i`-th one's group, their place in it and what they do; each day they go round. */
export function grupoDe(act: Exclude<Activity, "dormir">, i: number, dia: number): { readonly g: Grupo; readonly k: number; readonly hace: HaceNubes } {
  const gs = JORNADA_NUBES[act];
  let k = (i + dia * 5) % gs.reduce((a, g) => a + g.n, 0);
  for (const g of gs) {
    if (k < g.n) return { g, k, hace: g.hace[k % g.hace.length]! };
    k -= g.n;
  }
  throw new Error("sin grupo");
}
/** It is always day here: the workday goes from breakfast to the end of the free time and round again. */
export const [ABRE_H, CIERRA_H] = [7, 22];
