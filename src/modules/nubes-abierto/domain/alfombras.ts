import { OUT_HIGH_M } from "../../sanctuary-one/data/alfombras";
import type { Waypoint } from "../../sanctuary-one/domain/motion";
import { LLEGADA, NODOS, PARADA_ISLA, PARADA_PRADERA, giroDe } from "../data/nubes-abierto";

/**
 * LAS ALFOMBRAS DE LAS NUBES (docs/design/nubes-abierto.md «Las alfombras»), puro: una parada en cada isla, ante su edificio, y
 * otra en la pradera donde se llega. De cada una se vuela a cualquiera de las demás, en un arco que no toca nada.
 */
export interface Parada {
  /** Its building's, or `llegada`. */
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** The way its carpets leave: an island's, out over its edge, to the territory. */
  readonly sale: { readonly x: number; readonly z: number };
}

/** All the stops; the prairie's stands on the relief (`suelo`), over the highest under its corners. */
export function paradas(suelo: (x: number, z: number) => number | undefined): readonly Parada[] {
  const p = PARADA_PRADERA;
  return [
    { id: "llegada", nombre: "La pradera", desc: "En medio del territorio, donde se llega", x: p.x, y: Math.max(...[[0, 0], [2.2, 3.8], [-2.2, 3.8], [2.2, -3.8], [-2.2, -3.8]].map(([i, j]) => suelo(p.x + i!, p.z + j!) ?? 0)), z: p.z, sale: { x: LLEGADA.x > p.x ? 1 : -1, z: 0 } },
    ...NODOS.map((n): Parada => {
      const g = giroDe(n);
      const [c, s] = [Math.cos(g), Math.sin(g)];
      const q = PARADA_ISLA[n.id]!;
      return { id: n.id, nombre: n.nombre, desc: n.desc, x: n.x + q.x * c + q.z * s, y: n.y + q.y, z: n.z - q.x * s + q.z * c, sale: { x: s, z: c } };
    }),
  ];
}

/** Their cruise is faster than a building's carpets' (these go from 600 m to 2,300). Ours. */
export const VUELO_ALFOMBRA = { cruise: 48, accel: 7, start: 2, turn: 14 } as const;
const PASOS = 48;
/** How high over a stop its way goes up, m: from an island, and from the ground where one arrives. */
export const SUBE_ALFOMBRA = { isla: 62, llegada: 330 } as const;
/** The way from a stop to another: up and out over its edge, across, and down the same: one smooth arc, in world metres. */
export function rutaAlfombra(a: Parada, b: Parada, sube: { readonly isla: number; readonly llegada: number } = SUBE_ALFOMBRA): readonly Waypoint[] {
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  // (From an island, out and up; from the prairie, above all up, over its trees.)
  const mango = (p: Parada): { readonly x: number; readonly y: number; readonly z: number } => {
    const isla = p.id !== "llegada";
    const fuera = isla ? Math.min(0.2 * d, 190) : 0;
    return { x: p.x + p.sale.x * fuera, y: p.y + (isla ? sube.isla : sube.llegada), z: p.z + p.sale.z * fuera };
  };
  const ps = [{ ...a, y: a.y + OUT_HIGH_M }, mango(a), mango(b), { ...b, y: b.y + OUT_HIGH_M }];
  const arco = Array.from({ length: PASOS + 1 }, (_, i): Waypoint => {
    const t = i / PASOS;
    const w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    const en = (e: "x" | "y" | "z"): number => ps.reduce((s, p, k) => s + p[e] * w[k]!, 0);
    return { x: en("x"), y: en("y"), z: en("z"), fly: true };
  });
  return [{ x: a.x, y: a.y, z: a.z }, ...arco, { x: b.x, y: b.y, z: b.z, fly: true }];
}
