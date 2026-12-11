import { ESFERA, type Vec } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA } from "./agujero-negro";

export { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA };
import { circular, comprimido, eclipticaAEsfera, ecuatorialAEcliptica, enMarco, giro, poloDe, type Ejes, type Orbita, type V3 } from "../domain/orbitas";

/**
 * EL CENTRO GALÁCTICO (D43, D48, T50; D78, T68; docs/design/montana-hueca.md «El sistema solar en el centro»).
 *
 * Berón (2026-12-10, D43): «los murales pasen a ser objetos 3D, ¿quizás estatuas? Y estarían dentro de esferas
 * transparentes que harían de marco; las esferas deben rotar y orbitar similar a los planetas reales…». D78 (2026-12-11):
 * «puedes mover el agujero negro al extremo opuesto a la vía láctea y que el sistema solar vaya en el centro y ya no gire
 * alrededor del agujero negro, entonces agrandar todas las esferas, tiene todo el centro disponible… el sistema solar es
 * el protagonista del lugar y deben crecer sus esferas para ser visibles a la distancia como cuando eran murales».
 *
 * SAGITTARIUS A* (as the EHT saw it) is at the sphere's lower pole, opposite the Milky Way painted overhead (T59). The
 * SUN, in its sphere, is in the hall's MIDDLE, still (it no longer goes round the black hole); round it, the eight
 * planets in theirs, on their orbits (real inclinations and nodes, J2000) in the ecliptic, which is the hall's level;
 * each planet turns on its real pole (IAU), at its real rate (Venus and Uranus the other way). The periods compressed
 * by ONE power law (`LEY`, domain/orbitas.ts `comprimido`): the fifth root of the real ratios, a year a minute. The
 * Sun's inside stands still (its floors, D79: data/pisos-esfera.ts, are inside it). Each sphere holds its mural as
 * statues (D77: data/estatuas.ts).
 *
 * Sizes (nuestro, D78): the Sun's sphere `ESCALA.solRadio`, the biggest thing in the hall (it holds the sanctuary's
 * floors between its terraces of statues); the planets as big as fits: their orbits, each the one before plus both radii
 * and `margen`, reach `ESCALA.alcance` from the middle (the wall at ESFERA.r), so `parte` (the planets' share of their
 * murals on the wall) comes out of that (centro-galactico.test.ts). Sizes between planets: T36's square root.
 */

const RAD = Math.PI / 180;

/**
 * SAGITTARIUS A* (REAL: its mass and its look; its size here, ours: the real shadow is ~50 microarcseconds seen from the
 * Earth). The EHT image (2022): a dark shadow in a bright ring with three knots; the shadow's radius √27 GM/c² (5,2 of its
 * gravitational radii), the innermost stable orbit of its disc 6 GM/c² (no spin): the disc starts 1,15 shadows out.
 * Its photon ring (drawn facing whoever looks: adapters/three/s3-centro-galactico.ts) is the EHT's look from every side;
 * its disc, nearly in the galaxy's plane (level), tilted `discoDeg` towards the gates: from the solar system over it,
 * seen nearly face-on. Its size: data/agujero-negro.ts (D58, T57).
 */
export const AGUJERO_NEGRO = {
  centro: { x: ESFERA.centre.x, y: ESFERA.centre.y - AGUJERO_NEGRO_POLO.bajoCentro, z: ESFERA.centre.z } as Vec,
  /** The shadow's radius, m (ours: D58). */
  sombra: AGUJERO_NEGRO_TALLA.sombra,
  /** The disc, from its innermost stable orbit out, m. */
  discoDentro: AGUJERO_NEGRO_TALLA.sombra * (6 / Math.sqrt(27)),
  discoFuera: AGUJERO_NEGRO_TALLA.discoFuera,
  /** How far its disc's normal leans from the vertical towards the gates (south), degrees (ours). */
  discoDeg: 12,
  /** How far its disc and its glow reach from its middle, m (nothing of the solar system nor of the floors nearer). */
  alcance: AGUJERO_NEGRO_TALLA.alcance,
  masaSoles: 4.3e6,
  source:
    "Event Horizon Telescope Collaboration 2022, ApJL 930 L12 (imagen de Sgr A*, anillo de 51,8 μas; inclinación favorecida < 50°); GRAVITY Collaboration 2022, A&A 657 L12 (4,30 millones de masas solares); sombra √27 GM/c² e órbita estable más interna 6 GM/c² (Bardeen 1973)",
  label: "real",
} as const;

