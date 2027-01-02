import type { MedioAnimal } from "@modules/fauna/domain/especie-en-escena";
import { CLAROS_TIERRA, COMANDANTE_TIERRA, LLEGADA_TIERRA, NODOS_TIERRA, PARADA_LLANURA } from "../data/earth-medium";
import { troncosDe } from "../data/troncos";
import { agua, hacia, laguna } from "../domain/terreno";
import { enIsla } from "./gente";

export interface SueloTierra {
  suelo(x: number, z: number): number | undefined;
}
/** The trees that hold the islands, as they stand on the land. */
const PILARES = NODOS_TIERRA.flatMap((n) => troncosDe(n.id).map(([x, z, r]) => ({ ...enIsla(n, x, z), r })));
/** Whether a point is in one of those trees, or nearer than `m` to it. */
export const enPilar = (x: number, z: number, m: number): boolean => PILARES.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + m);
/** As deep as the champsosaur stands, m. */
const VADEA_M = 1.5;

/** Whether an animal can be at a point: dry level ground with nothing in the way, and not among people; or the shallows. */
export function habitaTierra(malla: SueloTierra, libre: (x: number, z: number) => boolean): (medio: MedioAnimal, x: number, z: number) => boolean {
  return (medio, x, z) => {
    const y = malla.suelo(x, z);
    if (y === undefined || hacia(x, z) > 0.93 || !libre(x, z)) return false;
    if (CLAROS_TIERRA.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 4) || Math.hypot(x - LLEGADA_TIERRA.x, z - LLEGADA_TIERRA.z) < 14 || Math.hypot(x - PARADA_LLANURA.x, z - PARADA_LLANURA.z) < 10) return false;
    if (Math.max(Math.abs((malla.suelo(x + 2, z) ?? 999) - y), Math.abs((malla.suelo(x, z + 2) ?? 999) - y)) > 1.4) return false;
    if (enPilar(x, z, 3) || Math.hypot(x - COMANDANTE_TIERRA.x, z - COMANDANTE_TIERRA.z) < COMANDANTE_TIERRA.r + 8) return false;
    const w = agua(x, z, y);
    return medio === "orilla" ? (w === undefined ? laguna(x, z).e < 1.3 : w - y < VADEA_M) : w === undefined;
  };
}
