import { HOLLOW, NAVE, RHOMBUS } from "./montana";
import type { ChartPoint } from "./cielo-nave";

/**
 * THE SPHERE (D36, Berón 2026-12-10: «¿puedes cambiar el rombo a una esfera?»; docs/design/montana-hueca.md «La
 * esfera»). The hall inside the mountain, a bipyramid since D17 (data/montana.ts RHOMBUS), is a sphere round the middle of
 * the lake's surface (its equator): over it air, under it the clear water of the lake (D23: «agua transparente»), all of
 * it space. At its upper pole Sagittarius A* with the Milky Way and the constellations (D31; data/cielo-nave.ts,
 * data/constelaciones.ts); at its lower pole, under the water, the Sun and the eight planets on their orbits
 * (data/muros-nave.ts). Seen from its middle (MURAL_EYE, DOME, NADIR) every mural and every chart keeps its angles: the
 * sphere is the planetarium those projections were made for.
 *
 * Its radius (NAVE.r, 1025 m) is the rhombus' points': as high over the lake and as deep under it, so the rhombus fits in it
 * whole (its base's corners, 927 m from the middle) and what it held still fits: the cedars at half the equator's radius
 * (512,5 m; 320 m in the rhombus) with their leaders 8 m under the roof, the floors born from its wall, the lake's depth.
 * Pure: where its surface is, how the lower chart lies on it, how big it is against what it replaced and against the
 * mountain outside. Drawn by adapters/three/s3-esfera.ts (the lower half) and s3-wall-art.ts (the upper one).
 *
 * Before (T35–T42): data/rombo.ts, the rhombus' lower half (walls to −200 m and faces to the nadir).
 */

export interface Vec {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * The sphere, as data for whoever builds in it (D36; the next tasks put their floors and statues round its middle): its
 * middle (the hall's middle at the equator), its radius and the lake's surface (its water fills what is under it), m.
 */
export const ESFERA = {
  centre: { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z },
  r: NAVE.r,
  /** The lake's surface (sanctuary 1's sea level, a hand under the equator): under it, the clear water of the lower half. */
  waterY: HOLLOW.lakeTop,
  source: "nuestro (D36, Berón 2026-12-10): el radio de las puntas del rombo (200 m de muros + 640 m × 335/260 de caras), para que quepa todo lo que tenía",
} as const;

/** The point of the sphere in a direction from its middle, `pull` m inside it. */
export function spherePoint(dir: Vec, pull = 0): Vec {
  const l = Math.hypot(dir.x, dir.y, dir.z) || 1;
  const k = (ESFERA.r - pull) / l;
  return { x: ESFERA.centre.x + dir.x * k, y: ESFERA.centre.y + dir.y * k, z: ESFERA.centre.z + dir.z * k };
}

/** The direction (unit) from the sphere's middle at `thetaDeg` from the upper pole and `phiDeg` from east (+x) towards north (+z). */
export function sphereDir(thetaDeg: number, phiDeg: number): Vec {
  const t = (thetaDeg * Math.PI) / 180;
  const f = (phiDeg * Math.PI) / 180;
  return { x: Math.sin(t) * Math.cos(f), y: Math.cos(t), z: Math.sin(t) * Math.sin(f) };
}

/** How far a point is from the sphere's middle, m. */
export const fromCentre = (p: Vec): number => Math.hypot(p.x - ESFERA.centre.x, p.y - ESFERA.centre.y, p.z - ESFERA.centre.z);

/**
 * The lower sky's chart (nuestro): the upper one's projection (data/cielo-nave.ts DOME) turned to the lower pole: from the
 * sphere's middle, a point's distance from the chart's middle is its angle from the lower pole over `thetaMaxDeg`, its
 * direction the compass's (x along +x, east; y along +z, north). Past its edge (the lower half's band by the lake), the
 * dark of space.
 */
export const NADIR = {
  eye: ESFERA.centre,
  thetaMaxDeg: 80,
} as const;

/** Where a world point of the lower half falls on its chart (|p| ≤ 1 within NADIR.thetaMaxDeg of the lower pole). */
export function nadirPoint(p: Vec): ChartPoint {
  const dx = p.x - NADIR.eye.x;
  const dz = p.z - NADIR.eye.z;
  const h = Math.hypot(dx, dz);
  if (h < 1e-9) return { x: 0, y: 0 };
  const r = Math.atan2(h, NADIR.eye.y - p.y) / ((NADIR.thetaMaxDeg * Math.PI) / 180);
  return { x: (dx / h) * r, y: (dz / h) * r };
}

/**
 * THE SPHERE AGAINST WHAT IT REPLACED AND AGAINST THE MOUNTAIN OUTSIDE (the check D36 asked for), m: the rhombus' farthest
 * points from the middle (its poles and its base's corners) and the outside mountain (data/bioma-island.ts: its island
 * 1600 × 1200 m, its summit 520 m over the sea; the pyramid inside it 520 m a side and 435 m high). The hall is another
 * scene, bigger inside than the mountain outside since 2026-11-28 (Berón: «más ancho»; the rhombus was already 1280 m a
 * side and 2050 m from point to point).
 */
export function sizes(): { rhombusApex: number; rhombusCorner: number; sphere: number; diameter: number } {
  return {
    rhombusApex: RHOMBUS.point,
    rhombusCorner: Math.hypot(RHOMBUS.half, RHOMBUS.half, RHOMBUS.wall),
    sphere: ESFERA.r,
    diameter: 2 * ESFERA.r,
  };
}
