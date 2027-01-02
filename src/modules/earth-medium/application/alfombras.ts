import type { Parada } from "@modules/nubes-abierto/domain/alfombras";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { NODOS_TIERRA, PARADA_LLANURA, SUELO_ISLA } from "../data/earth-medium";
import { alturaIsla } from "../domain/terreno";
import { enIsla } from "./gente";

/** The carpets of earth medium (docs/design/earth-medium.md «Cómo se mueve uno»): a stop on each island, and the plain's; `suelo`, its ground. */
export function paradasTierra(suelo: (x: number, z: number) => number | undefined): readonly Parada[] {
  const p = PARADA_LLANURA;
  return [
    { id: "llegada", nombre: "La llanura de helechos", desc: "Donde se llega, junto al río", x: p.x, y: Math.max(...[[0, 0], [2.2, 3.8], [-2.2, 3.8], [2.2, -3.8], [-2.2, -3.8]].map(([i, j]) => suelo(p.x + i!, p.z + j!) ?? 0)), z: p.z, sale: { x: -1, z: 0 } },
    ...NODOS_TIERRA.map((n): Parada => {
      const g = giroDe(n);
      const q = SUELO_ISLA[n.id]!.parada;
      return { id: n.id, nombre: n.nombre, desc: n.desc, ...enIsla(n, q.x, q.z), y: alturaIsla(n) + q.y, sale: { x: Math.sin(g), z: Math.cos(g) } };
    }),
  ];
}
/** How high their ways go up, m: over the tallest trees and most of the towers. */
export const SUBE_TIERRA = { isla: 135, llegada: 330 } as const;
