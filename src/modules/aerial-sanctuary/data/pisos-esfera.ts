import type { Rect } from "../domain/walk";
import type { Burbuja, P3 } from "../domain/vuelo-esferas";
import type { BareTree, FloorPlacer, FloorSpot } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";

/**
 * THE FLOORS IN THE SOLAR SYSTEM'S SPHERES (D108, T83; before, D79 and T68: all in the Sun but the special floor, in a
 * sphere of its own; before, D43, D48, T51: round the hall's middle). Berón (2026-12-11, D79): «las esferas del sistema
 * solar serán gigantescas y tienen varios pisos de modo que podrían tener espacio disponible entre las estatuas y allí
 * podrían entrar los pisos que ahora tienen su propia esfera»; D95: «un piso metido en una esfera del sistema solar deja
 * de tener su esfera propia»; D108: «repartir los pisos entre el sol y los planetas (la idea original), no casi todos en
 * el sol ni uno en su propia esfera».
 *
 * Each floor of sanctuary 1's buildings (as it is: its plan, its things, its ring), the crown of Ciencias with its castles,
 * the training's special floor and the plant of self-sufficiency (D65) stand on a terrace of glass (D95: a band of the
 * mural, a floor across the whole sphere) of one of the spheres that stand still (D108: the Sun, 85 m, and the four
 * giants, three times T68's; data/centro-galactico.ts `QUIETOS`: a floor cannot go round, its routes, its masters and its
 * «Ir» would stay behind), BEHIND the statues (each still sphere's mural stands forward, its face to the south), its
 * landing looking at them, in the sphere's air (no bubble of its own). Shared by size (nuestro): Saturn, the biggest
 * (269 m), the two biggest floors, the special one (131 m round) and the crown of Ciencias, with Ciencias' two floors;
 * Jupiter (201 m), Servicios and Producción; Uranus and Neptune (~122 m), Entrenamiento and the Campos, two by two on two
 * terraces; the Sun (85 m), the plant. FICCIÓN (nuestro). Checked in montana.test.ts (each inside its sphere, behind its
 * statues, on its terrace, none on another, room over each up to the next terrace) and pisos-esfera.test.ts.
 */

/** A floor's sphere: which floor (its building and index, its crown or the special floor), where (hall-relative). */
export interface EsferaPisoDef {
  /** The floor's area (sanctuary 1's `<tower>:piso-<n>`, `<tower>:cima`, or the special floor's). */
  readonly id: string;
  readonly tower: string;
  /** Its index in the building's floors (0-based), for a floor of sanctuary 1. */
  readonly piso?: number;
  readonly cima?: boolean;
  readonly especial?: boolean;
  /** Its middle: azimuth (degrees from east towards north), distance from the hall's axis and height over the lake, m. */
  readonly az: number;
  readonly rH: number;
  readonly y: number;
  /** The floor under the sphere's middle, m (room over it for its things; the rest, a bowl of glass under it). */
  readonly hondo: number;
  /** Where its front and its landing look (azimuth, degrees); none: the hall's middle. */
  readonly mira?: number;
  /** In a sphere of the solar system (D108: `ESFERAS_CON_PISOS`): which, and the terrace (its mural's band, 0 the top) it stands on. */
  readonly esfera?: string;
  readonly terraza?: number;
}

/**
 * The still spheres as the floors need them (copied here so this file loads before data/montana.ts; pisos-esfera.test.ts
 * checks them against data/centro-galactico.ts and data/estatuas.ts): each one's middle from the hall's (at the lake's
 * height 0, the Sun's), its radius, its mural's plane (its face, +z of its frame, to the hall's −z, the south; its x to the
 * hall's −x) and its terraces' ground, m over its middle (its mural's bands, top first). `mira`: where its floors look (the
 * statues, to the south).
 */