/** The disc's normal (unit), in the hall. */
export const discoNormal = (): V3 => ({ x: 0, y: Math.cos(AGUJERO_NEGRO.discoDeg * RAD), z: -Math.sin(AGUJERO_NEGRO.discoDeg * RAD) });

/**
 * THE COMPRESSION (nuestro): a real period of P days lasts `base` × (P / 1 year)^k seconds of the game. A year, a minute;
 * the fifth root keeps the order and lets every motion be seen without dizziness: the Earth's day 18 s, Jupiter's 15 s,
 * Venus' 55 s backwards, the Sun's 35 s; Mercury's year 45 s, Neptune's 2 min 46 s; the galaxy's year 47 min.
 */
export const LEY = { base: 60, k: 0.2 } as const;

/** A sphere of the solar system: its body, its size here, its orbit and its turn. */
export interface Cuerpo {
  readonly id: string;
  readonly name: string;
  /** Its glass sphere's radius, m (round its mural: `mural.r` × `mural.sx` and some air). */
  readonly radio: number;
  /** How far out anything of it goes from its middle (its glass), m. */
  readonly alcance: number;
  /**
   * Its mural (D77, T68: as statues on terraces, data/estatuas.ts): a disc of radius `r` m (its body; Saturn's rings out
   * to `sx` of it, as painted on the wall), its plane through the pole, `z` m from the middle towards its face (the Sun's,
   * forward: its floors behind it, D79); a planet's turns with it and shows its face to every side in a day.
   */
  readonly mural: { readonly r: number; readonly sx: number; readonly z: number };
  /** Its orbit round the Sun (none for the Sun): radius (ours) and elements (REAL, JPL, J2000). */
  readonly orbita?: Orbita;
  /** Its sidereal year, days (REAL, NASA). */
  readonly añoDias?: number;
  /** Its pole: right ascension and declination, J2000, degrees (REAL, IAU WGCCRE 2015). */
  readonly polo: { readonly ra: number; readonly dec: number };
  /** Its sidereal day, days; negative, retrograde (REAL, IAU: 360° / Ẇ). */
  readonly diaDias: number;
  /** Its obliquity to its orbit, degrees (REAL, NASA: to check the pole and the sense). */
  readonly oblicuidad: number;
}

/** The planets' murals on the wall (T36–T42): Mercury's radius `mercurioDeg` seen from the middle, the rest by the square root of the real diameters (k); Saturn's rings out to `saturnoSx`. */
const MURAL_DEG = { mercurioDeg: 4.5, k: 0.5, saturnoSx: 1.45 } as const;
/** A mural's body radius on the wall, m (its angle from the middle). */
const muralEnPared = (deg: number) => ESFERA.r * Math.sin(deg * RAD);
const enPared = (id: string): number => {
  const p = MURAL_PLANETS.find((q) => q.id === id)!;
  return muralEnPared(MURAL_DEG.mercurioDeg * (p.diameter / MURAL_PLANETS[0]!.diameter) ** MURAL_DEG.k);
};
const sxDe = (id: string) => (id === "saturno" ? MURAL_DEG.saturnoSx : 1);

/**
 * THE SIZES (D78, T68; before, D57's 0,095 of the wall under the black hole). The solar system fills the hall's middle:
 * the Sun's sphere `solRadio` m (it holds the sanctuary's floors between its terraces of statues, D79), the planets each
 * `parte` of its mural on the wall (Mercury 80 m, Jupiter 423 m, Saturn's rings 1,45 of its body), as big as fits with
 * their orbits reaching `alcance` m from the middle (the wall at 1025 m): `parte` comes out of it. `aire`: the glass round
 * the mural; `margen`: between two spheres, m.
 */
