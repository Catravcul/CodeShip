import { ANILLO_ANACONDA, onLand } from "./site";
import { GLOBE } from "./globo";

/**
 * The middle sea's open ways (K9; out of banquisa.ts so the massif, macizo.ts, can keep off them too): the polynya
 * round the sphere's axis and the leads along the channels between the caps, in to the sphere (the anaconda's way, K2,
 * and the marine ones' to the trees, viajes.ts). Ours.
 */

/** The polynya's radius round the sphere's axis: its mouth on the sea plus open water round it, m. */
export const POLINIA = GLOBE.neckWide / 2 + 40;

/** The channels between the caps open to the ring (as viajes.ts CANALES): their middle angles, rad. */
export const CANALES_BANQUISA: readonly number[] = (() => {
  const free: number[] = [];
  for (let a = 0; a < 360; a += 1) {
    const r = (a * Math.PI) / 180;
    let ok = true;
    for (let d = 0; d <= ANILLO_ANACONDA.r && ok; d += 2) if (onLand(ANILLO_ANACONDA.x + d * Math.cos(r), ANILLO_ANACONDA.z + d * Math.sin(r))) ok = false;
    if (ok) free.push(a);
  }
  const groups: number[][] = [];
  for (const a of free) {
    const g = groups[groups.length - 1];
    if (g && a - g[g.length - 1]! <= 1) g.push(a);
    else groups.push([a]);
  }
  return groups.map((g) => (((g[0]! + g[g.length - 1]!) / 2) * Math.PI) / 180);
})();

/** How far in from the ring's centre the anaconda leaves the channel's radius for the sphere (s1-anaconda.ts ADENTRO), m. */
const ADENTRO = 200;
/** How far in the marine ones swim along a channel's ray (from the caps' inner shore, ~120 m at the nearest: viajes.ts rutaOrillas), m. */
export const ADENTRO_MIN = 100;

/**
 * How far (x, z) is from the open lead of the nearest channel (the ray from the ring's centre and its way to the
 * sphere), m. `cerrados`: channels (degrees, ±1) whose way in to the sphere is shut (the massif's, macizo.ts): only their
 * ray out to the ring counts, from `ADENTRO_MIN` in.
 */
export function aCanal(x: number, z: number, cerrados: readonly number[] = []): number {
  let best = Infinity;
  const seg = (ax: number, az: number, bx: number, bz: number) => {
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t);
  };
  for (const a of CANALES_BANQUISA) {
    const fx = ANILLO_ANACONDA.x + Math.cos(a) * ANILLO_ANACONDA.r, fz = ANILLO_ANACONDA.z + Math.sin(a) * ANILLO_ANACONDA.r;
    // Along the channel in to `ADENTRO` from the ring's centre, and from there to the sphere's axis (her way, s1-anaconda.ts).
    const ix = ANILLO_ANACONDA.x + Math.cos(a) * ADENTRO, iz = ANILLO_ANACONDA.z + Math.sin(a) * ADENTRO;
    const deg = (a * 180) / Math.PI;
    if (cerrados.some((c) => Math.abs(c - deg) <= 1)) {
      best = Math.min(best, seg(fx, fz, ANILLO_ANACONDA.x + Math.cos(a) * ADENTRO_MIN, ANILLO_ANACONDA.z + Math.sin(a) * ADENTRO_MIN));
      continue;
    }
    best = Math.min(best, seg(fx, fz, ix, iz), seg(ix, iz, GLOBE.x, GLOBE.z));
  }
  return best;
}

