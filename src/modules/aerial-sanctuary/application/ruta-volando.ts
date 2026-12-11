import type { WayPoint } from "../domain/route";
import { caminoDeVuelo, type Burbuja, type Recinto } from "../domain/vuelo-esferas";

/**
 * A WAY WALKED AND FLOWN (D42, D43, T51): sanctuary 3's hall has no carpets; between two places one flies from and lands
 * on (`WayPoint.fly`: a floor's landing in its sphere, a tunnel's edge, a cedar's root) everyone flies, straight: through the water
 * of the ship and its bubbles of air (D59, D60; domain/vuelo-esferas.ts). The way's points as steps, each flown one marked.
 */
export interface PasoRuta {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly fly?: boolean;
}

export function pasosConVuelo(way: readonly WayPoint[], bs: readonly Burbuja[], R?: Recinto): PasoRuta[] {
  const out: PasoRuta[] = [];
  way.forEach((p, i) => {
    const prev = way[i - 1];
    if (prev && ((prev.fly && p.fly) || (prev.carpet && p.carpet))) {
      for (const q of caminoDeVuelo(prev, p, bs, R).slice(1)) out.push({ x: q.x, y: q.y, z: q.z, fly: true });
    } else out.push({ x: p.x, y: p.y, z: p.z });
  });
  return out;
}
