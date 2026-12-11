import { ESFERA, type Vec } from "./esfera";
import { AGUJERO_NEGRO_TALLA } from "./agujero-negro";

export { AGUJERO_NEGRO_TALLA };
import { MURAL_PLANETS } from "./muros-nave";
import { circular, comprimido, eclipticaAEcuatorial, ecuatorialAGalactica, enMarco, galacticaAEsfera, giro, poloDe, type Ejes, type Orbita, type V3 } from "../domain/orbitas";

/**
 * EL CENTRO GALÁCTICO (D43, D48, T50; docs/design/montana-hueca.md «El centro galáctico»).
 *
 * Berón (2026-12-10, D43): «los murales pasen a ser objetos 3D, ¿quizás estatuas? Y estarían dentro de esferas
 * transparentes que harían de marco; las esferas deben rotar y orbitar similar a los planetas reales, y el Sol también,
 * pues tengo entendido que el Sol también rota y orbita a un cuerpo más grande, ¿no? ¿A qué orbita el sistema solar? ¿A
 * un agujero negro? Entonces dicho agujero negro se puede colocar en el centro…». D48: las estatuas de cada esfera son
 * las escenas de su mural (data/estatuas.ts).
 *
 * In the middle of the sphere (ESFERA.centre, on the lake's surface) SAGITTARIUS A*, the galaxy's black hole (as the EHT
 * saw it); round it, the SUN in its glass sphere goes round the galaxy (230 million years) and bobs through the galaxy's
 * plane, which is the lake's surface (it crosses it every ~33 million years); round the Sun, the eight planets in theirs,
 * on their orbits (real inclinations and nodes, J2000), the ecliptic ~60° from the galaxy's plane as the real one; each
 * sphere turns on its real pole (IAU), at its real rate (Venus and Uranus the other way). All the periods compressed by
 * ONE power law (data `LEY`, domain/orbitas.ts `comprimido`): the fifth root of the real ratios, a year a minute.
 *
 * Where (nuestro, agreed with T51 through data): the floors' spheres (T51, data/pisos-esfera.ts) are a band 540–930 m from
 * the axis and 35–430 m over the lake; the solar system keeps within LIBRE_DEL_EJE_M of the axis at every height
 * (`ZONA_SISTEMA_SOLAR`, `libreDelSistemaSolar`), round the black hole (`AGUJERO_NEGRO.alcance`; its size, D58: data/agujero-negro.ts) and clear of the comb
 * over it (centro-galactico.test.ts). Sizes between planets: T36's square root (MURAL_SCALE.k); the Sun out of the rule.
 */

const RAD = Math.PI / 180;

/** How far from the hall's axis the solar system may go (T51's floors from 540 m; a margin for their spheres' glass), m. */
export const LIBRE_DEL_EJE_M = 495;

/**
 * SAGITTARIUS A* (REAL: its mass and its look; its size here, ours: the real shadow is ~50 microarcseconds seen from the
 * Earth). The EHT image (2022): a dark shadow in a bright ring with three knots; the shadow's radius √27 GM/c² (5,2 of its
 * gravitational radii), the innermost stable orbit of its disc 6 GM/c² (no spin): the disc starts 1,15 shadows out.
 * Its photon ring (drawn facing whoever looks: adapters/three/s3-agujero-negro.ts) is the EHT's look from every side;
 * its disc, nearly in the galaxy's plane (the lake), tilted `discoDeg` towards the gates.
 */
