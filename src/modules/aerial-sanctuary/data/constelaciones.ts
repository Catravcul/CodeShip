import { hallHit, type Vec } from "./muros-nave";
import { DOME, SGR_A, type ChartPoint } from "./cielo-nave";

/**
 * THE CONSTELLATIONS ROUND SAGITTARIUS A* (D17, D31, Berón 2026-12-09: «¿sería recomendable unir los puntos de las
 * constelaciones con una línea para dibujarlos? O hay mejor manera de hacerlos visibles? En mi mente rodearían a
 * Sagitario A*»; answered: thin faint lines with the name small, as the IAU's figures; round Sagittarius A* are truly
 * Sagittarius, Scorpius and Ophiuchus).
 *
 * REAL: the stars (Hipparcos positions, J2000, and magnitudes), the figures that join them (Stellarium's «modern» sky
 * culture, after the IAU's constellations; Serpens: only its tail, Serpens Cauda, the half by the galaxy's centre) and
 * where Sagittarius A* is among them. OURS: how they are laid on the upper faces (D31, Berón 2026-12-09: «cambia de lado
 * Sagitario A* con la Vía Láctea… queda mejor en el techo»; T36 had them round the lower point): the sky round
 * Sagittarius A* as seen from the Earth (north up, east to the left) for whoever comes in by the south gates and looks
 * up, centred on the apex, where its image is, angles from it CONSTELLATION_SCALE times the real ones (so the Teapot's
 * spout clears its drawing), on the same chart as the upper sky (data/cielo-nave.ts DOME, azimuthal equidistant from the
 * middle of the lake's surface): the sky's north towards the south face (the gates', the top of their view of the
 * apex), its east towards the east one. Drawn by adapters/three/s3-wall-art.ts (the lines, with the planets' orbits, one
 * draw call; the stars, one; the names on the upper chart).
 */

/** Sagittarius A* on the sky (ICRS, J2000). REAL. */
export const SGR_A_SKY = {
  raDeg: 266.41684,
  decDeg: -29.00781,
  source: "SIMBAD, Sgr A* (ICRS 17h45m40,04s −29°00′28,2″; Reid y Brunthaler 2004, ApJ 616, 872)",
} as const;

/** The angles round Sagittarius A* on the upper chart, times the real ones (ours: 1 would be the sky's own size). */
export const CONSTELLATION_SCALE = 1.3;

/** How far in front of the upper faces the figures run, m (as the orbits: data/muros-nave.ts MURAL_SCALE.orbitPullM). */
export const CONSTELLATION_PULL_M = 0.9;

export const CONSTELLATION_SOURCE =
  "Figuras: Stellarium, cultura del cielo «moderna» (skycultures/modern/index.json, https://github.com/Stellarium/stellarium), según las 88 constelaciones de la IAU (https://www.iau.org/public/themes/constellations/); posiciones y magnitudes: catálogo Hipparcos (ESA 1997, SP-1200), por d3-celestial (data/stars.6.json, https://github.com/ofrohn/d3-celestial); nombres de las estrellas: IAU WGSN";

/** A star: its Hipparcos number, right ascension and declination (J2000, degrees), V magnitude and its name. REAL. */
export interface SkyStar {
  readonly hip: number;
  readonly raDeg: number;
  readonly decDeg: number;
  readonly mag: number;
  readonly name: string;
}

