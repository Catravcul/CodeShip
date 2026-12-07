import { HOLLOW, ISLE, NAVE } from "./montana";
import { SKY_FROM_Y } from "./muros-nave";
import { PLANETS as CEL_PLANETS } from "@modules/celestial/data/planets";
import { NUEVA_POLANA, POLANA_MEMBERS } from "@modules/celestial/data/nueva-polana";
import { julianDateFromUtc, keplerElementsAt, positionFromElements, type KeplerElements, type OsculatingElements } from "@modules/celestial/domain/orbit";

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
 * The composition (nuestro): from just over the murals' cornice (SKY.fromY) up the walls and the four faces to the apex,
 * ONE sky: the Milky Way seen face on as from the island (DOME: one projection from the island's middle, so the arms run
 * on from one face to the next with no frame), Sagittarius A* at the apex. On each face, drawn over it with no disc behind
 * it, one star system: the solar system on the north face exactly where the Sun is in the galaxy, Alpha Centauri on the
 * east, Barnard's star on the west, Epsilon Eridani on the south. At the galaxy's scale the four are one point (10,5 años
 * luz in 100 000): each face is an enlarged window, and the solar system's points to its three neighbours in their real
 * directions.
 */

export type Reality = "real" | "en desarrollo";

/** The composition's sizes (nuestro). Faces as the walls: 0 south, 1 east, 2 north, 3 west. */
export const SKY = {
  /** Where the sky starts on the walls: just over the murals' cornice (data/muros-nave.ts), m over the sea. */
  fromY: SKY_FROM_Y,
  /** Each system's window on its face: its centre `s` m up the slope from the wall's top, its radius. */
  window: { s: 360, r: 340 },
  /** How far under the roof the systems are drawn, m (flat, over the sky). */
  depth: 0.8,
  /** The game's date (celestial/data/nueva-polana.ts): where the planets stand. */
  dateUtcMs: NUEVA_POLANA.gameDateUtcMs,
} as const;

/**
 * The sky's chart (nuestro): an azimuthal equidistant projection from the island's middle, as a planetarium's dome, so
 * the sky reads whole and undistorted from the island: a point's distance from the chart's middle is its angle from the
 * zenith over `thetaMaxDeg`, its direction the compass's: x along the world's +x (the hall's east wall), y along +z (its
 * north wall). Seen from under it with the north wall up, the east wall is on the right (the world is right-handed, y up:
 * the hall's compass is a mirror of a real one), so a canvas drawn with x to the right and north up reads unmirrored.
 */
