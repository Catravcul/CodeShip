import { ESFERA, type Vec } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA, AGUJERO_NEGRO_VELO, NACIMIENTO_EMBLEMA_S2 } from "./agujero-negro";

export { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA, AGUJERO_NEGRO_VELO, NACIMIENTO_EMBLEMA_S2 };
import { circular, comprimido, eclipticaAEsfera, enMarco, type Ejes, type Orbita, type V3 } from "../domain/orbitas";

/**
 * EL CENTRO GALÁCTICO (D43, D48, T50; D78, T68; D108, T83; D126, T98; docs/design/montana-hueca.md «La esfera limpia»).
 *
 * D78 (Berón 2026-12-11): the black hole at the pole opposite the Milky Way, the solar system in the middle. D126 (T98,
 * Berón 2026-12-12): «fuera las estatuas y sus terrazas (se quedan las esferas); los planetas, más pequeños, para que
 * todos entren en su órbita; el movimiento: o se quita, o todos (también el Sol) se mueven tan despacio que no estorbe;
 * el agujero negro, transparente».
 *
 * SAGITTARIUS A* (as the EHT saw it, its shadow now a dark see-through ball: the 2's emblem is born in it, D130) is at the
 * sphere's lower pole, opposite the Milky Way painted overhead (T59). The SUN, in its bubble, is in the hall's middle;
 * round it, the eight planets in theirs, EACH ON ITS ORBIT in the ecliptic (the hall's level), in their real order: the
 * whole system T83's shrunk by ONE factor (`ESCALA.factor`, orbits and radii alike), as small as the floors they hold
 * allow (Saturn keeps the special floor). The spheres are bare bubbles of air (no statues, no terraces: D126) holding the
 * sanctuary's floors (data/pisos-esfera.ts). They all move as ONE: the same slow turn round the Sun's axis for every
 * body (`MOVIMIENTO`; the Sun and the black hole's disc turn with it), so none ever comes nearer another; by default
 * (nuestro, T98) the turn is 0, all still: the floors' walking (domain/walk.ts) is of still boxes and a floor cannot
 * leave the sphere that holds it.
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
 * THE COMPRESSION (nuestro, kept as data since D126): a real period of P days lasts `base` × (P / 1 year)^k seconds of
 * the game (a year, a minute). Since D126 (T98) no sphere moves by it: they all go by `MOVIMIENTO`.
 */
export const LEY = { base: 60, k: 0.2 } as const;

/**
 * THE MOTION (D126, T98; Berón 2026-12-12: «o se quita, o todos (también el Sol) se mueven tan despacio que no
 * estorbe»; «nada que se mueva y otras cosas no»). ONE turn for everything: every planet round the Sun on its orbit,
 * every sphere on its axis (the Sun's too) and the black hole's disc and ring, all at the same angle a second, so the
 * whole system turns as one body (none ever nearer another: centro-galactico.test.ts). `vueltaHoras`: game hours for one
 * turn; 0, all still. Default 0 (nuestro): the floors in the spheres are walked as still boxes (domain/walk.ts) and the
 * masters, their routes and «Ir» are fixed points; turning, the spheres would leave their floors behind. To set it going
 * (say 6: Mercury's orbit, the shortest, ~4 cm a minute) the walking must first go with the spheres (pending, montana-hueca.md).
 */
export const MOVIMIENTO = { vueltaHoras: 0, source: "nuestro (D126, T98)", label: "ficcion" } as const;
/** The turn of the whole system at time t (s), radians (0 while `vueltaHoras` is 0). */
export const giroEn = (t: number, vueltaHoras: number = MOVIMIENTO.vueltaHoras): number => (vueltaHoras > 0 ? (2 * Math.PI * t) / (vueltaHoras * 3600) : 0);