export const ESCALA = (() => {
  const solRadio = 340;
  // The Sun's mural stands `solPlano` of its radius forward (its face to the south), the floors behind it (D79).
  const solPlano = 0.3;
  const aire = 1.06;
  const margen = 4;
  const alcance = 985;
  // reach = Sun + Σ 2·rᵢ + N·margen (each orbit the one before plus both radii and the margin), rᵢ = parte · wallᵢ · sxᵢ · aire.
  const suma = MURAL_PLANETS.reduce((s, p) => s + 2 * enPared(p.id) * sxDe(p.id) * aire, 0);
  const parte = (alcance - solRadio - MURAL_PLANETS.length * margen) / suma;
  return { solRadio, solPlano, aire, margen, alcance, parte, saturnoSx: MURAL_DEG.saturnoSx, mercurioDeg: MURAL_DEG.mercurioDeg, k: MURAL_DEG.k } as const;
})();
/** A mural's body radius in its sphere, m. */
export const muralRadio = (id: string): number =>
  id === "sol" ? (ESCALA.solRadio * Math.sqrt(1 - ESCALA.solPlano ** 2)) / ESCALA.aire : ESCALA.parte * enPared(id);

export const CUERPOS_SOURCE =
  "NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J2000: inclinación, nodo, longitud media); B. A. Archinal et al. 2018, Celest. Mech. Dyn. Astr. 130:22 (IAU WGCCRE 2015: polos y rotación; Marte, el de 2009: Archinal et al. 2011, 109:101); NASA Saturnian Rings Fact Sheet (anillos C, B, división de Cassini, A); NASA Sun Fact Sheet (rotación 25,38 días, 7,25° a la eclíptica)";

/** Each planet's real data, in order from the Sun: [elements (i, Ω, L0), year, pole, day, obliquity]. */
const REAL: Readonly<Record<string, { i: number; node: number; L0: number; año: number; ra: number; dec: number; dia: number; obl: number }>> = {
  mercurio: { i: 7.00497902, node: 48.33076593, L0: 252.2503235, año: 87.969, ra: 281.0103, dec: 61.4155, dia: 360 / 6.1385108, obl: 0.034 },
  venus: { i: 3.39467605, node: 76.67984255, L0: 181.9790995, año: 224.701, ra: 272.76, dec: 67.16, dia: -360 / 1.4813688, obl: 177.36 },
  tierra: { i: 0, node: 0, L0: 100.46457166, año: 365.256, ra: 0, dec: 90, dia: 360 / 360.9856235, obl: 23.44 },
  marte: { i: 1.84969142, node: 49.55953891, L0: -4.55343205, año: 686.98, ra: 317.68143, dec: 52.8865, dia: 360 / 350.891982443297, obl: 25.19 },
  jupiter: { i: 1.30439695, node: 100.47390909, L0: 34.39644051, año: 4332.589, ra: 268.056595, dec: 64.495303, dia: 360 / 870.536, obl: 3.13 },
  saturno: { i: 2.48599187, node: 113.66242448, L0: 49.95424423, año: 10759.22, ra: 40.589, dec: 83.537, dia: 360 / 810.7939024, obl: 26.73 },
  urano: { i: 0.77263783, node: 74.01692503, L0: 313.23810451, año: 30685.4, ra: 257.311, dec: -15.175, dia: -360 / 501.1600928, obl: 97.77 },
  neptuno: { i: 1.77004347, node: 131.78422574, L0: -55.12002969, año: 60189, ra: 299.36, dec: 43.46, dia: 360 / 536.3128492, obl: 28.32 },
};

/**
 * The Sun and the eight planets. Each orbit, the one before it plus both reaches and ESCALA.margen (nuestro: the order
 * real, the spacing just what keeps them from ever touching): Mercury ~320 m from the Sun's middle, Neptune ~940 m.
 */