export const ESFERAS_CON_PISOS = {
  sol: { c: { x: 0, y: 0, z: 0 }, radio: 85, plano: 25.5, terrazas: [38.554, 6.024, -26.506, -58.634] },
  jupiter: { c: { x: 320.354, y: 329.16, z: 320.354 }, radio: 201.28, plano: 60.383, terrazas: [99.021, 50.718, 2.415, -45.888, -94.191, -142.494] },
  saturno: { c: { x: -394.722, y: -405.572, z: -394.722 }, radio: 269.24, plano: 80.773, terrazas: [49.018, -40.105, -129.229] },
  urano: { c: { x: -511.382, y: 292.193, z: 511.382 }, radio: 122.75, plano: 36.825, terrazas: [60.757, 31.299, 1.841, -27.617, -57.075, -86.533] },
  neptuno: { c: { x: 570.109, y: -293.453, z: -570.109 }, radio: 120.79, plano: 36.236, terrazas: [60.148, 31.161, 2.174, -26.813, -55.8, -84.787] },
} as const;
export type EsferaConPisos = keyof typeof ESFERAS_CON_PISOS;
/** Where the floors in a sphere look: its statues, to the south (azimuth, degrees). */
export const MIRA_ESTATUAS = -90;
/** The Sun as the floors need it (T68's name; D108: one of `ESFERAS_CON_PISOS`). */
export const SOL_PARA_PISOS = { ...ESFERAS_CON_PISOS.sol, mira: MIRA_ESTATUAS } as const;

/**
 * A floor on terrace `k` of sphere `e` (its band's ground), at (`x`, `z`) m in the sphere's frame (x to the right seen
 * from its front, z towards its face, its middle at 0): its glass floor on the terrace, looking at the statues.
 */
function enEsfera(base: Omit<EsferaPisoDef, "az" | "rH" | "y" | "mira" | "terraza" | "esfera">, e: EsferaConPisos, k: number, x: number, z: number): EsferaPisoDef {
  const E = ESFERAS_CON_PISOS[e];
  const wx = E.c.x - x;
  const wz = E.c.z - z;
  return { ...base, az: (Math.atan2(wz, wx) * 180) / Math.PI, rH: Math.hypot(wx, wz), y: E.c.y + E.terrazas[k]! + base.hondo, mira: MIRA_ESTATUAS, esfera: e, terraza: k };
}
const floorOf = (tower: string, piso: number, e: EsferaConPisos, k: number, x: number, z: number): EsferaPisoDef => enEsfera({ id: `${tower}:piso-${piso + 1}`, tower, piso, hondo: 16 }, e, k, x, z);

/**
 * Every floor (nuestro, T83: laid by hand for the game's scale, 1,5, and checked at 1 too in montana.test.ts): each
 * floor's plate 8 m behind its sphere's statues and 8 m from another on the same terrace, inside its sphere with its
 * glass round it and its things, ~20 m of air over it up to the next terrace.
 */