const STAR_ROWS: readonly (readonly [number, number, number, number, string])[] = [
  [78265, 239.713, -26.114, 2.89, "π Sco Fang"],
  [78401, 240.083, -22.622, 2.29, "δ Sco Dschubba"],
  [78820, 241.359, -19.805, 2.56, "β1 Sco Acrab"],
  [79882, 244.580, -4.692, 3.23, "ε Oph Yed Posterior"],
  [80763, 247.352, -26.432, 1.06, "α Sco Antares"],
  [81266, 248.971, -28.216, 2.82, "τ Sco Paikauhale"],
  [81377, 249.290, -10.567, 2.54, "ζ Oph Saik"],
  [82363, 252.447, -59.041, 3.77, "η Ara"],
  [82396, 252.541, -34.293, 2.29, "ε Sco Larawag"],
  [82514, 252.968, -38.047, 3.00, "μ1 Sco Xamidimura"],
  [82671, 253.499, -42.362, 4.70, "ζ1 Sco"],
  [83000, 254.417, 9.375, 3.19, "κ Oph"],
  [83081, 254.655, -55.990, 3.12, "ζ Ara"],
  [84012, 257.594, -15.725, 2.43, "η Oph Sabik"],
  [84143, 258.038, -43.239, 3.32, "η Sco"],
  [84880, 260.207, -12.847, 4.32, "ν Ser"],
  [85258, 261.325, -55.530, 2.84, "β Ara"],
  [85267, 261.349, -56.378, 3.31, "γ Ara"],
  [85727, 262.775, -60.684, 3.60, "δ Ara"],
  [85755, 262.854, -23.963, 4.78, "c Oph"],
  [85792, 262.960, -49.876, 2.84, "α Ara Choo"],
  [85927, 263.402, -37.104, 1.62, "λ Sco Shaula"],
  [86032, 263.734, 12.560, 2.08, "α Oph Rasalhague"],
  [86228, 264.330, -42.998, 1.86, "θ Sco Sargas"],
  [86263, 264.397, -15.399, 3.54, "ξ Ser"],
  [86565, 265.354, -12.875, 4.24, "ο Ser"],
  [86670, 265.622, -39.030, 2.39, "κ Sco Mula"],
  [86742, 265.868, 4.567, 2.76, "β Oph Cebalrai"],
  [87072, 266.890, -27.831, 4.53, "3 Sgr"],
  [87073, 266.896, -40.127, 2.99, "ι1 Sco Girtab"],
  [88048, 269.757, -9.774, 3.32, "ν Oph Sinistra"],
  [88635, 271.452, -30.424, 2.98, "γ2 Sgr Alnasl"],
  [88670, 271.531, -8.324, 5.84, ""],
  [88714, 271.658, -50.092, 3.65, "θ Ara"],
  [89341, 273.441, -21.059, 3.84, "μ Sgr Polis"],
  [89642, 274.407, -36.762, 3.10, "η Sgr Hamalwarid"],
  [89931, 275.249, -29.828, 2.72, "δ Sgr Kaus Media"],
  [89962, 275.327, -2.899, 3.23, "η Ser"],
  [90185, 276.043, -34.385, 1.79, "ε Sgr Kaus Australis"],
  [90441, 276.802, 0.196, 5.20, "d Ser"],
  [90496, 276.993, -25.422, 2.82, "λ Sgr Kaus Borealis"],
  [90595, 277.299, -14.566, 4.67, "γ Sct"],
  [90887, 278.089, -39.704, 5.16, ""],
  [91117, 278.802, -8.244, 3.85, "α Sct"],
  [91875, 280.946, -38.323, 5.11, "λ CrA"],
  [92041, 281.414, -26.991, 3.17, "φ Sgr Namalsadirah"],
  [92175, 281.794, -4.748, 4.22, "β Sct"],
  [92202, 281.871, -5.705, 5.38, "R Sct"],
  [92814, 283.680, -15.603, 5.08, ""],
  [92855, 283.816, -26.297, 2.05, "σ Sgr Nunki"],
  [92946, 284.055, 4.204, 4.62, "θ1 Ser Alya"],
  [92953, 284.071, -42.711, 5.35, ""],
  [92989, 284.169, -37.343, 5.36, "V0686 CrA"],
  [93085, 284.433, -21.107, 3.52, "ξ2 Sgr"],
  [93174, 284.681, -37.107, 4.83, "ε CrA"],
  [93506, 285.653, -29.880, 2.60, "ζ Sgr Ascella"],
  [93542, 285.779, -42.095, 4.74, "ζ CrA"],
  [93683, 286.171, -21.741, 3.76, "ο Sgr Manubrij"],
  [93825, 286.605, -37.063, 4.23, "γ CrA"],
  [93864, 286.735, -27.670, 3.32, "τ Sgr"],
  [94005, 287.087, -40.497, 4.57, "δ CrA"],
  [94114, 287.368, -37.904, 4.11, "α CrA Meridiana"],
  [94160, 287.507, -39.341, 4.10, "β CrA"],
  [94820, 289.409, -18.953, 4.88, "d Sgr"],
  [95168, 290.418, -17.847, 3.92, "ρ1 Sgr"],
  [95294, 290.805, -44.800, 4.27, "β2 Sgr Arkab Posterior"],
  [95347, 290.972, -40.616, 3.96, "α Sgr Rukbat"],
  [96406, 294.007, -24.719, 5.64, "h1 Sgr"],
  [98032, 298.815, -41.868, 4.12, "ι Sgr"],
  [98412, 299.934, -35.276, 4.37, "θ1 Sgr"],
  [98688, 300.664, -27.710, 4.43, "c Sgr Terebellum"],
];
export const SKY_STARS: readonly SkyStar[] = STAR_ROWS.map(([hip, raDeg, decDeg, mag, name]) => ({ hip, raDeg, decDeg, mag, name }));