export const AGUJERO_NEGRO = {
  centro: ESFERA.centre as Vec,
  /** The shadow's radius, m (ours; D58, T57: 180 m across, more than twice the bee: data/agujero-negro.ts; T50, 24 m). */
  sombra: AGUJERO_NEGRO_TALLA.sombra,
  /** The disc, from its innermost stable orbit out, m. */
  discoDentro: AGUJERO_NEGRO_TALLA.sombra * (6 / Math.sqrt(27)),
  discoFuera: AGUJERO_NEGRO_TALLA.discoFuera,
  /**
   * How far its disc's normal leans from the vertical towards the gates (south), degrees (ours): nearly flat (T50: under
   * the bee's comb, gone with D55); from the gates it is seen nearly edge-on, a
   * thin bright line across the shadow, and from the floors over it (T51) nearly face-on.
   */
  discoDeg: 12,
  /** Nothing of the solar system nearer than this to it (its disc and its glow), m. */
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
 * THE SUN ROUND THE GALAXY (REAL: periods; ours: the radius and the bob's height). Its year: ~230 million years (NASA). It
 * bobs through the galaxy's plane, crossing it every 26–37 million years (Bahcall & Bahcall 1985: a full period ~66
 * million), now ~21 pc north of it and going north (Bennett & Bovy 2019), with an amplitude of ~85 pc: here the plane is
 * the lake's surface and the bob `amplitud` m, so the Sun goes in and out of the water.
 */
export const SOL_GALACTICO = {
  /** Its orbit's radius round Sagittarius A*, m (ours: between the black hole's reach and LIBRE_DEL_EJE_M). */
  radio: 330,
  /**
   * Where it is at the start, degrees (0 along +x, east; 90 along +z, north): west, off the gates' view of the middle. It
   * also turns the real sky's frames into the hall (domain/orbitas.ts galacticaAEsfera): so the ecliptic's north pole
   * leans towards the gates (south) and up, and from them the planets' orbits are seen open, ~30° from face-on.
   */
  phi0Deg: 180,
  periodoAños: 230e6,
  periodoVerticalAños: 66e6,
  /** Over and under the lake's surface, m (ours: the Sun's sphere goes wholly in and out of the water). */
  amplitud: 32,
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
  /** Its glass sphere's radius, m. */
  readonly radio: number;
  /** How far out anything of it goes from its middle (Saturn: its rings), m. */
  readonly alcance: number;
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
  /** Saturn: its rings, inner and outer edge in the planet's radii, with the B ring's outer edge and the A ring's inner (Cassini's division). */
  readonly anillos?: { readonly dentro: number; readonly b: number; readonly a: number; readonly fuera: number };
}

/** The scale between the planets' spheres (T36's MURAL_SCALE.k, the square root of the real diameters): Mercury's radius, m. */
export const ESCALA = { mercurio: 2.25, k: 0.5, sol: 13.5, margen: 2.5 } as const;
const radioDe = (diameter: number) => ESCALA.mercurio * (diameter / MURAL_PLANETS[0]!.diameter) ** ESCALA.k;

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

/** Saturn's rings in its equatorial radii (60 268 km): C from 74 658 km, B 92 000–117 580, Cassini's division, A 122 170–136 775. */
const ANILLOS_SATURNO = { dentro: 74658 / 60268, b: 117580 / 60268, a: 122170 / 60268, fuera: 136775 / 60268 } as const;

/**
 * The Sun and the eight planets. Each orbit, the one before it plus both reaches and ESCALA.margen (nuestro: the order
 * real, the spacing just what keeps them from ever touching): Mercury 21 m from the Sun's middle, Neptune 179 m.
 */
export const CUERPOS: readonly Cuerpo[] = (() => {
  const sol: Cuerpo = { id: "sol", name: "El Sol", radio: ESCALA.sol, alcance: ESCALA.sol, polo: { ra: 286.13, dec: 63.87 }, diaDias: 360 / 14.1844, oblicuidad: 7.25 };
  const out: Cuerpo[] = [sol];
  let a = 0;
  let prev = sol.alcance;
  for (const p of MURAL_PLANETS) {
    const r = REAL[p.id]!;
    const radio = radioDe(p.diameter);
    const anillos = p.id === "saturno" ? ANILLOS_SATURNO : undefined;
    const alcance = radio * (anillos?.fuera ?? 1);
    a += prev + alcance + ESCALA.margen;
    prev = alcance;
    out.push({ id: p.id, name: p.name, radio, alcance, orbita: { a, incDeg: r.i, nodeDeg: r.node, L0Deg: r.L0 }, añoDias: r.año, polo: { ra: r.ra, dec: r.dec }, diaDias: r.dia, oblicuidad: r.obl, ...(anillos ? { anillos } : {}) });
  }
  return out;
})();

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
  return { x: C.x + S.radio * Math.cos(f), y: C.y + h, z: C.z + S.radio * Math.sin(f) };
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
 * torus round the circle the Sun goes on (in the lake's plane), its tube's radius `tubo`: every sphere, ring and the
 * Sun's bob are inside it at every time. Its farthest from the axis: radio + tubo; its nearest: radio − tubo.
 */
export const ZONA_SISTEMA_SOLAR = {
  centro: AGUJERO_NEGRO.centro,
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