export const ESFERAS_PISO: readonly EsferaPisoDef[] = [
  // Uranus (123 m): Entrenamiento, two on its terrace 2 and two on its terrace 4 (counted from the top, 1 the first).
  floorOf("entrenamiento", 0, "urano", 1, -35, -5),
  floorOf("entrenamiento", 1, "urano", 1, 35, -5),
  floorOf("entrenamiento", 2, "urano", 3, -35, -5),
  floorOf("entrenamiento", 3, "urano", 3, 35, -5),
  // Neptune (121 m): the Campos, as Uranus.
  floorOf("campos", 0, "neptuno", 1, -35, -5),
  floorOf("campos", 1, "neptuno", 1, 35, -5),
  floorOf("campos", 2, "neptuno", 3, -35, -5),
  floorOf("campos", 3, "neptuno", 3, 35, -5),
  // Saturn (269 m, the biggest): Ciencias' two floors on its lowest terrace.
  floorOf("ciencias", 0, "saturno", 2, -50, -10),
  floorOf("ciencias", 1, "saturno", 2, 50, -10),
  // Saturn's middle terrace: the training's special floor (340 × 117 m at the game's scale), behind its statues.
  enEsfera({ id: "astronautas:piso-especial", tower: "astronautas", especial: true, hondo: 15 }, "saturno", 1, 0, -10),
  // Jupiter (201 m): Servicios' three big floors on its terrace 3; its other two and Producción's first on terrace 4
  // (farther back, not over them); Producción's other two on terrace 5.
  enEsfera({ id: "servicios:piso-1", tower: "servicios", piso: 0, hondo: 16 }, "jupiter", 2, -85, -10),
  enEsfera({ id: "servicios:piso-2", tower: "servicios", piso: 1, hondo: 16 }, "jupiter", 2, 0, -10),
  enEsfera({ id: "servicios:piso-3", tower: "servicios", piso: 2, hondo: 16 }, "jupiter", 2, 85, -10),
  floorOf("servicios", 3, "jupiter", 3, -70, -80),
  floorOf("servicios", 4, "jupiter", 3, 0, -80),
  floorOf("produccion", 0, "jupiter", 3, 70, -80),
  floorOf("produccion", 1, "jupiter", 4, -40, -10),
  floorOf("produccion", 2, "jupiter", 4, 40, -10),
  // Saturn's top terrace: the crown of Ciencias with its castles (the residence and the classroom).
  enEsfera({ id: "ciencias:cima", tower: "ciencias", cima: true, hondo: 22 }, "saturno", 0, 0, -10),
];

/** Where the plant of self-sufficiency stands (D65; data/fondo-marino.ts PLANTA_S2): in the Sun (D108: the only floor in it), on its terrace 3. */
export const PLANTA_EN_EL_SOL = enEsfera({ id: "autosustento:planta", tower: "autosustento", hondo: 14 }, "sol", 2, 0, -12);

/** The rules of a sphere (nuestro): room round its floor, its door (over the floor, its radius), its rim of glass. */
export const ESFERA_PISO = {
  /** Kept between the floor's farthest corner (its ring's) and the glass, m. */
  margen: 8,
  /** The door's middle over the floor, m, and its radius: a share of the sphere's, within these. */
  puertaSobre: 5,
  puertaParte: 0.14,
  puertaMin: 10,
  puertaMax: 22,
  /** The landing in front of the door, inside, m from the glass: where one lands flying in. */
  rellano: 7,
  /** The rim of glass round the floor of glass, m: its boxes' half side and how high over the floor. */
  borde: { half: 1.6, alto: 2.6 },
  /** The floor of glass in strips this wide, m. */
  tira: 4,
} as const;

/** The middle of a sphere in the world (the hall's middle at (hx, hz)). */
export function centroEsfera(d: EsferaPisoDef, hx: number, hz: number): P3 {
  const a = (d.az * Math.PI) / 180;
  return { x: hx + d.rH * Math.cos(a), y: d.y, z: hz + d.rH * Math.sin(a) };
}
/** The height of a sphere's floor. */
export const sueloEsfera = (d: EsferaPisoDef): number => d.y - d.hondo;

/** The way a floor looks on the plan (unit): its `mira`, or the hall's middle. */
export function haciaDonde(d: EsferaPisoDef): { x: number; z: number } {
  const a = ((d.mira ?? d.az + 180) * Math.PI) / 180;
  return { x: Math.cos(a), z: Math.sin(a) };
}
/** The side (sanctuary 1's `side`: its front, +z, the world's +z, +x, −z or −x) that faces the hall's middle best (or `mira`, degrees). */
export function ladoHaciaCentro(az: number, mira?: number): number {
  const a = ((mira ?? az + 180) * Math.PI) / 180;
  const d = { x: Math.cos(a), z: Math.sin(a) };
  const fronts = [d.z, d.x, -d.z, -d.x];
  return fronts.indexOf(Math.max(...fronts));
}

/**
 * Sanctuary 1's buildTowers placer for the hall at (hx, hz): every floor and crown listed, at its sphere's middle, facing
 * the middle. `defs`: another placing of the same floors round another middle (D62: data/pisos-nube.ts, on clouds).
 */
