import { ESFERA, type Vec } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { AGUJERO_NEGRO_TALLA } from "./agujero-negro";

export { AGUJERO_NEGRO_TALLA };
import { circular, comprimido, eclipticaAEcuatorial, ecuatorialAGalactica, enMarco, galacticaAEsfera, giro, poloDe, type Ejes, type Orbita, type V3 } from "../domain/orbitas";

/**
 * EL CENTRO GALÁCTICO (D43, D48, T50; docs/design/montana-hueca.md «El centro galáctico»).
 *
 * Berón (2026-12-10, D43): «los murales pasen a ser objetos 3D, ¿quizás estatuas? Y estarían dentro de esferas
 * transparentes que harían de marco; las esferas deben rotar y orbitar similar a los planetas reales, y el Sol también,
 * pues tengo entendido que el Sol también rota y orbita a un cuerpo más grande, ¿no? ¿A qué orbita el sistema solar? ¿A
 * un agujero negro? Entonces dicho agujero negro se puede colocar en el centro…». D48: las estatuas de cada esfera son
 * las escenas de su mural (T50: estatuas; D57, T58: de nuevo el mural, en relieve).
 *
 * In the middle of the sphere (ESFERA.centre, on the lake's surface) SAGITTARIUS A*, the galaxy's black hole (as the EHT
 * saw it); round it, the SUN in its glass sphere goes round the galaxy (230 million years) and bobs through the galaxy's
 * plane, which is the lake's surface (it crosses it every ~33 million years); round the Sun, the eight planets in theirs,
 * on their orbits (real inclinations and nodes, J2000), the ecliptic ~60° from the galaxy's plane as the real one; each
 * sphere turns on its real pole (IAU), at its real rate (Venus and Uranus the other way). All the periods compressed by
 * ONE power law (data `LEY`, domain/orbitas.ts `comprimido`): the fifth root of the real ratios, a year a minute.
 *
 * Where (nuestro, agreed with T51 through data): the floors' spheres (T51, data/pisos-esfera.ts) are a band 500–940 m from
 * the axis and 30–440 m over the lake; the black hole fills the middle (D58, T57: far bigger than the bee it gives birth
 * to). Since D57 (T58) each sphere holds its mural again, in relief, ~a tenth of the size it had on the wall (`ESCALA`): so
 * big the solar system only fits UNDER the black hole, where the murals were since D31 (under the lake): the Sun goes
 * round the hall's axis `SOL_GALACTICO.hondo` m under it, and nothing of it comes nearer the lake than TECHO_SISTEMA_M
 * (`ZONA_SISTEMA_SOLAR`, `libreDelSistemaSolar`; centro-galactico.test.ts). Sizes between planets: T36's square root
 * (the murals'); the Sun out of the rule, as its mural.
 */

const RAD = Math.PI / 180;

/** How far under the lake's surface (the black hole's middle) the top of the solar system keeps at every time (its disc dips ~32 m), m. */
export const TECHO_SISTEMA_M = 75;

/**
 * SAGITTARIUS A* (REAL: its mass and its look; its size here, ours: the real shadow is ~50 microarcseconds seen from the
 * Earth). The EHT image (2022): a dark shadow in a bright ring with three knots; the shadow's radius √27 GM/c² (5,2 of its
 * gravitational radii), the innermost stable orbit of its disc 6 GM/c² (no spin): the disc starts 1,15 shadows out.
 * Its photon ring (drawn facing whoever looks: adapters/three/s3-centro-galactico.ts) is the EHT's look from every side;
 * its disc, nearly in the galaxy's plane (the lake), tilted `discoDeg` towards the gates.
 *
 * D58 (Berón 2026-12-11: «como la abeja nacerá del agujero negro, supongo que deberá ser mucho más grande, ¿no?»): its
 * size in data/agujero-negro.ts (T57): shadow 90 m (it was 24), 180 m across, twice the bee born of it; its disc out to
 * `AGUJERO_NEGRO_TALLA.discoFuera`, over the solar system (T58).
 */
