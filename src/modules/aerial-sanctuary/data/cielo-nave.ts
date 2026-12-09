import { HOLLOW, NAVE } from "./montana";
import { MURAL_EYE } from "./muros-nave";

/**
 * THE HALL'S SKY (docs/design/montana-hueca.md «El cielo: la Vía Láctea de las pinturas al vértice»; research:
 * docs/research/cielo-nave-y-pinturas.md).
 *
 * Berón 2026-12-07: «el sistema solar no es visible, ¿qué tal si volvemos a tener el sistema sobre una pared como antes? Y
 * en las otras paredes creamos otros sistemas cercanos… el sistema solar pertenece a otro más grande, ¿quizás es la vía
 * láctea? ¿Qué hay en su centro? ¿Un agujero negro? Entonces se lo pondría en la punta de la pirámide». Then (13:15): «la
 * idea de la pirámide era dibujar partes de la vía láctea… parece que has creado paneles circulares con cada sistema con lo
 * cual se ven aislados en lugar de parte de un todo… [los paneles con respiraderos] se quitarán y así tendremos la zona
 * baja de la pirámide con las pinturas y sobre las pinturas la recreación de la vía láctea».
 *
 * D2 (2026-12-08): «La pirámide del santuario 3 es el espacio. Quita las paredes con respiraderos que hay entre los
 * murales… En la cima va el mural más grande: el Sol… El suelo de la pirámide también es espacio, con estrellas y
 * oscuridad»; «damos la impresión de que estamos dentro del espacio exterior».
 *
 * D31 (2026-12-09): «cambia de lado Sagitario A* con la Vía Láctea, pues hace más vistosa una onda, por lo que creo que
 * queda mejor en el techo; entonces el sistema solar usaría la punta baja para poner el Sol, pues me da la impresión de
 * que quedará bien tener lo más colorido bajo el agua, para dar un ambiente de noche».
 *
 * The composition (nuestro): the whole hall is space. The upper half's sky, from the lake's surface up the walls and the
 * four faces to the apex: the Milky Way as a map seen face on from the middle of the lake's surface (DOME: one projection,
 * so the arms run on from one face to the next with no frame), centred on Sagittarius A*, the galaxy's centre, at the
 * apex (D31), with the real constellations round it (data/constelaciones.ts); the Sun's place in it, 27 000 años luz
 * towards the north face, marked small. Past the chart's edge (the walls' low part) the dark of space with stars. The
 * solar system (the Sun's and the planets' murals, data/muros-nave.ts) is under the lake since D31, on the lower half
 * (data/rombo.ts), its night sky. The four star systems' windows of T16 were retired with D2.
 */

export type Reality = "real" | "en desarrollo";

/** The composition (nuestro). Walls as always: 0 south, 1 east, 2 north, 3 west. */
export const SKY = {
  /**
   * Where this sky starts on the walls: the lake's surface, the rhombus' waist (D17, T35). Under it, the lower half's
   * own sky (data/rombo.ts, adapters/three/s3-rombo.ts), a night with the Sun's mural at its point (D31); no lake's bed
   * any more (before D17 the sky went down the walls to −40 m and over the bed, «con estrellas y oscuridad»).
   */
  fromY: NAVE.waistY,
} as const;

/**
 * The sky's chart (nuestro): an azimuthal equidistant projection from the island's middle, as a planetarium's dome, so
 * the sky reads whole and undistorted from the island: a point's distance from the chart's middle is its angle from the
 * zenith over `thetaMaxDeg`, its direction the compass's: x along the world's +x (the hall's east wall), y along +z (its
 * north wall). Seen from under it with the north wall up, the east wall is on the right (the world is right-handed, y up:
 * the hall's compass is a mirror of a real one), so a canvas drawn with x to the right and north up reads unmirrored.
 */
export const DOME = {
  /** The island's middle, as the murals' (data/muros-nave.ts MURAL_EYE). */
  eye: MURAL_EYE,
  /** The chart's edge (~79° is the corners' top): past it, on the walls' low part and the bed, plain space. */
  thetaMaxDeg: 80,
} as const;

/** Where a world point of the sky falls on the chart (|p| ≤ 1 over the hall's sky). */
export function domePoint(p: { x: number; y: number; z: number }): ChartPoint {
  const dx = p.x - DOME.eye.x;
  const dz = p.z - DOME.eye.z;
  const h = Math.hypot(dx, dz);
  if (h < 1e-9) return { x: 0, y: 0 };
  const r = Math.atan2(h, p.y - DOME.eye.y) / ((DOME.thetaMaxDeg * Math.PI) / 180);
  return { x: (dx / h) * r, y: (dz / h) * r };
}