export function placerEsferas(hx: number, hz: number, bare?: (t: TowerSpec) => BareTree | undefined, defs: readonly EsferaPisoDef[] = ESFERAS_PISO): FloorPlacer {
  const spot = (d: EsferaPisoDef): FloorSpot => {
    const c = centroEsfera(d, hx, hz);
    return { c: { x: c.x, z: c.z }, y: sueloEsfera(d), side: ladoHaciaCentro(d.az, d.mira) };
  };
  return {
    // The colossal trees are trunks alone (no branches nor orchard tips).
    noBranches: true,
    floor: (t: TowerSpec, i: number) => {
      const d = defs.find((q) => q.tower === t.id && q.piso === i);
      return d ? spot(d) : undefined;
    },
    crown: (t: TowerSpec) => {
      const d = defs.find((q) => q.tower === t.id && q.cima);
      return d ? spot(d) : undefined;
    },
    ...(bare ? { bare } : {}),
  };
}

/** The radius of a sphere that holds a floor whose farthest corner is `rho` m from its middle on the plan, `hondo` m under it (`margen` m kept round it). */
export const radioPara = (rho: number, hondo: number, margen: number = ESFERA_PISO.margen): number => Math.hypot(rho + margen, hondo);

/** The farthest corner of these rectangles from (x, z), m. */
export const esquinaMasLejos = (rs: readonly Rect[], x: number, z: number): number =>
  Math.max(0, ...rs.flatMap((r) => [Math.hypot(r.x0 - x, r.z0 - z), Math.hypot(r.x1 - x, r.z0 - z), Math.hypot(r.x0 - x, r.z1 - z), Math.hypot(r.x1 - x, r.z1 - z)]));

/** A sphere of a floor with its door, its radius `r`, facing the hall's middle at (hx, hz) (or its `mira`). */
export function burbujaPiso(d: EsferaPisoDef, r: number, hx: number, hz: number): Burbuja {
  const E = ESFERA_PISO;
  const c = centroEsfera(d, hx, hz);
  const out = haciaDonde(d);
  const py = sueloEsfera(d) + E.puertaSobre;
  const reach = Math.sqrt(Math.max(0, r * r - (py - c.y) ** 2));
  const pr = Math.min(E.puertaMax, Math.max(E.puertaMin, E.puertaParte * r));
  return { id: d.id, c, r, puerta: { c: { x: c.x + out.x * reach, y: py, z: c.z + out.z * reach }, r: pr, out } };
}

/** The round of the sphere's glass floor (its radius at the floor's height), less a hand. */
export const radioCubierta = (b: Burbuja, y: number): number => Math.sqrt(Math.max(0, b.r * b.r - (y - b.c.y) ** 2)) - 0.3;
/** The strips of the glass floor reach this far past the bubble's skin (D60): off its edge she steps into the water, never into the air of the bubble under it, m. */
const PASADA_PIEL_M = 0.8;

/** The landing inside the door, on the glass floor at `y`: where one lands flying in and takes off flying out. */
export function rellano(b: Burbuja, y: number): P3 {
  const k = radioCubierta(b, y) - ESFERA_PISO.rellano;
  return { x: b.c.x + b.puerta.out.x * k, y, z: b.c.z + b.puerta.out.z * k };
}

function resta(r: Rect, h: Rect): Rect[] {
  if (h.x0 >= r.x1 || h.x1 <= r.x0 || h.z0 >= r.z1 || h.z1 <= r.z0) return [r];
  const out: Rect[] = [];
  if (h.z0 > r.z0) out.push({ ...r, z1: h.z0 });
  if (h.z1 < r.z1) out.push({ ...r, z0: h.z1 });
  const z0 = Math.max(r.z0, h.z0);
  const z1 = Math.min(r.z1, h.z1);
  if (h.x0 > r.x0) out.push({ x0: r.x0, x1: h.x0, z0, z1 });
  if (h.x1 < r.x1) out.push({ x0: h.x1, x1: r.x1, z0, z1 });
  return out;
}