/** A sphere of the solar system: its body, its size here, its orbit and its real data. */
export interface Cuerpo {
  readonly id: string;
  readonly name: string;
  /** Its bubble's radius, m (Saturn's round its rings). */
  readonly radio: number;
  /** How far out anything of it goes from its middle, m (its bubble). */
  readonly alcance: number;
  /** Saturn's rings out to this share of its body (as painted on the wall, T36); 1 for the rest. */
  readonly sx: number;
  /**
   * Its orbit round the Sun (none for the Sun): its radius (ours: T83's × ESCALA.factor), in the ecliptic (the hall's
   * level: inclination and node 0, so all turn as one), and where on it it stands (`L0Deg`, ecliptic longitude, ours:
   * `SITIO`). Its real elements: `real`.
   */
  readonly orbita?: Orbita;
  /** Its real orbit's elements (JPL, J2000): inclination, node, mean longitude, degrees. */
  readonly real?: { readonly incDeg: number; readonly nodeDeg: number; readonly L0Deg: number };
  /** Its sidereal year, days (REAL, NASA). */
  readonly añoDias?: number;
  /** Its pole: right ascension and declination, J2000, degrees (REAL, IAU WGCCRE 2015). */
  readonly polo: { readonly ra: number; readonly dec: number };
  /** Its sidereal day, days; negative, retrograde (REAL, IAU: 360° / Ẇ). */
  readonly diaDias: number;
  /** Its obliquity to its orbit, degrees (REAL, NASA). */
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
 * T83'S SOLAR SYSTEM (D108, kept as the base the factor shrinks): the Sun's sphere 85 m (¼ of T68's 340), each planet's
 * three times T68's share of its mural on the wall (`parteT68`: what made them fit in a line to 985 m round the 340 m
 * Sun; T36's square root of the real diameters, so the order and proportions real), `aire` round it; the rocky planets'
 * orbits each the one before plus both radii and `margen`; the giants `dT83` m from the Sun (T83 had them still off the
 * ecliptic, there; D126 puts them on it).
 */
const T83 = (() => {
  const aire = 1.06;
  const margen = 8;
  const suma = MURAL_PLANETS.reduce((s, p) => s + 2 * enPared(p.id) * sxDe(p.id) * aire, 0);
  const parteT68 = (985 - 340 - MURAL_PLANETS.length * 4) / suma;
  const radio = (id: string) => (id === "sol" ? 340 / 4 : 3 * parteT68 * enPared(id) * sxDe(id) * aire);
  const dT83: Record<string, number> = { jupiter: 560, saturno: 690, urano: 780, neptuno: 858 };
  const orbita: Record<string, number> = {};
  let a = 0;
  let prev = radio("sol");
  for (const p of MURAL_PLANETS) {
    if (dT83[p.id]) {
      orbita[p.id] = dT83[p.id]!;
      continue;
    }
    a += prev + radio(p.id) + margen;
    prev = radio(p.id);
    orbita[p.id] = a;
  }
  return { aire, margen, parteT68, radio, orbita };
})();

/**
 * THE SIZES (D126, T98; before, D108). ONE factor for the whole system, orbits and radii (Berón 2026-12-12: «los planetas
 * más pequeños, para que todos entren en su órbita»): `factor` × T83. As small as the floors allow (nuestro): Saturn, the
 * biggest, holds the training's special floor (339 × 117 m at the game's scale: its glass ~188 m round its middle, its
 * bubble 196 m), so `factor` = 0,73; everything then reaches ~715 m from the middle (the wall at 1025 m: `margenPared`
 * and more kept). `margen`: between two spheres, m. FICCIÓN marcada: the sizes; the order, real.
 */
export const ESCALA = (() => {
  const factor = 0.73;
  return { factor, margen: T83.margen * factor, margenPared: 150, aire: T83.aire, parteT68: T83.parteT68, saturnoSx: MURAL_DEG.saturnoSx, mercurioDeg: MURAL_DEG.mercurioDeg, k: MURAL_DEG.k, t83: { radio: T83.radio, orbita: T83.orbita } } as const;
})();

/**
 * WHERE ON ITS ORBIT EACH STANDS (D126, T98, nuestro): its ecliptic longitude, degrees. The giants overlap the rocky
 * planets' rounds (they could not fit in a line: their bubbles ~1340 m across in 1025 m of radius), so each stands where
 * no other is near: the four rocky on the four axes, the four giants between them; as they all turn as one, none ever
 * comes nearer another (centro-galactico.test.ts at every time).
 */
export const SITIO: Readonly<Record<string, number>> = { mercurio: 0, venus: 90, tierra: 180, marte: 270, jupiter: 45, saturno: 225, urano: 135, neptuno: 315 };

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

/** The Sun and the eight planets, T83's shrunk by ESCALA.factor, each on its orbit at its `SITIO`. */
export const CUERPOS: readonly Cuerpo[] = (() => {
  const f = ESCALA.factor;
  const solR = f * T83.radio("sol");
  const sol: Cuerpo = { id: "sol", name: "El Sol", radio: solR, alcance: solR, sx: 1, polo: { ra: 286.13, dec: 63.87 }, diaDias: 360 / 14.1844, oblicuidad: 7.25 };
  return [
    sol,
    ...MURAL_PLANETS.map((p): Cuerpo => {
      const r = REAL[p.id]!;
      const radio = f * T83.radio(p.id);
      return {
        id: p.id,
        name: p.name,
        radio,
        alcance: radio,
        sx: sxDe(p.id),
        orbita: { a: f * T83.orbita[p.id]!, incDeg: 0, nodeDeg: 0, L0Deg: SITIO[p.id]! },
        real: { incDeg: r.i, nodeDeg: r.node, L0Deg: r.L0 },
        añoDias: r.año,
        polo: { ra: r.ra, dec: r.dec },
        diaDias: r.dia,
        oblicuidad: r.obl,
      };
    }),
  ];
})();

/**
 * THE SOLAR SYSTEM'S SPHERES AS DATA, for whoever makes them bubbles one can go into (T60, D60: walk.ts, vuelo-esferas.ts
 * read them here): each one's id and radius, m. Their middles at a time: `sistemaSolarEn(t)`.
 */
export const ESFERAS_SISTEMA_SOLAR: readonly { readonly id: string; readonly radio: number }[] = CUERPOS.map((c) => ({ id: c.id, radio: c.radio }));
/** The Sun's sphere (in the hall's middle). */
export const SOL = CUERPOS[0]!;
/** The spheres that hold the sanctuary's floors (D108, D126: data/pisos-esfera.ts ESFERAS_CON_PISOS). */
export const CON_PISOS: readonly Cuerpo[] = CUERPOS.filter((c) => ["sol", "jupiter", "saturno", "urano", "neptuno"].includes(c.id));

/** How far a sphere's middle is from the Sun's, m (the same at every time). */
export const distanciaAlSol = (c: Cuerpo): number => c.orbita?.a ?? 0;
/** How far out the solar system reaches from the Sun's middle (its farthest sphere's skin), m. */
export const alcanceSistema = (): number => Math.max(...CUERPOS.map((c) => distanciaAlSol(c) + c.alcance));
/** How far over and under the hall's level a sphere ever goes (all on the ecliptic: its radius), m. */
export const grosorSistema = (): number => Math.max(...CUERPOS.map((c) => c.alcance));

/** The game's period of a real one (days; LEY), s (data only since D126). */
export const periodo = (days: number): number => comprimido(days, LEY);

/** From the ecliptic frame to the hall's (fixed): the ecliptic is the hall's level (D78). */
const deEcliptica = (v: V3) => eclipticaAEsfera(v);
/** The ecliptic's axes in the hall (its north pole up). */
export const ECLIPTICA: Ejes = { x: deEcliptica({ x: 1, y: 0, z: 0 }), y: deEcliptica({ x: 0, y: 1, z: 0 }), z: deEcliptica({ x: 0, y: 0, z: 1 }) };

/**
 * Every sphere's axes at the turn's start (D79, nuestro): its pole up and its face (+z) to the south, the gates' side
 * (where the shaft comes in, D65). The floors in it look that way. Turning (`MOVIMIENTO`), they turn round the vertical.
 */
export const SOL_EJES: Ejes = { x: { x: -1, y: 0, z: 0 }, y: { x: 0, y: 1, z: 0 }, z: { x: 0, y: 0, z: -1 } };

/** A vector turned `a` radians round the hall's vertical, the way the planets go round (prograde: the ecliptic's +y to the hall's −z). */
const girar = (v: V3, a: number): V3 => (a === 0 ? v : { x: v.x * Math.cos(a) + v.z * Math.sin(a), y: v.y, z: -v.x * Math.sin(a) + v.z * Math.cos(a) });

/** Where the Sun's middle is (D78: the hall's middle, at every time). */
export const solEn = (_t = 0): Vec => ESFERA.centre;

/** A sphere where it is at a time: its middle and its axes (y its pole, x its prime meridian) in the hall. */
export interface CuerpoEn {
  readonly id: string;
  readonly centro: Vec;
  readonly ejes: Ejes;
}

/** A sphere's middle from the Sun's at the turn's start (hall axes), m. */
const sitioInicial = (c: Cuerpo): V3 => (c.orbita ? enMarco(circular(c.orbita, 0, 1), ECLIPTICA) : { x: 0, y: 0, z: 0 });

/** Each body's place at time t: where it stands on its orbit, the whole system turned by `giroEn(t)`. */
export function cuerpoEn(c: Cuerpo, t: number, sol = solEn(t), vueltaHoras: number = MOVIMIENTO.vueltaHoras): CuerpoEn {
  const a = giroEn(t, vueltaHoras);
  const off = girar(sitioInicial(c), a);
  const e = SOL_EJES;
  return { id: c.id, centro: { x: sol.x + off.x, y: sol.y + off.y, z: sol.z + off.z }, ejes: a === 0 ? e : { x: girar(e.x, a), y: e.y, z: girar(e.z, a) } };
}

/** The whole solar system at time t (s). */
export function sistemaSolarEn(t: number, vueltaHoras: number = MOVIMIENTO.vueltaHoras): CuerpoEn[] {
  const sol = solEn(t);
  return CUERPOS.map((c) => cuerpoEn(c, t, sol, vueltaHoras));
}

/** Where a sphere's middle is now, from the Sun's (hall axes), m (D126: the turn's start). */
export const sitioQuieto = (id: string): V3 => sitioInicial(CUERPOS.find((c) => c.id === id)!);

/** A planet's orbit round the Sun's middle (`n` points, in the hall's axes, the Sun at 0): its thread, a level circle. */
export function orbitaAlrededorDelSol(c: Cuerpo, n: number): V3[] {
  if (!c.orbita) return [];
  return Array.from({ length: n }, (_, i) => enMarco(circular({ ...c.orbita!, L0Deg: (360 * i) / n }, 0, 1), ECLIPTICA));
}

/**
 * THE SOLAR SYSTEM'S ROOM, for whoever builds round it: a ball (its middle `p`, radius `r`) that no sphere of it touches:
 * still (`MOVIMIENTO` 0), where each stands; turning, anywhere on its round (a level ring round the Sun's axis).
 */
export function libreDelSistemaSolar(p: Vec, r: number, vueltaHoras: number = MOVIMIENTO.vueltaHoras): boolean {
  const C = solEn();
  const q = { x: p.x - C.x, y: p.y - C.y, z: p.z - C.z };
  return CUERPOS.every((c) => {
    const s = sitioInicial(c);
    const d = vueltaHoras > 0 ? Math.hypot(q.y - s.y, Math.hypot(q.x, q.z) - Math.hypot(s.x, s.z)) : Math.hypot(q.x - s.x, q.y - s.y, q.z - s.z);
    return d >= c.alcance + r;
  });
}

/** Whether a ball (its middle `p`, radius `r`) is inside a sphere where it stands now, `margen` m from its skin. */
export function dentroDe(id: string, p: Vec, r: number, margen = 0): boolean {
  const c = CUERPOS.find((q) => q.id === id)!;
  const m = cuerpoEn(c, 0).centro;
  return Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z) + r + margen <= c.radio;
}
/** Whether a ball (its middle `p`, radius `r`) is inside the Sun's sphere, `margen` m from its skin. */
export const dentroDelSol = (p: Vec, r: number, margen = 0): boolean => dentroDe("sol", p, r, margen);

/**
 * THE FRONT VIEWPOINT OF A SPHERE (D77, T68; since D126 there is no mural: the bubble seen whole with its floors): on its
 * face (its +z axis, to the south), as far as the whole sphere fills a phone held upright (~46° across at 390 × 664:
 * `hfovDeg`), with `holgura` round it, and never out of the hall (`dentro` m from its wall). Its eye and where it looks
 * (the sphere's middle), at time t. The test hook `codeshipS3.mirador(id)` goes there.
 */
export const MIRADOR = { hfovDeg: 46, holgura: 1.1, dentro: 15 } as const;
export function miradorDe(id: string, t: number): { ojo: Vec; mira: Vec; d: number } {
  const c = CUERPOS.find((q) => q.id === id)!;
  const b = cuerpoEn(c, t);
  const z = b.ejes.z;
  const O = ESFERA.centre;
  const q = { x: b.centro.x - O.x, y: b.centro.y - O.y, z: b.centro.z - O.z };
  const bq = q.x * z.x + q.y * z.y + q.z * z.z;
  const R = ESFERA.r - MIRADOR.dentro;
  const dMax = -bq + Math.sqrt(Math.max(0, bq * bq - (q.x * q.x + q.y * q.y + q.z * q.z - R * R)));
  const d = Math.min(dMax, (c.radio * MIRADOR.holgura) / Math.tan((MIRADOR.hfovDeg / 2) * RAD));
  return { ojo: { x: b.centro.x + z.x * d, y: b.centro.y + z.y * d, z: b.centro.z + z.z * d }, mira: b.centro, d };
}