export const AGUJERO_NEGRO = {
  centro: ESFERA.centre as Vec,
  /** The shadow's radius, m (ours: D58, twice the bee across). */
  sombra: AGUJERO_NEGRO_TALLA.sombra,
  /** The disc, from its innermost stable orbit out, m. */
  discoDentro: AGUJERO_NEGRO_TALLA.sombra * (6 / Math.sqrt(27)),
  discoFuera: AGUJERO_NEGRO_TALLA.discoFuera,
  /**
   * How far its disc's normal leans from the vertical towards the gates (south), degrees (ours): nearly flat; from the
   * gates it is seen nearly edge-on, a thin bright line across the shadow, and from the floors over it (T51) nearly
   * face-on.
   */
  discoDeg: 12,
  /** How far its disc and its glow reach from its middle, m (the solar system keeps under them: TECHO_SISTEMA_M). */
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
const AÑO = 365.25;

/**
 * THE SUN ROUND THE GALAXY (REAL: periods; ours: the radius, the depth and the bob's height). Its year: ~230 million years
 * (NASA). It bobs through its mean plane, crossing it every 26–37 million years (Bahcall & Bahcall 1985: a full period
 * ~66 million), now ~21 pc north of it and going north (Bennett & Bovy 2019), with an amplitude of ~85 pc. FICCIÓN since
 * T58 (D57): its circle round the hall's axis is `hondo` m under the black hole, not in its plane (the murals at their
 * size do not fit round it: see the file's note), so its bob is round that depth.
 */
export const SOL_GALACTICO = {
  /** Its orbit's radius round the hall's axis, m (ours: small, so the whole system fits in the lower half). */
  radio: 150,
  /** How far under the black hole's middle its circle is, m (ours: the system's top TECHO_SISTEMA_M under the lake). */
  hondo: 535,
  /**
   * Where it is at the start, degrees (0 along +x, east; 90 along +z, north): west, off the gates' view of the middle. It
   * also turns the real sky's frames into the hall (domain/orbitas.ts galacticaAEsfera): so the ecliptic's north pole
   * leans towards the gates (south) and up, and from them the planets' orbits are seen open, ~30° from face-on.
   */
  phi0Deg: 180,
  periodoAños: 230e6,
  periodoVerticalAños: 66e6,
  /** Over and under its circle, m (ours). */
  amplitud: 12,
  /** Its phase now (Bennett & Bovy 2019: 20,8 pc over the plane of ~85, going up), degrees. */
  fase0Deg: (Math.asin(20.8 / 85) * 180) / Math.PI,
  source:
    "NASA, Our Sun: Facts (https://science.nasa.gov/sun/facts/: ~230 millones de años por vuelta); J. N. Bahcall y S. Bahcall 1985, Nature 316, 706 (cruza el plano cada 26–37 millones de años); NRAO; J. Bennett y J. Bovy 2019, MNRAS 482, 1417 (20,8 pc sobre el plano)",
  label: "real",
} as const;

/** A sphere of the solar system: its body, its size here, its orbit and its turn. */
export interface Cuerpo {
  readonly id: string;
  readonly name: string;
  /** Its glass sphere's radius, m (round its mural: `mural.r` × `mural.sx` and some air). */
  readonly radio: number;
  /** How far out anything of it goes from its middle (its glass), m. */
  readonly alcance: number;
  /**
   * Its mural (D57, T58): a disc of radius `r` m (its body; Saturn's rings out to `sx` of it, as painted on the wall), in
   * relief, its plane through the pole (it turns with the sphere and shows its face to every side in a day).
   */
  readonly mural: { readonly r: number; readonly sx: number };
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

/**
 * THE MURALS' SIZE (D57, Berón 2026-12-11: «se supone que los murales conservarían su tamaño, pero parece que al
 * convertirlos en esferas se han hecho muy pequeños»). On the wall (T36–T42, until T50) each mural was a disc seen from
 * the hall's middle, `mercurioDeg` across Mercury's radius and the others by the square root of the real diameters (k);
 * the Sun's, out of the rule, `solDeg`; Saturn's rings painted out to `saturnoSx` of its body. As metres on the wall
 * (NAVE.r sin of those angles): Mercury 80 m, Jupiter 423 m, the Sun 218 m. Nine discs of that size cannot go round one
 * another inside a sphere of 1025 m (Jupiter's alone would be 846 m across): `k` of it is the most that fits under the
 * black hole (nuestro: 0,095, Jupiter's sphere 85 m across, 3,5 times T50's). `aire`: the glass round the mural; `margen`: between two spheres, m.
 */
export const ESCALA = {
  mercurioDeg: 4.5,
  k: 0.5,
  solDeg: (10.5 * (109.2 / 0.383) ** 0.15) / 2,
  saturnoSx: 1.45,
  parte: 0.095,
  aire: 1.06,
  margen: 4,
} as const;
/** A mural's body radius on the wall, m (its angle from the middle). */
const muralEnPared = (deg: number) => ESFERA.r * Math.sin(deg * RAD);
/** A mural's body radius in its sphere, m. */
export const muralRadio = (id: string): number => {
  if (id === "sol") return ESCALA.parte * muralEnPared(ESCALA.solDeg);
  const p = MURAL_PLANETS.find((q) => q.id === id)!;
  return ESCALA.parte * muralEnPared(ESCALA.mercurioDeg * (p.diameter / MURAL_PLANETS[0]!.diameter) ** ESCALA.k);
};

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
 * real, the spacing just what keeps them from ever touching): Mercury 34 m from the Sun's middle, Neptune 417 m.
 */
export const CUERPOS: readonly Cuerpo[] = (() => {
  const solR = muralRadio("sol");
  const sol: Cuerpo = { id: "sol", name: "El Sol", radio: solR * ESCALA.aire, alcance: solR * ESCALA.aire, mural: { r: solR, sx: 1 }, polo: { ra: 286.13, dec: 63.87 }, diaDias: 360 / 14.1844, oblicuidad: 7.25 };
  const out: Cuerpo[] = [sol];
  let a = 0;
  let prev = sol.alcance;
  for (const p of MURAL_PLANETS) {
    const r = REAL[p.id]!;
    const m = muralRadio(p.id);
    const sx = p.id === "saturno" ? ESCALA.saturnoSx : 1;
    const radio = m * sx * ESCALA.aire;
    a += prev + radio + ESCALA.margen;
    prev = radio;
    out.push({ id: p.id, name: p.name, radio, alcance: radio, mural: { r: m, sx }, orbita: { a, incDeg: r.i, nodeDeg: r.node, L0Deg: r.L0 }, añoDias: r.año, polo: { ra: r.ra, dec: r.dec }, diaDias: r.dia, oblicuidad: r.obl });
  }
  return out;
})();

/**
 * THE SOLAR SYSTEM'S SPHERES AS DATA, for whoever makes them bubbles one can go into (T60, D60: walk.ts, vuelo-esferas.ts
 * read them here): each one's id and glass radius, m. Their middles at a time: `sistemaSolarEn(t)`.
 */
export const ESFERAS_SISTEMA_SOLAR: readonly { readonly id: string; readonly radio: number }[] = CUERPOS.map((c) => ({ id: c.id, radio: c.radio }));

/** How far out the solar system reaches from the Sun's middle (Neptune's orbit and sphere), m. */
export const alcanceSistema = (): number => Math.max(...CUERPOS.map((c) => (c.orbita?.a ?? 0) + c.alcance));

/** The game's period of a real one (days; LEY), s. */
export const periodo = (days: number): number => comprimido(days, LEY);

/** From the ecliptic, the equatorial and the galactic frames to the hall's (fixed: they do not turn with the Sun). */
const deGalactica = (v: V3) => galacticaAEsfera(v, SOL_GALACTICO.phi0Deg);
const deEcuatorial = (v: V3) => deGalactica(ecuatorialAGalactica(v));
const deEcliptica = (v: V3) => deEcuatorial(eclipticaAEcuatorial(v));
/** The ecliptic's axes in the hall (its north pole: ~60° from the vertical, as the real one from the galaxy's pole). */
export const ECLIPTICA: Ejes = { x: deEcliptica({ x: 1, y: 0, z: 0 }), y: deEcliptica({ x: 0, y: 1, z: 0 }), z: deEcliptica({ x: 0, y: 0, z: 1 }) };

/** Where the Sun's middle is at time t (s). */
export function solEn(t: number): Vec {
  const S = SOL_GALACTICO;
  const f = (S.phi0Deg + (360 * t) / periodo(S.periodoAños * AÑO)) * RAD;
  const h = S.amplitud * Math.sin((S.fase0Deg + (360 * t) / periodo(S.periodoVerticalAños * AÑO)) * RAD);
  const C = AGUJERO_NEGRO.centro;
  return { x: C.x + S.radio * Math.cos(f), y: C.y - S.hondo + h, z: C.z + S.radio * Math.sin(f) };
}

/** A sphere where it is at a time: its middle and its axes (y its pole, x its prime meridian) in the hall. */
export interface CuerpoEn {
  readonly id: string;
  readonly centro: Vec;
  readonly ejes: Ejes;
}

/** Each body's place at time t (from where it is to the ecliptic, then the hall). */
export function cuerpoEn(c: Cuerpo, t: number, sol = solEn(t)): CuerpoEn {
  const off = c.orbita && c.añoDias ? enMarco(circular(c.orbita, t, periodo(c.añoDias)), ECLIPTICA) : { x: 0, y: 0, z: 0 };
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
 * THE SOLAR SYSTEM'S ZONE, for whoever builds round it (T51's floors, T52's trees): a ring round the hall's axis, as a
 * torus round the circle the Sun goes on (`SOL_GALACTICO.hondo` under the black hole), its tube's radius `tubo`: every
 * sphere and the Sun's bob are inside it at every time. Its farthest from the axis: radio + tubo; its top: centro.y + tubo.
 */
export const ZONA_SISTEMA_SOLAR = {
  centro: { x: AGUJERO_NEGRO.centro.x, y: AGUJERO_NEGRO.centro.y - SOL_GALACTICO.hondo, z: AGUJERO_NEGRO.centro.z } as Vec,
  get radio() {
    return SOL_GALACTICO.radio;
  },
  get tubo() {
    return alcanceSistema() + SOL_GALACTICO.amplitud;
  },
};

/** Whether a sphere (its middle `p`, radius `r`) stays clear of the solar system at every time (outside its zone). */
export function libreDelSistemaSolar(p: Vec, r: number): boolean {
  const C = ZONA_SISTEMA_SOLAR.centro;
  const h = Math.hypot(p.x - C.x, p.z - C.z);
  // The Sun's path: its circle, swept up and down by the bob; the system reaches alcanceSistema() round it.
  const dy = Math.max(0, Math.abs(p.y - C.y) - SOL_GALACTICO.amplitud);
  return Math.hypot(h - ZONA_SISTEMA_SOLAR.radio, dy) >= alcanceSistema() + r;
}