/** A constellation's figure: its stars joined by lines (each a run of Hipparcos numbers). REAL (Stellarium, IAU). */
export interface Constellation {
  readonly id: string;
  /** The IAU's abbreviation. */
  readonly abbr: string;
  /** Its name in Spanish, as written on the chart. */
  readonly name: string;
  readonly latin: string;
  readonly lines: readonly (readonly number[])[];
}

/** Sagittarius, Scorpius and Ophiuchus, which hold the galaxy's centre among them, and their neighbours round it. */
export const CONSTELLATIONS: readonly Constellation[] = [
  { id: "sagitario", abbr: "Sgr", name: "Sagitario", latin: "Sagittarius", lines: [[89931, 90496], [89642, 90185, 88635, 87072], [88635, 89931, 90185, 93506, 92041, 89931], [92041, 90496, 89341], [93506, 93864, 92855, 92041], [92855, 93085, 93683, 94820, 95168], [93864, 96406, 98688, 98412, 98032, 95347], [98032, 95294]] },
  { id: "escorpio", abbr: "Sco", name: "Escorpio", latin: "Scorpius", lines: [[85927, 86670, 87073, 86228, 84143, 82671, 82514, 82396, 81266, 80763, 78401], [80763, 78265], [80763, 78820]] },
  { id: "ofiuco", abbr: "Oph", name: "Ofiuco", latin: "Ophiuchus", lines: [[86032, 86742], [84012, 86742], [86032, 83000, 79882, 81377, 84012, 85755]] },
  { id: "serpiente", abbr: "Ser", name: "Serpiente (cola)", latin: "Serpens Cauda", lines: [[92946, 90441, 89962, 88670, 88048, 86565, 86263, 84880]] },
  { id: "escudo", abbr: "Sct", name: "Escudo", latin: "Scutum", lines: [[92175, 92202, 92814, 90595, 91117, 92175]] },
  { id: "corona-austral", abbr: "CrA", name: "Corona Austral", latin: "Corona Australis", lines: [[91875, 92989, 93174, 93825, 94114, 94160, 94005, 93542, 92953], [91875, 90887]] },
  { id: "altar", abbr: "Ara", name: "Altar", latin: "Ara", lines: [[88714, 85792, 83081, 82363, 85727, 85267, 85258, 88714]] },
];

const RAD = Math.PI / 180;
const unitOf = (raDeg: number, decDeg: number): Vec => ({
  x: Math.cos(decDeg * RAD) * Math.cos(raDeg * RAD),
  y: Math.cos(decDeg * RAD) * Math.sin(raDeg * RAD),
  z: Math.sin(decDeg * RAD),
});

/** The angle on the sky between a point and Sagittarius A*, degrees. */
export function fromSgrDeg(raDeg: number, decDeg: number): number {
  const a = unitOf(raDeg, decDeg);
  const b = unitOf(SGR_A_SKY.raDeg, SGR_A_SKY.decDeg);
  return Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z))) / RAD;
}

/**
 * Where a point of the sky falls on the upper chart (data/cielo-nave.ts DOME: |c| = its angle from the apex over
 * thetaMaxDeg, x towards the east wall, y towards the north one): azimuthal equidistant round Sagittarius A*, its
 * distance CONSTELLATION_SCALE times the real one, the sky's north to the chart's south and its east to the chart's east.
 * Seen from the south gates looking up (the top of the view towards the south face, the east wall to the left), as on
 * the Earth: north up, east to the left, never mirrored.
 */