export const CUERPOS: readonly Cuerpo[] = (() => {
  const solR = muralRadio("sol");
  const sol: Cuerpo = { id: "sol", name: "El Sol", radio: ESCALA.solRadio, alcance: ESCALA.solRadio, mural: { r: solR, sx: 1, z: ESCALA.solPlano * ESCALA.solRadio }, polo: { ra: 286.13, dec: 63.87 }, diaDias: 360 / 14.1844, oblicuidad: 7.25 };
  const out: Cuerpo[] = [sol];
  let a = 0;
  let prev = sol.alcance;
  for (const p of MURAL_PLANETS) {
    const r = REAL[p.id]!;
    const m = muralRadio(p.id);
    const sx = sxDe(p.id);
    const radio = m * sx * ESCALA.aire;
    a += prev + radio + ESCALA.margen;
    prev = radio;
    out.push({ id: p.id, name: p.name, radio, alcance: radio, mural: { r: m, sx, z: 0 }, orbita: { a, incDeg: r.i, nodeDeg: r.node, L0Deg: r.L0 }, añoDias: r.año, polo: { ra: r.ra, dec: r.dec }, diaDias: r.dia, oblicuidad: r.obl });
  }
  return out;
})();

/**
 * THE SOLAR SYSTEM'S SPHERES AS DATA, for whoever makes them bubbles one can go into (T60, D60: walk.ts, vuelo-esferas.ts
 * read them here): each one's id and glass radius, m. Their middles at a time: `sistemaSolarEn(t)`.
 */
export const ESFERAS_SISTEMA_SOLAR: readonly { readonly id: string; readonly radio: number }[] = CUERPOS.map((c) => ({ id: c.id, radio: c.radio }));
/** The Sun's sphere (still, in the hall's middle): where the floors are (D79). */
export const SOL = CUERPOS[0]!;

/** How far out the solar system reaches from the Sun's middle (Neptune's orbit and sphere), m. */
export const alcanceSistema = (): number => Math.max(...CUERPOS.map((c) => (c.orbita?.a ?? 0) + c.alcance));
/** How far over and under the hall's level a planet's sphere ever goes (its orbit's inclination and its radius), m. */
export const grosorSistema = (): number => Math.max(...CUERPOS.filter((c) => c.orbita).map((c) => c.orbita!.a * Math.sin(c.orbita!.incDeg * RAD) + c.alcance));

/** The game's period of a real one (days; LEY), s. */
export const periodo = (days: number): number => comprimido(days, LEY);

/** From the ecliptic and the equatorial frames to the hall's (fixed): the ecliptic is the hall's level (D78). */
const deEcliptica = (v: V3) => eclipticaAEsfera(v);
const deEcuatorial = (v: V3) => deEcliptica(ecuatorialAEcliptica(v));
/** The ecliptic's axes in the hall (its north pole up). */
export const ECLIPTICA: Ejes = { x: deEcliptica({ x: 1, y: 0, z: 0 }), y: deEcliptica({ x: 0, y: 1, z: 0 }), z: deEcliptica({ x: 0, y: 0, z: 1 }) };

/**
 * The Sun's axes (D79, nuestro): still, its pole up and its mural's face (+z) to the south, the gates' side (where the
 * shaft comes in, D65), so its floors are behind it to the north. Its real turn (25,4 days) is not shown: its inside
 * holds the floors, which must stay where they are (routes, the masters, «Ir»).
 */
export const SOL_EJES: Ejes = { x: { x: -1, y: 0, z: 0 }, y: { x: 0, y: 1, z: 0 }, z: { x: 0, y: 0, z: -1 } };

/** Where the Sun's middle is (D78: the hall's middle, at every time). */
export const solEn = (_t = 0): Vec => ESFERA.centre;

/** A sphere where it is at a time: its middle and its axes (y its pole, x its prime meridian) in the hall. */
export interface CuerpoEn {
  readonly id: string;
  readonly centro: Vec;
  readonly ejes: Ejes;
}