/** Which face of the roof is over plan point (dx, dz) from the middle (as the walls: 0 south, 1 east, 2 north, 3 west). */
export function roofFace(dx: number, dz: number): number {
  if (Math.abs(dz) >= Math.abs(dx)) return dz < 0 ? 0 : 2;
  return dx > 0 ? 1 : 3;
}

/** The four walls' corners in the hall's order (as data/muros-nave.ts WALL_CORNERS). */
const CORNERS = [
  { x: HOLLOW.x - NAVE.half, z: HOLLOW.z - NAVE.half },
  { x: HOLLOW.x + NAVE.half, z: HOLLOW.z - NAVE.half },
  { x: HOLLOW.x + NAVE.half, z: HOLLOW.z + NAVE.half },
  { x: HOLLOW.x - NAVE.half, z: HOLLOW.z + NAVE.half },
] as const;
/** A face's slope length, wall top to apex, m. */
export const FACE_SLANT = Math.hypot(NAVE.half, NAVE.apexY - NAVE.wallTopY);

/**
 * World (x, y, z) of face coordinates: `u` m along the wall from its middle (left to right seen from inside, as the
 * murals), `s` m up the slope from the wall's top; `depth` m under the face's plane.
 */
export function facePoint(face: number, u: number, s: number, depth = 0): { x: number; y: number; z: number } {
  const a = CORNERS[face]!;
  const b = CORNERS[(face + 1) % 4]!;
  const ax = (b.x - a.x) / (2 * NAVE.half);
  const az = (b.z - a.z) / (2 * NAVE.half);
  const mx = (a.x + b.x) / 2;
  const mz = (a.z + b.z) / 2;
  const t = s / FACE_SLANT;
  return {
    x: mx + ax * u + (HOLLOW.x - mx) * t,
    y: NAVE.wallTopY + (NAVE.apexY - NAVE.wallTopY) * t - depth,
    z: mz + az * u + (HOLLOW.z - mz) * t,
  };
}

/** A point on the chart (x east, y north), or of the galaxy in light-years. */
export interface ChartPoint {
  readonly x: number;
  readonly y: number;
}

// ─── The Milky Way over the whole sky, centred on Sagittarius A* (at the apex, D31) ───

/**
 * REAL: ~100 000 ly across (NASA Imagine the Universe); the Sun ~27 000 ly from the centre (GRAVITY 2022, R₀ = 8277 pc);
 * two major arms (Scutum-Centaurus, Perseus) from the ends of a central bar, two minor (Norma, Sagittarius), the Sun in
 * the Orion Spur between Perseus and Sagittarius, ~10 000 ly long (NASA/JPL PIA10748, 2008; OpenStax Astronomy 25.2).
 * The drawing (nuestro): logarithmic spirals of 12° fitted to those distances, seen face on from the north galactic pole
 * (it turns clockwise, its arms trailing), in light-years from Sagittarius A*. On the sky (galaxyDome): centred on
 * Sagittarius A* at the apex, its rim GALAXY_ON_SKY.rimDeg from it, the Sun's place towards the north face (in front of
 * whoever comes in by the south gates).
 */
export const MILKY = {
  diameterLy: 100_000,
  sunLy: 27_000,
  pitchDeg: 12,
  /** Where Perseus crosses the Sun's direction, ly (~2 kpc outside it): the other arms, a quarter turn in. */
  perseusAtSunLy: 33_000,
  /** The arms start at the bar's ends, ly. */
  barHalfLy: 11_000,
  source:
    "NASA/JPL-Caltech PIA10748 (2008); OpenStax Astronomy 2e, 25.2; NASA Imagine the Universe, «The Milky Way Galaxy»; GRAVITY Collaboration 2022, A&A 657 L12",
} as const;

/**
 * SAGITTARIUS A* at the apex (D31; T35–T36 had it at the lower point, T24 on the north face): the galaxy's centre as the
 * EHT saw it (2022), out of scale (its shadow is ~50 microarcseconds across), in the middle of the Milky Way's map and of
 * the constellations round it. Real: its mass and image; its place here, ours.
 */
export const SGR_A = {
  massSun: 4.3e6,
  /** Where it is: the apex. */
  x: HOLLOW.x,
  y: NAVE.apexY,
  z: HOLLOW.z,
  /**
   * Its drawn radius on the upper chart, degrees from the apex (ours: read from the gates; the Teapot's spout of
   * Sagittarius just clears it: data/constelaciones.ts).
   */
  drawnDeg: 3.6,
  source: "GRAVITY Collaboration 2022, A&A 657 L12 (4,30 millones de masas solares); Event Horizon Telescope, 12-05-2022 (ESO eso2208, https://eso.org/public/news/eso2208)",
  label: "real" as Reality,
} as const;

