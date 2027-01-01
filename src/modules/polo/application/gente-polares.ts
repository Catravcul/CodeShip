import type { Corro } from "@modules/personajes/domain/corros";
import { COLOSAL_POLAR, edificiosPolares } from "../data/polares";
import { enCharca, icebergEn, lugar, suelo } from "../domain/hielo";

/** Where she arrives: the edge of the pack ice, looking over the strait. */
export const LLEGADA_POLARES = { x: -170, z: 210 } as const;

/** A named deck of a polar building, as a place to gather: round its carpet station. */
function cubierta(area: string, donde: string, hace: Corro["hace"], r = 16): Corro {
  const e = edificiosPolares().estaciones.find((s) => s.area === area);
  if (!e) throw new Error(`sin cubierta ${area}`);
  return { id: area, donde, x: e.x - e.out.x * r * 0.6, z: e.z - e.out.z * r * 0.6, y: e.y, r, hace };
}

let corros: readonly Corro[] | undefined;
/** Where the humans of the Terreno Polar gather in each part of the day (reglas.md §6.6): its six buildings and its ice. */
export function corrosPolares(): readonly Corro[] {
  return (corros ??= [
    { id: "banquisa", donde: "en el borde de la banquisa", x: LLEGADA_POLARES.x - 6, z: LLEGADA_POLARES.z + 6, r: 24, hace: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "mirar", comida: "comer", libre: "meditar" } },
    { id: COLOSAL_POLAR.area, donde: "en el témpano del Comandante Solar", x: COLOSAL_POLAR.x, z: COLOSAL_POLAR.z + 50, y: edificiosPolares().estaciones.find((s) => s.area === COLOSAL_POLAR.area)!.y, r: 16, hace: { entrenamiento: "asana", tareas: "mirar", libre: "asana" } },
    cubierta("residencias:cubierta", "en la Residencia Polar", { dormir: "dormir", libre: "meditar" }, 24),
    cubierta("residencias:muelle", "en el muelle de la Residencia Polar", { dormir: "dormir", libre: "mirar" }, 20),
    cubierta("convivencia:cubierta", "en el Centro de Convivencia Polar", { dormir: "dormir", desayuno: "comer", comida: "comer", libre: "mirar" }, 24),
    cubierta("convivencia:muelle", "en el muelle del Centro de Convivencia", { desayuno: "comer", comida: "comer" }, 20),
    cubierta("entrenamiento:dojo-ring", "en el dojo del Centro de Entrenamiento Polar", { entrenamiento: "lucha" }),
    cubierta("entrenamiento:fuerza-calistenia-vestuarios", "en la sala de fuerza del Centro de Entrenamiento Polar", { entrenamiento: "fuerza" }),
    cubierta("ciencias:cubierta", "en el Centro de Ciencias Polar", { tareas: "estudiar" }, 24),
    cubierta("cultivo:cubierta", "en el Centro de Cultivo Polar", { tareas: "estudiar" }, 24),
    cubierta("maestro:cubierta", "en el Edificio Maestro Polar", { tareas: "meditar", libre: "estudiar" }, 24),
  ]);
}

/** Half a person and a little: this much floor round their feet, m. */
const MARGEN_M = 0.6;
/** Nobody stands under something this near over their head, m. */
const CABEZA_M = 2.2;

/** Where one can stand in the Terreno Polar: on the deck of the corro, clear overhead, or on the pack ice. */
export function pisaPolares(x: number, z: number, c: Corro): number | undefined {
  if (c.y === undefined) return lugar(x, z) === "banquisa" && !enCharca(x, z) && !icebergEn(x, z) ? suelo(x, z, { charcasLiquidas: false }) : undefined;
  const { floors, waters, solids } = edificiosPolares().world;
  const y = c.y;
  const enDeck = (px: number, pz: number): boolean => floors.some((f) => f.area === c.id && Math.abs(f.y - y) < 0.05 && px >= f.x0 && px <= f.x1 && pz >= f.z0 && pz <= f.z1);
  if (![[0, 0], [MARGEN_M, 0], [-MARGEN_M, 0], [0, MARGEN_M], [0, -MARGEN_M]].every(([dx, dz]) => enDeck(x + dx!, z + dz!))) return undefined;
  const sobre = (q: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number }): boolean => x > q.x0 - MARGEN_M && x < q.x1 + MARGEN_M && z > q.z0 - MARGEN_M && z < q.z1 + MARGEN_M;
  if (floors.some((f) => f.y > y + 0.05 && f.y < y + CABEZA_M && sobre(f))) return undefined;
  if (solids.some((s) => s.y0 < y + CABEZA_M && s.y1 > y + 0.05 && sobre(s)) || waters.some((w) => w.yTop > y && w.yBottom < y && sobre(w))) return undefined;
  return y;
}