export const DOME = {
  eye: { x: HOLLOW.x, y: ISLE.y, z: HOLLOW.z },
  /** The chart's edge: past the corners' lowest sky (~79°). */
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
export function facePoint(face: number, u: number, s: number, depth: number = SKY.depth): { x: number; y: number; z: number } {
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

// ─── What a disc shows (in the disc's metres: x right, y up the slope, origin its centre) ───

export interface ChartPoint {
  readonly x: number;
  readonly y: number;
}
export interface ChartBody extends ChartPoint {
  readonly id: string;
  readonly name: string;
  readonly kind: "estrella" | "planeta" | "asteroide";
  /** Its drawn radius, and its outer one (Saturn's ring). */
  readonly r: number;
  readonly outer: number;
  readonly colour: number;
  readonly ring: boolean;
  readonly label: Reality;
  /** Written under its name (a candidate, a spectral type). */
  readonly caption?: string;
}
export interface ChartOrbit {
  readonly id: string;
  /** A closed loop of points. */
  readonly pts: readonly ChartPoint[];
  /** Its drawn semi-major axis, m, and its eccentricity. */
  readonly aM: number;
  readonly e: number;
  readonly kind: "planeta" | "asteroide" | "estrella";
  readonly candidate: boolean;
}
export interface ChartBelt extends ChartPoint {
  readonly id: string;
  readonly name: string;
  readonly r0: number;
  readonly r1: number;
  readonly label: Reality;
}
/** A framed part of a disc at another scale (Proxima, 13 000 AU away). */
export interface ChartInset extends ChartPoint {
  readonly id: string;
  readonly title: string;
  readonly r: number;
}
/** On the solar system's window: an arrow to a neighbour, in its real direction in the galaxy (projected on its plane). */
export interface ChartPointer extends ChartPoint {
  readonly id: string;
  readonly name: string;
  /** Its unit direction (the window's x right, y up the slope) and the face its own window is on. */
  readonly dir: ChartPoint;
  readonly face: number;
  readonly distanceLy: number;
}
export interface SkyChart {
  readonly id: string;
  readonly face: number;
  readonly title: string;
  readonly subtitle: string;
  readonly scaleNote: string;
  /** Where it is in the galaxy, and why it is drawn so big (each face an enlarged window). */
  readonly zoom: string;
  readonly pointers: readonly ChartPointer[];
  readonly bodies: readonly ChartBody[];
  readonly orbits: readonly ChartOrbit[];
  readonly belts: readonly ChartBelt[];
  readonly insets: readonly ChartInset[];
}

/** A star's colour from its temperature (nuestro, after the blackbody colours of Mitchell Charity's table). */
export function starColour(tempK: number): number {
  const stops: [number, number][] = [
    [3000, 0xff8a4a],
    [4000, 0xffb46b],
    [5000, 0xffd8a0],
    [5800, 0xfff1d6],
    [7500, 0xf4f4ff],
    [10000, 0xcad8ff],
  ];
  if (tempK <= stops[0]![0]) return stops[0]![1];
  for (let i = 1; i < stops.length; i++) {
    const [t1, c1] = stops[i]!;
    const [t0, c0] = stops[i - 1]!;
    if (tempK <= t1) {
      const f = (tempK - t0) / (t1 - t0);
      const ch = (s: number) => Math.round(((c0 >> s) & 255) * (1 - f) + ((c1 >> s) & 255) * f) << s;
      return ch(16) | ch(8) | ch(0);
    }
  }
  return stops[stops.length - 1]![1];
}

/** A Keplerian ellipse (focus at the origin) of drawn semi-major axis aM, periapsis towards `periDeg`; n points. */
function ellipse(aM: number, e: number, periDeg: number, n: number, cx = 0, cy = 0): ChartPoint[] {
  return Array.from({ length: n }, (_, i) => at(aM, e, periDeg, (i * 2 * Math.PI) / n, cx, cy));
}
/** The point at eccentric anomaly E. */
function at(aM: number, e: number, periDeg: number, E: number, cx = 0, cy = 0): ChartPoint {
  const w = (periDeg * Math.PI) / 180;
  const x = aM * (Math.cos(E) - e);
  const y = aM * Math.sqrt(1 - e * e) * Math.sin(E);
  return { x: cx + x * Math.cos(w) - y * Math.sin(w), y: cy + x * Math.sin(w) + y * Math.cos(w) };
}

// ─── The solar system (north face) ───

/** A planet's real diameter (Earth = 1) and colour. REAL (NASA); its orbit, JPL's mean elements (celestial/data/planets.ts). */
export interface Planet {
  readonly id: string;
  readonly name: string;
  readonly diameter: number;
  readonly colour: number;
  readonly ring?: boolean;
}
export const PLANETS: readonly Planet[] = [
  { id: "mercurio", name: "Mercurio", diameter: 0.383, colour: 0x9c9a96 },
  { id: "venus", name: "Venus", diameter: 0.949, colour: 0xe2c37a },
  { id: "tierra", name: "Tierra", diameter: 1, colour: 0x4f8ae0 },
  { id: "marte", name: "Marte", diameter: 0.532, colour: 0xd0603a },
  { id: "jupiter", name: "Júpiter", diameter: 11.21, colour: 0xd3a06c },
  { id: "saturno", name: "Saturno", diameter: 9.45, colour: 0xe0c98a, ring: true },
  { id: "urano", name: "Urano", diameter: 4.01, colour: 0x9bd3dc },
  { id: "neptuno", name: "Neptuno", diameter: 3.88, colour: 0x5a7ae6 },
];
export const PLANET_SOURCE =
  "NASA, Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html): diámetros; E. M. Standish, JPL (https://ssd.jpl.nasa.gov/planets/approx_pos.html): órbitas";

/**
 * Sanctuary 6's main asteroids (celestial/data/nueva-polana.ts): 142 Polana, the New Polana family's parent, with its
 * JPL elements; Bennu, which comes from that family; and the family's six members the sanctuary flies among.
 */
const SBDB = (d: string) => `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(d)}`;
export interface SolarAsteroid {
  readonly id: string;
  readonly name: string;
  readonly elements: OsculatingElements;
  /** real: JPL's elements; "orbita real, posición nuestra": the orbit is real, where it stands on it is ours. */
  readonly label: string;
  readonly source: string;
}
const polana = NUEVA_POLANA.anchor.value;
/** Bennu's osculating elements (JPL SBDB, solution 2011-01-01 epoch, JD 2455562.5): a, e, i, Ω, ω real; M ours. */
const BENNU_EL: OsculatingElements = { aAU: 1.1264, e: 0.2037, iDeg: 6.035, nodeDeg: 2.061, periDeg: 66.22, meanAnomalyDeg: 120, epochJd: polana.epochJd, meanMotionDegPerDay: 0.8245 };
export const ASTEROIDS: readonly SolarAsteroid[] = [
  { id: "142-polana", name: "142 Polana", elements: polana, label: "real (JPL)", source: NUEVA_POLANA.anchor.source },
  { id: "101955-bennu", name: "101955 Bennu", elements: BENNU_EL, label: "órbita real (JPL SBDB), posición nuestra", source: SBDB("101955") },
  ...POLANA_MEMBERS.map((m, i): SolarAsteroid => ({
    id: m.id,
    name: m.name,
    // The family shares Polana's orbit (a 2.41–2.43 AU, i < 3°: the query in nueva-polana.ts): a few degrees apart on it.
    elements: { ...polana, meanAnomalyDeg: polana.meanAnomalyDeg + (i % 2 ? 1 : -1) * 4 * (1 + Math.floor(i / 2)) },
    label: "familia de Polana: su órbita, posición nuestra",
    source: SBDB(m.id),
  })),
];

/** The solar system's belts, AU. REAL (NASA); the main belt's edges, ours (between the Kirkwood gaps 4:1 and 2:1). */
export const SOLAR_BELTS = [
  { id: "cinturon-asteroides", name: "Cinturón de asteroides", a0AU: 2.1, a1AU: 3.3, label: "real" as Reality, source: "NASA, Asteroids: Facts (https://science.nasa.gov/solar-system/asteroids/facts/): entre Marte y Júpiter; bordes nuestros, en las lagunas de Kirkwood 4:1 y 2:1" },
  { id: "cinturon-kuiper", name: "Cinturón de Kuiper", a0AU: 30, a1AU: 50, label: "real" as Reality, source: "NASA, Kuiper Belt: Facts (https://science.nasa.gov/solar-system/kuiper-belt/facts/): de la órbita de Neptuno (~30 UA) a ~50 UA" },
] as const;

/** The solar system's drawing (nuestro): each orbit scaled whole so its semi-major axis is K·√a m (Kuiper's edge ~283 m). */
export const SOLAR = {
  K: 40,
  sunR: 9,
  /** A body's drawn radius, m (to scale the Earth would be 0.003 m). */
  r: (diameter: number) => 3 + 1.6 * Math.sqrt(diameter),
  asteroidR: 1.8,
} as const;

const sqrtScale = (K: number) => (aAU: number) => K * Math.sqrt(aAU);

/** The sun in the middle; the planets and sanctuary 6's asteroids on their real orbits, where they are on the game's date. */
export function solarChart(): SkyChart {
  const jd = julianDateFromUtc(SKY.dateUtcMs);
  const S = sqrtScale(SOLAR.K);
  const plan = (k: KeplerElements) => {
    const p = positionFromElements(k);
    const f = S(k.aAU) / k.aAU;
    return { x: p.x * f, y: p.y * f };
  };
  const loop = (k: KeplerElements, n: number) => Array.from({ length: n }, (_, i) => plan({ ...k, M: (i * 2 * Math.PI) / n - Math.PI }));
  const bodies: ChartBody[] = [{ id: "sol", name: "Sol", kind: "estrella", x: 0, y: 0, r: SOLAR.sunR, outer: SOLAR.sunR, colour: 0xffd75a, ring: false, label: "real", caption: "G2V" }];
  const orbits: ChartOrbit[] = [];
  for (const p of PLANETS) {
    const k = keplerElementsAt(CEL_PLANETS.find((c) => c.id === p.id)!.orbit.value, jd);
    const r = SOLAR.r(p.diameter);
    bodies.push({ id: p.id, name: p.name, kind: "planeta", ...plan(k), r, outer: p.ring ? r * 2.1 : r, colour: p.colour, ring: !!p.ring, label: "real" });
    orbits.push({ id: p.id, pts: loop(k, 192), aM: S(k.aAU), e: k.e, kind: "planeta", candidate: false });
  }
  ASTEROIDS.forEach((a, i) => {
    const k = keplerElementsAt(a.elements, jd);
    bodies.push({ id: a.id, name: a.name, kind: "asteroide", ...plan(k), r: SOLAR.asteroidR, outer: SOLAR.asteroidR, colour: i === 1 ? 0x8a8078 : 0xb0a492, ring: false, label: "real" });
    // Polana's family share one orbit: only Polana's and Bennu's are drawn.
    if (i < 2) orbits.push({ id: a.id, pts: loop(k, 128), aM: S(k.aAU), e: k.e, kind: "asteroide", candidate: false });
  });
  const belts = SOLAR_BELTS.map((b): ChartBelt => ({ id: b.id, name: b.name, x: 0, y: 0, r0: S(b.a0AU), r1: S(b.a1AU), label: b.label }));
  return {
    id: "sistema-solar",
    face: 2,
    title: "Sistema solar",
    subtitle: "12 de noviembre de 2026 · órbitas reales (JPL)",
    scaleNote: "Distancias en raíz cuadrada (cada órbita, con su forma real); tamaños aumentados",
    zoom: "Aquí está el Sol en la Vía Láctea: en el brazo de Orión, a 27 000 años luz de Sagitario A*. Ventana ampliada",
    pointers: NEIGHBOURS().map((n) => neighbourPointer(n)),
    bodies,
    orbits,
    belts,
    insets: [],
  };
}

/** How far out on the solar system's window the arrows to the neighbours point, m (past Kuiper's edge, inside it). */
export const POINTER_R = 318;
/**
 * The arrow to a neighbour on the north face's window: its galactic longitude l turned into the window (seen from inside
 * facing north: up the slope is towards the apex, the galaxy's centre, l = 0; right is east, where l = 90°, the
 * direction the Sun goes round, lies on the galaxy's chart: data/cielo-nave.ts milkyWay, seen from the north galactic pole).
 */
function neighbourPointer(n: StarSystem): ChartPointer {
  const l = (n.galactic.lDeg * Math.PI) / 180;
  const dir = { x: -Math.sin(l), y: Math.cos(l) };
  return { id: n.id, name: n.name, dir, face: n.face, distanceLy: n.distanceLy, x: dir.x * POINTER_R, y: dir.y * POINTER_R };
}

// ─── The nearby systems (REAL, docs/research/cielo-nave-y-pinturas.md) ───

export interface SkyStar {
  readonly id: string;
  readonly name: string;
  readonly spectral: string;
  readonly massSun: number;
  readonly radiusSun: number;
  readonly tempK: number;
  readonly label: Reality;
  readonly source: string;
}
export interface SkyPlanet {
  readonly id: string;
  readonly name: string;
  readonly host: string;
  readonly aAU: number;
  readonly e: number;
  readonly periodDays: number;
  /** Minimum mass, Earth masses. */
  readonly massEarth: number;
  readonly label: Reality;
  readonly source: string;
}
export interface SkyBelt {
  readonly id: string;
  readonly name: string;
  readonly host: string;
  readonly a0AU: number;
  readonly a1AU: number;
  readonly label: Reality;
  readonly source: string;
}
export interface StarSystem {
  readonly id: string;
  readonly name: string;
  readonly face: number;
  readonly distanceLy: number;
  /** Where it lies from the Sun in the galaxy: galactic longitude and latitude, degrees. */
  readonly galactic: { readonly lDeg: number; readonly bDeg: number; readonly source: string };
  readonly stars: readonly SkyStar[];
  readonly planets: readonly SkyPlanet[];
  readonly belts: readonly SkyBelt[];
}

const WP = (t: string) => `Wikipedia, «${t}» (https://en.wikipedia.org/wiki/${t.replace(/ /g, "_")})`;
const AC_SRC = `${WP("Alpha Centauri")}: Pourbaix y Boffin 2016, Kervella et al. 2017`;
const PROX_B_SRC = `Anglada-Escudé et al. 2016, Nature 536; ${WP("Proxima Centauri b")}`;
const PROX_D_SRC = `Faria et al. 2022, A&A 658 A115 (ESO eso2202, https://eso.org/public/news/eso2202/); ${WP("Proxima Centauri d")}`;
const AC_AB_SRC = "NASA, 2025-08-07 (https://science.nasa.gov/missions/webb/nasas-webb-finds-new-evidence-for-planet-around-closest-solar-twin/); arXiv:2508.03814";
const BARNARD_SRC = `Basant et al. 2025, ApJL 982 L1 (arXiv:2503.08095); ${WP("Barnard's star")}`;
const EPS_SRC = `Llop-Sayson et al. 2021, AJ 162 181 (arXiv:2108.02305); ${WP("Epsilon Eridani")}`;

const GAL_SRC = (radec: string) => `${radec} (J2000, Wikipedia) llevadas a coordenadas galácticas con la matriz de Hipparcos (ESA 1997, vol. 1, §1.5.3); cálculo nuestro`;

export const ALFA_CENTAURI: StarSystem = {
  id: "alfa-centauri",
  name: "Alfa Centauri",
  face: 1,
  distanceLy: 4.34,
  galactic: { lDeg: 315.73, bDeg: -0.68, source: GAL_SRC("Alfa Centauri A: AR 14h 39m 36,5s, Dec −60° 50′ 02″") },
  stars: [
    { id: "alfa-cen-a", name: "Alfa Centauri A", spectral: "G2V", massSun: 1.0788, radiusSun: 1.223, tempK: 5748, label: "real", source: AC_SRC },
    { id: "alfa-cen-b", name: "Alfa Centauri B", spectral: "K1V", massSun: 0.9092, radiusSun: 0.864, tempK: 5154, label: "real", source: AC_SRC },
    { id: "proxima", name: "Próxima Centauri", spectral: "M5.5V", massSun: 0.1221, radiusSun: 0.154, tempK: 3042, label: "real", source: AC_SRC },
  ],
  planets: [
    { id: "proxima-d", name: "Próxima d", host: "proxima", aAU: 0.02881, e: 0, periodDays: 5.12338, massEarth: 0.26, label: "real", source: PROX_D_SRC },
    { id: "proxima-b", name: "Próxima b", host: "proxima", aAU: 0.04848, e: 0.02, periodDays: 11.18465, massEarth: 1.07, label: "real", source: PROX_B_SRC },
    // A candidate (JWST/MIRI 2024, not seen again in 2025): about Saturn's mass, an elliptical orbit of 1–2 AU.
    { id: "alfa-cen-ab", name: "A b", host: "alfa-cen-a", aAU: 1.5, e: 0.33, periodDays: 365.25 * Math.sqrt(1.5 ** 3 / 1.0788), massEarth: 95, label: "en desarrollo", source: AC_AB_SRC },
  ],
  belts: [],
};
/** A and B round each other. REAL (Pourbaix y Boffin 2016). Proxima, ~13 000 AU from them. */
export const AB_ORBIT = { aAU: 23.299, e: 0.51947, periodYears: 79.762, proximaAU: 13_000, label: "real" as Reality, source: AC_SRC };

export const BARNARD: StarSystem = {
  id: "barnard",
  name: "Estrella de Barnard",
  face: 3,
  distanceLy: 5.96,
  galactic: { lDeg: 31.01, bDeg: 14.06, source: GAL_SRC("Estrella de Barnard: AR 17h 57m 48,5s, Dec +04° 41′ 36″") },
  stars: [{ id: "barnard", name: "Estrella de Barnard", spectral: "M4V", massSun: 0.1602, radiusSun: 0.1937, tempK: 3300, label: "real", source: BARNARD_SRC }],
  planets: [
    { id: "barnard-d", name: "Barnard d", host: "barnard", aAU: 0.0188, e: 0.04, periodDays: 2.3402, massEarth: 0.263, label: "real", source: BARNARD_SRC },
    { id: "barnard-b", name: "Barnard b", host: "barnard", aAU: 0.0229, e: 0.03, periodDays: 3.1542, massEarth: 0.299, label: "real", source: BARNARD_SRC },
    { id: "barnard-c", name: "Barnard c", host: "barnard", aAU: 0.0274, e: 0.08, periodDays: 4.1244, massEarth: 0.335, label: "real", source: BARNARD_SRC },
    { id: "barnard-e", name: "Barnard e", host: "barnard", aAU: 0.0381, e: 0.04, periodDays: 6.7392, massEarth: 0.193, label: "real", source: BARNARD_SRC },
  ],
  belts: [],
};

export const EPSILON_ERIDANI: StarSystem = {
  id: "epsilon-eridani",
  name: "Épsilon Eridani",
  face: 0,
  distanceLy: 10.5,
  galactic: { lDeg: 195.84, bDeg: -48.05, source: GAL_SRC("Épsilon Eridani: AR 03h 32m 55,8s, Dec −09° 27′ 30″") },
  stars: [{ id: "epsilon-eridani", name: "Ran (Épsilon Eridani)", spectral: "K2V", massSun: 0.82, radiusSun: 0.742, tempK: 5085, label: "real", source: EPS_SRC }],
  planets: [{ id: "aegir", name: "Ægir", host: "epsilon-eridani", aAU: 3.53, e: 0.06, periodDays: 7.33 * 365.25, massEarth: 0.7 * 317.8, label: "real", source: EPS_SRC }],
  belts: [
    { id: "eps-polvo-templado", name: "Polvo templado", host: "epsilon-eridani", a0AU: 8, a1AU: 20, label: "en desarrollo", source: EPS_SRC },
    { id: "eps-anillo", name: "Anillo de polvo (ALMA)", host: "epsilon-eridani", a0AU: 64.5, a1AU: 75.5, label: "real", source: EPS_SRC },
  ],
};

/** The three neighbours (a function: the systems are declared after the solar system's chart). */
const NEIGHBOURS = (): StarSystem[] => [ALFA_CENTAURI, BARNARD, EPSILON_ERIDANI];
/** A neighbour's window's words: how far from the Sun, and that it is enlarged. */
const zoomOf = (s: StarSystem, dir: string) =>
  `Ventana ampliada: a ${String(s.distanceLy).replace(".", ",")} años luz del Sol, ${dir}; a la escala de la Vía Láctea estaría en el mismo punto que el Sol (cara norte)`;

/** Where each body stands on its orbit in the nearby systems: ours (their phases are unknown or beside the point). */
const phase = (id: string) => ([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 628) / 100;
const periOf = (id: string) => phase(`${id}-peri`) * (180 / Math.PI);

const starBody = (s: SkyStar, x: number, y: number, r: number): ChartBody => ({ id: s.id, name: s.name, kind: "estrella", x, y, r, outer: r, colour: starColour(s.tempK), ring: false, label: s.label, caption: s.spectral });
const planetBody = (p: SkyPlanet, at0: ChartPoint, r: number, colour: number): ChartBody => ({
  id: p.id,
  name: p.name,
  kind: "planeta",
  ...at0,
  r,
  outer: r,
  colour,
  ring: false,
  label: p.label,
  ...(p.label === "en desarrollo" ? { caption: "candidato" } : {}),
});

/** Alpha Centauri (east face): A and B round their centre of mass, at 10 m an AU; Proxima and its planets in a frame. */
export function alfaCentauriChart(): SkyChart {
  const S = ALFA_CENTAURI;
  const [A, B, P] = S.stars as [SkyStar, SkyStar, SkyStar];
  const mPerAU = 9;
  const M = A.massSun + B.massSun;
  const bary = { x: -40, y: 20 };
  const peri = 200;
  const E = 2.3;
  const aA = AB_ORBIT.aAU * (B.massSun / M) * mPerAU;
  const aB = AB_ORBIT.aAU * (A.massSun / M) * mPerAU;
  // B on its ellipse; A opposite (periapsis the other way).
  const pB = at(aB, AB_ORBIT.e, peri, E, bary.x, bary.y);
  const pA = at(aA, AB_ORBIT.e, peri + 180, E, bary.x, bary.y);
  const rA = 10;
  const rB = (rA * B.radiusSun) / A.radiusSun;
  const ab = S.planets.find((p) => p.host === A.id)!;
  const abAM = ab.aAU * mPerAU * 1.6;
  const bodies: ChartBody[] = [starBody(A, pA.x, pA.y, rA), starBody(B, pB.x, pB.y, rB)];
  const orbits: ChartOrbit[] = [
    { id: "orbita-a", pts: ellipse(aA, AB_ORBIT.e, peri + 180, 160, bary.x, bary.y), aM: aA, e: AB_ORBIT.e, kind: "estrella", candidate: false },
    { id: "orbita-b", pts: ellipse(aB, AB_ORBIT.e, peri, 160, bary.x, bary.y), aM: aB, e: AB_ORBIT.e, kind: "estrella", candidate: false },
    { id: ab.id, pts: ellipse(abAM, ab.e, periOf(ab.id), 96, pA.x, pA.y), aM: abAM, e: ab.e, kind: "planeta", candidate: true },
  ];
  bodies.push(planetBody(ab, at(abAM, ab.e, periOf(ab.id), phase(ab.id), pA.x, pA.y), 3.5, 0xd8c28a));
  // Proxima, in its frame at ~1000 m an AU (its b at 52 m): 13 000 AU away, out of scale.
  const inset = { id: "proxima-recuadro", title: "Próxima Centauri · 4,25 años luz · a 13 000 UA de A y B", x: 170, y: -190, r: 72 };
  const pm = 1070;
  bodies.push(starBody(P, inset.x, inset.y, 6));
  for (const p of S.planets.filter((q) => q.host === P.id)) {
    const aM = p.aAU * pm;
    orbits.push({ id: p.id, pts: ellipse(aM, p.e, periOf(p.id), 96, inset.x, inset.y), aM, e: p.e, kind: "planeta", candidate: false });
    bodies.push(planetBody(p, at(aM, p.e, periOf(p.id), phase(p.id), inset.x, inset.y), p.massEarth > 1 ? 3.6 : 2.8, p.massEarth > 1 ? 0xc77a54 : 0xa89080));
  }
  return {
    id: S.id,
    face: S.face,
    title: "Alfa Centauri",
    subtitle: "4,34 años luz · tres estrellas",
    scaleNote: "A y B: 1 UA = 9 m; Próxima: 1 UA = 1 km; tamaños aumentados",
    zoom: zoomOf(S, "hacia el centro de la galaxia y el sur"),
    pointers: [],
    bodies,
    orbits,
    belts: [],
    insets: [inset],
  };
}

/** Barnard's star (west face): its four planets at 7 km an AU, the star at its real size, the planets enlarged. */
export const BARNARD_M_PER_AU = 7000;
export function barnardChart(): SkyChart {
  const S = BARNARD;
  const star = S.stars[0]!;
  const c = { x: 0, y: -10 };
  const R_SUN_AU = 0.00465047;
  const bodies: ChartBody[] = [starBody(star, c.x, c.y, star.radiusSun * R_SUN_AU * BARNARD_M_PER_AU)];
  const orbits: ChartOrbit[] = [];
  for (const p of S.planets) {
    const aM = p.aAU * BARNARD_M_PER_AU;
    orbits.push({ id: p.id, pts: ellipse(aM, p.e, periOf(p.id), 160, c.x, c.y), aM, e: p.e, kind: "planeta", candidate: false });
    bodies.push(planetBody(p, at(aM, p.e, periOf(p.id), phase(p.id), c.x, c.y), 5, 0xb08868));
  }
  return {
    id: S.id,
    face: S.face,
    title: "Estrella de Barnard",
    subtitle: "5,96 años luz · cuatro planetas (2025)",
    scaleNote: "1 UA = 7 km: la estrella a su tamaño real, los planetas aumentados; Mercurio iría a 2,7 km",
    zoom: zoomOf(S, "hacia el centro de la galaxia, sobre su plano"),
    pointers: [],
    bodies,
    orbits,
    belts: [],
    insets: [],
  };
}

/** Epsilon Eridani (south face): Ran, Ægir and its dust, distances in square root (as the solar system), K = 34. */
export const EPS_K = 34;
export function epsilonEridaniChart(): SkyChart {
  const S = EPSILON_ERIDANI;
  const star = S.stars[0]!;
  const sc = sqrtScale(EPS_K);
  const bodies: ChartBody[] = [starBody(star, 0, 0, 10)];
  const orbits: ChartOrbit[] = [];
  for (const p of S.planets) {
    const aM = sc(p.aAU);
    orbits.push({ id: p.id, pts: ellipse(aM, p.e, periOf(p.id), 160), aM, e: p.e, kind: "planeta", candidate: false });
    bodies.push(planetBody(p, at(aM, p.e, periOf(p.id), phase(p.id)), 7, 0xd9b07a));
  }
  const belts = S.belts.map((b): ChartBelt => ({ id: b.id, name: b.name, x: 0, y: 0, r0: sc(b.a0AU), r1: sc(b.a1AU), label: b.label }));
  return {
    id: S.id,
    face: S.face,
    title: "Épsilon Eridani",
    subtitle: "10,5 años luz · una estrella joven con su Júpiter y su polvo",
    scaleNote: "Distancias en raíz cuadrada, como el sistema solar; tamaños aumentados",
    zoom: zoomOf(S, "hacia el borde de la galaxia, bajo su plano"),
    pointers: [],
    bodies,
    orbits,
    belts,
    insets: [],
  };
}

/** The four faces' charts. */
export function skyCharts(): SkyChart[] {
  return [solarChart(), alfaCentauriChart(), barnardChart(), epsilonEridaniChart()];
}

// ─── The Milky Way over the whole sky, Sagittarius A* at the apex ───

/**
 * REAL: ~100 000 ly across (NASA Imagine the Universe); the Sun ~27 000 ly from the centre (GRAVITY 2022, R₀ = 8277 pc);
 * two major arms (Scutum-Centaurus, Perseus) from the ends of a central bar, two minor (Norma, Sagittarius), the Sun in
 * the Orion Spur between Perseus and Sagittarius, ~10 000 ly long (NASA/JPL PIA10748, 2008; OpenStax Astronomy 25.2).
 * The drawing (nuestro): logarithmic spirals of 12° fitted to those distances, seen face on from the north galactic pole
 * (it turns clockwise, its arms trailing), the Sun towards the north face, in light-years from Sagittarius A* (x and y
 * as on the sky's chart: DOME). On the sky: its scale puts the Sun exactly at the solar system's window (galaxyDome).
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

export const SGR_A = {
  massSun: 4.3e6,
  /** Drawn radius on the sky's chart, degrees from the apex (its shadow is ~50 microarcseconds across: out of scale). */
  drawnDeg: 3.4,
  source: "GRAVITY Collaboration 2022, A&A 657 L12 (4,30 millones de masas solares); Event Horizon Telescope, 12-05-2022 (ESO eso2208, https://eso.org/public/news/eso2208)",
  label: "real" as Reality,
} as const;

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

/** The sky's chart per light-year of the galaxy: the Sun falls on the solar system's window's centre. */
export const DOME_PER_LY = (() => {
  const c = facePoint(2, 0, SKY.window.s);
  const p = domePoint(c);
  return Math.hypot(p.x, p.y) / MILKY.sunLy;
})();

/** Where a point of the galaxy (ly from Sagittarius A*, as milkyWay) falls on the sky's chart. */
export const galaxyDome = (p: ChartPoint): ChartPoint => ({ x: p.x * DOME_PER_LY, y: p.y * DOME_PER_LY });
