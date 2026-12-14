import type { WalkWorld } from "../domain/walk";
import { CajasVuelo, type Caja } from "../domain/vuelo-cajas";
import type { Mecanismo } from "./molinos-arbol";
import { TREE } from "./facts";

/**
 * T121 (D158): WHAT A FLIGHT OF THE KINGDOM GOES ROUND (domain/vuelo-cajas.ts). The kingdom's walk world as boxes: its
 * solids (walls, furniture, the trunks' acrylic), its floors as slabs, each water trunk with its wall and each branch's water (a trunk is entered
 * through its doors, swimming, never flown through) and each molino's rotor as its disc (310 m across, on the trunk's
 * west face: data/molinos-arbol.ts). Not the void's floor (`reino:vacio`). Nuestro.
 */
export function cajasDelReino(w: WalkWorld, rotores: readonly Mecanismo[] = []): CajasVuelo {
  const wall = TREE.wall.value;
  const cajas: Caja[] = [
    ...w.solids,
    ...w.floors.filter((f) => f.area !== "reino:vacio").map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 0.5, y1: f.y })),
    ...w.waters.filter((q) => q.area.endsWith(":tronco") || q.area.includes(":rama-")).map((q) => ({ x0: q.x0 - wall, x1: q.x1 + wall, z0: q.z0 - wall, z1: q.z1 + wall, y0: q.yBottom, y1: q.yTop + 1 })),
    // The disc in the plane of its normal (the molinos' face west: a thin box across x).
    ...rotores.map((m) => ({ x0: m.hub.x - 3, x1: m.hub.x + 3, z0: m.hub.z - m.rotorR, z1: m.hub.z + m.rotorR, y0: m.hub.y - m.rotorR, y1: m.hub.y + m.rotorR })),
  ];
  return new CajasVuelo(cajas);
}
