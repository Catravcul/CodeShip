import { HOLLOW, NAVE } from "./montana";
import { FACE_SLANT, SGR_A, facePoint, type ChartPoint } from "./cielo-nave";
import { WALL_CORNERS } from "./muros-nave";

/**
 * THE RHOMBUS' LOWER HALF (D17, Berón 2026-12-09: «reemplaza la pirámide por un rombo, la pirámide tiene una sola punta
 * vertical, ¿no? Ahora pasará a tener también una igual hacia abajo… Y así mientras una punta tiene el sol mural de
 * centro, la otra punta tendrá a Sagitario A*»; «quiero dar la impresión de que dentro de la pirámide no hay un arriba ni
 * abajo»; D23: «agua transparente»). The hall's upper half (walls 200 m, pyramid to the apex) mirrored in the lake's
 * surface: four walls down to −200 m and four faces at ~52° down to the nadir, all of it space, seen through the clear
 * lake (data/montana.ts `floorAt`, `lakeWaters`). Pure: where its surfaces are, how a canvas lies on them and where
 * Sagittarius A* is. Drawn by adapters/three/s3-rombo.ts.
 *
 * FOR T36 (the murals on the lower walls too): `lowerFacePoint` and `lowerWallPoint` give the world point of face or wall
 * coordinates (the same as the upper ones: data/cielo-nave.ts facePoint, data/muros-nave.ts wallPoint); data/muros-nave.ts
 * `hallHit` meets the lower half too (a ray down from the island's middle ends on its walls or faces), so a mural disc
 * past 90° from the zenith (muralDiscs' thetaDeg) is painted on them by `muralPoint` as the upper ones; and the lower
 * sky's canvas lies on them by `nadirPoint` (the same planetarium projection as the upper one, DOME, from the nadir).
 */

/** The lower half's heights (data/montana.ts NAVE), m. */
export const LOWER_HALF = {
  /** The mirror: the lake's surface. */
  waistY: NAVE.waistY,
  /** The lower walls' foot, where the lower faces start. */
  wallFootY: NAVE.wallFootY,
  /** Its point, where Sagittarius A* is. */
  nadirY: NAVE.nadirY,
  /** A face's slope length, wall foot to nadir (the upper one's), m. */
  faceSlant: FACE_SLANT,
} as const;

/** A height mirrored in the waist. */
export const mirrorY = (y: number): number => 2 * NAVE.waistY - y;

/**
 * World (x, y, z) of lower face coordinates: `u` m along its wall from its middle (left to right seen from inside, as the
 * upper faces), `s` m down the slope from the wall's foot; `depth` m inside the face's plane (towards the hall).
 * Walls as always: 0 south, 1 east, 2 north, 3 west.
 */
export function lowerFacePoint(face: number, u: number, s: number, depth = 0): { x: number; y: number; z: number } {
  const p = facePoint(face, u, s, depth);
  return { x: p.x, y: mirrorY(p.y), z: p.z };
}

/** World point of a lower wall: `u` m along it from its first corner (as data/muros-nave.ts wallPoint), at height `y` (0 … −200). */
export function lowerWallPoint(wall: number, u: number, y: number): { x: number; y: number; z: number } {
  const a = WALL_CORNERS[wall]!;
  const b = WALL_CORNERS[(wall + 1) % 4]!;
  const t = u / (2 * NAVE.half);
  return { x: a.x + (b.x - a.x) * t, y, z: a.z + (b.z - a.z) * t };
}

/**
 * The lower sky's chart (nuestro): the upper one's projection (data/cielo-nave.ts DOME) turned to the nadir: from the
 * middle of the lake's surface, a point's distance from the chart's middle is its angle from the nadir over
 * `thetaMaxDeg`, its direction the compass's (x along +x, the east wall; y along +z, the north wall). The faces fall
 * inside it (their corners at ~78°); the lower walls past it, in the dark of space.
 */
export const NADIR = {
  eye: { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z },
  thetaMaxDeg: 80,
} as const;

/** Where a world point of the lower half falls on its chart (|p| ≤ 1 over the faces). */
export function nadirPoint(p: { x: number; y: number; z: number }): ChartPoint {
  const dx = p.x - NADIR.eye.x;
  const dz = p.z - NADIR.eye.z;
  const h = Math.hypot(dx, dz);
  if (h < 1e-9) return { x: 0, y: 0 };
  const r = Math.atan2(h, NADIR.eye.y - p.y) / ((NADIR.thetaMaxDeg * Math.PI) / 180);
  return { x: (dx / h) * r, y: (dz / h) * r };
}

/**
 * SAGITTARIUS A* at the nadir (D17), facing the Sun's mural at the apex across the whole hall: the galaxy's centre as
 * the EHT saw it (2022), out of scale (its shadow is ~50 microarcseconds across), `drawnDeg` wide on the lower chart.
 * Real: its mass and image (cielo-nave.ts SGR_A); its place here, ours.
 */
export const SGR_A_NADIR = {
  x: HOLLOW.x,
  y: NAVE.nadirY,
  z: HOLLOW.z,
  /**
   * Its drawn radius on the lower chart, degrees from the nadir (ours: read from the surface; 9° until T36, which left
   * room for the Teapot's spout of Sagittarius round it: data/constelaciones.ts).
   */
  drawnDeg: 3.6,
  massSun: SGR_A.massSun,
  source: SGR_A.source,
  label: SGR_A.label,
} as const;