/** Each body's place at time t (from where it is to the ecliptic, then the hall). The Sun, still. */
export function cuerpoEn(c: Cuerpo, t: number, sol = solEn(t)): CuerpoEn {
  if (!c.orbita || !c.añoDias) return { id: c.id, centro: sol, ejes: SOL_EJES };
  const off = enMarco(circular(c.orbita, t, periodo(c.añoDias)), ECLIPTICA);
  const e = giro(poloDe(c.polo.ra, c.polo.dec), t, periodo(c.diaDias));
  return { id: c.id, centro: { x: sol.x + off.x, y: sol.y + off.y, z: sol.z + off.z }, ejes: { x: deEcuatorial(e.x), y: deEcuatorial(e.y), z: deEcuatorial(e.z) } };
}

/** The whole solar system at time t (s). */
export function sistemaSolarEn(t: number): CuerpoEn[] {
  const sol = solEn(t);
  return CUERPOS.map((c) => cuerpoEn(c, t, sol));
}

/** A planet's orbit round the Sun's middle (`n` points, in the hall's axes, the Sun at 0): its thread. */
export function orbitaAlrededorDelSol(c: Cuerpo, n: number): V3[] {
  if (!c.orbita || !c.añoDias) return [];
  return Array.from({ length: n }, (_, i) => enMarco(circular({ ...c.orbita!, L0Deg: (360 * i) / n }, 0, 1), ECLIPTICA));
}

/**
 * THE SOLAR SYSTEM'S ZONE, for whoever builds round it: the Sun's sphere and the planets' disc (every planet's sphere at
 * every time is within `alcanceSistema()` of the Sun's middle across and `grosorSistema()` over or under its level).
 */
export function libreDelSistemaSolar(p: Vec, r: number): boolean {
  const C = solEn();
  if (Math.hypot(p.x - C.x, p.y - C.y, p.z - C.z) < SOL.alcance + r) return false;
  const h = Math.hypot(p.x - C.x, p.z - C.z);
  return Math.abs(p.y - C.y) >= grosorSistema() + r || h >= alcanceSistema() + r;
}

/** Whether a ball (its middle `p`, radius `r`) is inside the Sun's sphere, `margen` m from its glass. */
export const dentroDelSol = (p: Vec, r: number, margen = 0): boolean => Math.hypot(p.x - solEn().x, p.y - solEn().y, p.z - solEn().z) + r + margen <= SOL.radio;

/**
 * THE FRONT VIEWPOINT OF A SPHERE (D77, T68: «desde cierta perspectiva se podría ver el mural»): on its mural's face
 * (its +z axis), as far as the whole mural fills a phone held upright (the game's 72° of height, ~46° across at 390 ×
 * 664: `hfovDeg`), with `holgura` round it, and never out of the hall (`dentro` m from its wall; a planet near the wall
 * with its face outwards is seen from nearer). Upside down (a pole down), its statues are turned half round their face
 * (adapters/three/s3-estatuas.ts): the same face. Its eye and where it looks (the sphere's middle), at time t.
 */
export const MIRADOR = { hfovDeg: 46, holgura: 1.1, dentro: 15 } as const;
export function miradorDe(id: string, t: number): { ojo: Vec; mira: Vec; d: number } {
  const c = CUERPOS.find((q) => q.id === id)!;
  const b = cuerpoEn(c, t);
  const z = b.ejes.z;
  // As far as it fits, but inside the hall (`dentro` m from the wall): along +z from the middle, |c − O + z·d| = R − dentro.
  const O = ESFERA.centre;
  const q = { x: b.centro.x - O.x, y: b.centro.y - O.y, z: b.centro.z - O.z };
  const bq = q.x * z.x + q.y * z.y + q.z * z.z;
  const R = ESFERA.r - MIRADOR.dentro;
  const dMax = -bq + Math.sqrt(Math.max(0, bq * bq - (q.x * q.x + q.y * q.y + q.z * q.z - R * R)));
  const d = Math.min(dMax, c.mural.z + (c.mural.r * c.mural.sx * MIRADOR.holgura) / Math.tan((MIRADOR.hfovDeg / 2) * RAD));
  return { ojo: { x: b.centro.x + z.x * d, y: b.centro.y + z.y * d, z: b.centro.z + z.z * d }, mira: b.centro, d };
}