/**
 * The galaxy on the upper chart (nuestro): its rim this far from the apex, degrees (the faces' foot is at ~73° to ~79°);
 * turned this much (counter-clockwise on the chart, a turn and no mirror) so that the Sun's place, on the north face,
 * is not hidden behind what stands on the axis (the bee's cell) seen from the south gates.
 */
export const GALAXY_ON_SKY = { rimDeg: 68, turnDeg: -25 } as const;

export interface MilkyArm {
  readonly id: string;
  readonly name: string;
  readonly major: boolean;
  readonly pts: readonly ChartPoint[];
}
export interface MilkyWay {
  /** In ly from Sagittarius A*: y north (the Sun's way), x east (as the sky's chart, DOME). */
  readonly sun: ChartPoint & { readonly distLy: number };
  readonly sgrA: ChartPoint & { readonly massSun: number; readonly source: string };
  readonly arms: readonly MilkyArm[];
  readonly bar: readonly [ChartPoint, ChartPoint];
}

export function milkyWay(): MilkyWay {
  const M = MILKY;
  const k = Math.tan((M.pitchDeg * Math.PI) / 180);
  const sunA = Math.PI / 2;
  const toLy = (rLy: number, a: number): ChartPoint => ({ x: rLy * Math.cos(a), y: rLy * Math.sin(a) });
  const rMax = M.diameterLy / 2;
  /** Arm i: a quarter turn inside the previous one (r = r₀·e^{k(θ−θ☉−iπ/2)}), from the bar's end to the rim. */
  const arm = (i: number): ChartPoint[] => {
    const r0 = M.perseusAtSunLy;
    const off = sunA + (i * Math.PI) / 2;
    const a0 = off + Math.log(M.barHalfLy / r0) / k;
    const a1 = off + Math.log(rMax / r0) / k;
    const n = 220;
    return Array.from({ length: n + 1 }, (_, j) => {
      const a = a0 + ((a1 - a0) * j) / n;
      return toLy(r0 * Math.exp(k * (a - off)), a);
    });
  };
  const names: [string, string, boolean][] = [
    ["perseo", "Perseo", true],
    ["sagitario", "Sagitario", false],
    ["escudo-centauro", "Escudo-Centauro", true],
    ["norma", "Norma", false],
  ];
  const arms: MilkyArm[] = names.map(([id, name, major], i) => ({ id, name, major, pts: arm(i) }));
  // The Orion Spur: ~10 000 ly of a spiral through the Sun.
  const half = (10_000 / 2 / M.sunLy) * Math.cos((M.pitchDeg * Math.PI) / 180);
  arms.push({
    id: "orion",
    name: "Brazo de Orión",
    major: false,
    pts: Array.from({ length: 21 }, (_, j) => {
      const a = sunA - half + (2 * half * j) / 20;
      return toLy(M.sunLy * Math.exp(k * (a - sunA)), a);
    }),
  });
  const barA = sunA + Math.log(M.barHalfLy / M.perseusAtSunLy) / k;
  return {
    sun: { ...toLy(M.sunLy, sunA), distLy: M.sunLy },
    sgrA: { x: 0, y: 0, massSun: SGR_A.massSun, source: SGR_A.source },
    arms,
    bar: [toLy(M.barHalfLy, barA), toLy(M.barHalfLy, barA + Math.PI)],
  };
}

/** The sky's chart per light-year of the galaxy: its rim GALAXY_ON_SKY.rimDeg from the apex. */
export const DOME_PER_LY = GALAXY_ON_SKY.rimDeg / DOME.thetaMaxDeg / (MILKY.diameterLy / 2);

const TURN = (GALAXY_ON_SKY.turnDeg * Math.PI) / 180;
/**
 * Where a point of the galaxy (ly from Sagittarius A*, as milkyWay) falls on the sky's chart: Sagittarius A* at the
 * apex, the Sun's place towards the north (+y, as milkyWay draws it), turned GALAXY_ON_SKY.turnDeg (a turn, not a mirror:
 * the arms still trail).
 */
export const galaxyDome = (p: ChartPoint): ChartPoint => ({
  x: (p.x * Math.cos(TURN) - p.y * Math.sin(TURN)) * DOME_PER_LY,
  y: (p.x * Math.sin(TURN) + p.y * Math.cos(TURN)) * DOME_PER_LY,
});
