import type { Corro } from "@modules/personajes/domain/corros";
import { SELVA } from "../data/mamiraua";
import { SECCIONES } from "../domain/secciones";
import { alturaSuelo, bosque, canalX } from "../domain/varzea";

const S = (id: string) => SECCIONES.find((s) => s.id === id)!;
/** Where she arrives: the path along the levee. */
export const LLEGADA_SELVA = { x: canalX(-150) - 70, z: -150 } as const;

/** Where the humans of the selva gather in each part of the day (reglas.md §6.6), each in one of its sections. */
export const CORROS_SELVA: readonly Corro[] = [
  { id: "restinga", donde: "en la restinga, junto a la casa flotante", x: LLEGADA_SELVA.x + 12, z: LLEGADA_SELVA.z, r: 26, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "asana", tareas: "estudiar", comida: "comer", libre: "meditar" } },
  { id: "sumauma", donde: "en el bosque alto de la sumaúma", x: S("sumauma").x, z: S("sumauma").z, r: 30, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "fuerza", tareas: "mirar", comida: "comer", libre: "meditar" } },
  { id: "playa", donde: "en la playa de la charapa", x: S("praia").x, z: S("praia").z, r: 30, hace: { dormir: "dormir", desayuno: "asana", entrenamiento: "lucha", tareas: "mirar", comida: "comer", libre: "asana" } },
  { id: "lago", donde: "en la orilla del lago", x: SELVA.lago.x, z: SELVA.lago.z - SELVA.lago.r - 16, r: 24, hace: { entrenamiento: "asana", tareas: "estudiar", libre: "mirar" } },
];

let arboles: readonly { readonly x: number; readonly z: number; readonly alto: number }[] | undefined;
/** The ground where one can stand in the selva: dry, and clear of the trunks (the kapok's buttresses most of all). */
export function pisaSelva(x: number, z: number): number | undefined {
  const y = alturaSuelo(x, z);
  if (y < 0.15) return undefined;
  arboles ??= bosque();
  return arboles.some((a) => Math.hypot(a.x - x, a.z - z) < 1.6 + a.alto * 0.03) ? undefined : y;
}