/**
 * The glass floor of a sphere at `y` as strips (walk.ts rectangles), less the holes (the floor it holds, which is its own).
 * Since D60 the sphere is a bubble of air in the water: the strips cover its whole round at that height and a hand past
 * its skin (each as long as the round at its edge nearer the middle), so that walking off it she goes into the water.
 */
export function cubierta(b: Burbuja, y: number, huecos: readonly Rect[] = [], tira: number = ESFERA_PISO.tira): Rect[] {
  const R = radioCubierta(b, y) + 0.3 + PASADA_PIEL_M;
  const n = Math.max(1, Math.ceil((2 * R) / tira));
  const out: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = -R + (2 * R * i) / n;
    const u1 = -R + (2 * R * (i + 1)) / n;
    const m = Math.min(Math.abs(u0), Math.abs(u1)) * (u0 < 0 && u1 > 0 ? 0 : 1);
    const h = Math.sqrt(Math.max(0, R * R - m * m));
    if (h < 0.5) continue;
    const strip = { x0: b.c.x + u0, x1: b.c.x + u1, z0: b.c.z - h, z1: b.c.z + h };
    out.push(...huecos.reduce<Rect[]>((acc, q) => acc.flatMap((s) => resta(s, q)), [strip]));
  }
  return out;
}

/**
 * D95 (T76, Berón 2026-12-11: «las esferas mural… deberían tener pisos transparentes que cubran toda la esfera, es así que
 * adquieren espacio para meter pisos, y los pisos que se meten en esferas del sistema solar se supone que dejan de tener
 * esferas propias»). A floor in a sphere of the solar system (on one of its terraces: `terraza`; since D108 every one) has
 * no bubble of its own: no skin, no air of its own, no glass floor round it but the terrace's; it breathes the sphere's
 * air. Its `Burbuja` (burbujaPiso) stays only as the place of its landing and its door's side (where flights land:
 * domain/vuelo-esferas.ts goes straight).
 */
export const sinBurbujaPropia = (d: EsferaPisoDef): boolean => d.terraza !== undefined;

/** The glass floors of the spheres' terraces in strips this wide, m (fewer boxes: walk.ts is indexed). */
export const TIRA_SOL_M = 8;

/**
 * The terraces of the spheres that hold floors as whole floors of glass (D95, D108): at each terrace's height, the
 * sphere's whole round (in front of the statues and behind them) to a hand past its skin, as walk.ts strips, less
 * `huecos(e, k)` (the floors standing on it, and whatever else covers it). The hall's middle at (hx, 0, hz). Walked on;
 * flying (D108) she goes through them (domain/vuelo-libre.ts: a floor `pasable` stops her only when she lands).
 */
export function suelosDeEsferas(hx: number, hz: number, huecos: (e: EsferaConPisos, k: number) => readonly Rect[] = () => []): { e: EsferaConPisos; k: number; y: number; rects: Rect[] }[] {
  return (Object.keys(ESFERAS_CON_PISOS) as EsferaConPisos[]).flatMap((e) => {
    const E = ESFERAS_CON_PISOS[e];
    const c = { x: hx + E.c.x, y: E.c.y, z: hz + E.c.z };
    const b: Burbuja = { id: e, c, r: E.radio, puerta: { c, r: 0, out: { x: 0, z: -1 } } };
    return E.terrazas.map((t, k) => ({ e, k, y: c.y + t, rects: cubierta(b, c.y + t, huecos(e, k), TIRA_SOL_M) }));
  });
}
/** The Sun's alone (T76's). */
export const suelosDelSol = (hx: number, hz: number, huecos: (k: number) => readonly Rect[] = () => []): { k: number; y: number; rects: Rect[] }[] =>
  suelosDeEsferas(hx, hz, (e, k) => (e === "sol" ? huecos(k) : [])).filter((s) => s.e === "sol").map(({ k, y, rects }) => ({ k, y, rects }));