export function skyChart(raDeg: number, decDeg: number): ChartPoint {
  const d0 = SGR_A_SKY.decDeg * RAD;
  const d = decDeg * RAD;
  const dra = (raDeg - SGR_A_SKY.raDeg) * RAD;
  const rho = fromSgrDeg(raDeg, decDeg);
  // Position angle, from the north through the east.
  const pa = Math.atan2(Math.sin(dra) * Math.cos(d), Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(dra));
  const r = (CONSTELLATION_SCALE * rho) / DOME.thetaMaxDeg;
  return { x: r * Math.sin(pa), y: -r * Math.cos(pa) };
}

/** The direction from the upper chart's eye (DOME.eye) of a chart point. */
export function apexDir(c: ChartPoint): Vec {
  const r = Math.hypot(c.x, c.y);
  const th = r * DOME.thetaMaxDeg * RAD;
  if (r < 1e-12) return { x: 0, y: 1, z: 0 };
  return { x: (Math.sin(th) * c.x) / r, y: Math.cos(th), z: (Math.sin(th) * c.y) / r };
}

/** The world point of a chart point on the upper half (its faces or walls), CONSTELLATION_PULL_M in front of them. */
export function apexWorld(c: ChartPoint, pull = CONSTELLATION_PULL_M): Vec {
  const n = apexDir(c);
  const h = hallHit(n);
  return { x: h.x - n.x * pull, y: h.y - n.y * pull, z: h.z - n.z * pull };
}

const starOf = new Map(SKY_STARS.map((s) => [s.hip, s]));
/** A star by its Hipparcos number. */
export const skyStar = (hip: number): SkyStar => {
  const s = starOf.get(hip);
  if (!s) throw new Error(`HIP ${hip} no está en SKY_STARS`);
  return s;
};

/** A great circle's points between two stars, every `stepDeg` or less, on the upper chart. */
function arc(a: SkyStar, b: SkyStar, stepDeg: number): ChartPoint[] {
  const p = unitOf(a.raDeg, a.decDeg);
  const q = unitOf(b.raDeg, b.decDeg);
  const om = Math.acos(Math.max(-1, Math.min(1, p.x * q.x + p.y * q.y + p.z * q.z)));
  const n = Math.max(1, Math.ceil(om / RAD / stepDeg));
  const out: ChartPoint[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = Math.sin(om);
    const ka = s < 1e-9 ? 1 - t : Math.sin((1 - t) * om) / s;
    const kb = s < 1e-9 ? t : Math.sin(t * om) / s;
    const x = ka * p.x + kb * q.x;
    const y = ka * p.y + kb * q.y;
    const z = ka * p.z + kb * q.z;
    out.push(skyChart(Math.atan2(y, x) / RAD, Math.asin(z / Math.hypot(x, y, z)) / RAD));
  }
  return out;
}

/** Every line of every figure as a run of chart points (following the sky's great circles, every `stepDeg`). */
export function constellationPaths(stepDeg = 2): { id: string; pts: ChartPoint[] }[] {
  const out: { id: string; pts: ChartPoint[] }[] = [];
  for (const c of CONSTELLATIONS)
    for (const run of c.lines)
      for (let i = 0; i + 1 < run.length; i++) out.push({ id: c.id, pts: arc(skyStar(run[i]!), skyStar(run[i + 1]!), stepDeg) });
  return out;
}

/** How far out from Sagittarius A* a figure's name goes past the middle of its stars, chart units (~5°: off its lines). */
const LABEL_OUT = 0.065;
/** Where a figure's name goes on the chart: the middle of its stars, a little farther from Sagittarius A* (ours). */
export function constellationLabel(c: Constellation): ChartPoint {
  const hips = [...new Set(c.lines.flat())];
  const pts = hips.map((h) => {
    const s = skyStar(h);
    return skyChart(s.raDeg, s.decDeg);
  });
  const m = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
  const r = Math.hypot(m.x, m.y) || 1;
  return { x: m.x + (m.x / r) * LABEL_OUT, y: m.y + (m.y / r) * LABEL_OUT };
}

/** Sagittarius A*'s drawing on the upper chart reaches this far from the apex, degrees (its dark round it: s3-wall-art.ts). */
export const SGR_A_DRAWN_REACH_DEG = SGR_A.drawnDeg * 1.55;
