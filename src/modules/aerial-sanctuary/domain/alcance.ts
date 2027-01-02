/**
 * HOW FAR A MACHINE IS REACHED IN 3D (T105, T113). A gate of the 2's ship is reached swimming or flying from `reachM`:
 * T105 measured it from one point 20–32 m in the water in front of the gate, so at the rock round the gate itself,
 * a few metres to one side, the orange button did not show (Berón 2026-12-14: «acabo de encontrar la compuerta… pero no
 * veo que se muestre ningún botón para entrar»). With `reachAxis` (the gate on the wall), the reach is measured to the
 * whole stretch from the machine to the gate: a capsule that takes in the gate, the rock round it and the water in front.
 */
export interface Alcanzable {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly reachM?: number;
  readonly reachAxis?: { readonly x: number; readonly y: number; readonly z: number };
}

type P = { readonly x: number; readonly y: number; readonly z: number };

/** Distance from `p` to the machine: to its point, or to the stretch from its point to its axis's end. */
export function distanciaAlcance(m: Alcanzable, p: P): number {
  const b = m.reachAxis;
  if (!b) return Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z);
  const d = { x: b.x - m.x, y: b.y - m.y, z: b.z - m.z };
  const l2 = d.x * d.x + d.y * d.y + d.z * d.z;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((p.x - m.x) * d.x + (p.y - m.y) * d.y + (p.z - m.z) * d.z) / l2)) : 0;
  return Math.hypot(p.x - (m.x + d.x * t), p.y - (m.y + d.y * t), p.z - (m.z + d.z * t));
}

/** Whether a machine reached in 3D (`reachM`) is within reach of `p`. */
export const alcanza = (m: Alcanzable, p: P): boolean => m.reachM !== undefined && distanciaAlcance(m, p) <= m.reachM;
