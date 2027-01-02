/** The distance (m) from a point to a polyline on the plan (a river's middle). Pure. */
export function aLinea(ps: readonly { readonly x: number; readonly z: number }[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i + 1 < ps.length; i++) {
    const a = ps[i]!;
    const b = ps[i + 1]!;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - a.x - dx * k, z - a.z - dz * k));
  }
  return best;
}
