import type { Rect } from "../domain/walk";
import type { Burbuja, P3 } from "../domain/vuelo-esferas";
import type { BareTree, FloorPlacer, FloorSpot } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";

/**
 * THE FLOORS IN THEIR BUBBLES INSIDE THE SUN (D79, T68; before, D43, D48, T51: round the hall's middle). Berón
 * (2026-12-11, D79): «existe incluso la posibilidad de investigar cómo fusionar las esferas del sistema solar con los
 * pisos-esfera, pues las esferas del sistema solar serán gigantescas y tienen varios pisos de modo que podrían tener
 * espacio disponible entre las estatuas y allí podrían entrar los pisos que ahora tienen su propia esfera».
 *
 * Each floor of sanctuary 1's buildings (as it is: its plan, its things, its ring), the crown of Ciencias with its castles
 * and the plant of self-sufficiency (D65) float each in its bubble of air (D59, D60: in and out anywhere; inside one
 * breathes, walks on its glass floor and flies), now INSIDE THE SUN, the one sphere of the solar system that stands still
 * (D78: in the hall's middle; the planets go round it, and a floor going round would leave its routes, its masters and its
 * «Ir» behind): each on one of the Sun's four terraces of statues (data/estatuas.ts: the bands of its mural), its glass
 * floor at the terrace's ground, BEHIND the statues (the mural stands forward, its face to the south: data/centro-galactico.ts
 * `SOL`, `ESCALA.solPlano`), between one terrace and the next, its landing looking at the statues. Grouped by building,
 * each building by the story of its terrace (nuestro): Betesda (Jesus heals) holds Servicios' first floors and the crown
 * of Ciencias (the residence and the classroom); the good Samaritan and Zacchaeus (the road), Entrenamiento, the rest of
 * Servicios and the plant; the woman Jesus protects (the Temple), Ciencias and Producción; the sower (the field), the
 * Campos. The training's special floor, too big for the Sun (188 m of bubble), keeps a sphere of its own at an end the
 * solar system does not reach: up to the north (D79: «si alguno no cabe, su esfera propia en los extremos»).
 * FICCIÓN (nuestro). Checked in montana.test.ts (inside the Sun, none crossing another nor the statues' plane).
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
  /** In the Sun: the terrace (its mural's band, 0 the top) it stands on. */
  readonly terraza?: number;
}

/**
 * The Sun as the floors need it (copied here so this file loads before data/montana.ts; pisos-esfera.test.ts checks them
 * against data/centro-galactico.ts and data/estatuas.ts): its frame (its x to the hall's −x, its face, +z, to the hall's −z,
 * the south; its middle the hall's, at the lake's height 0) and its terraces' ground, m over its middle (its mural's bands).
 */
export const SOL_PARA_PISOS = { radio: 340, terrazas: [154.214, 24.096, -106.022, -234.534], plano: 102, mira: -90 } as const;

/**
 * A floor on the Sun's terrace `k` (data/estatuas.ts: its band's ground), at (`x`, `z`) m in the Sun's frame (x to the
 * right seen from its front, z towards its face, its middle at 0): its glass floor on the terrace, looking at the statues.
 */
function enElSol(base: Omit<EsferaPisoDef, "az" | "rH" | "y" | "mira" | "terraza">, k: number, x: number, z: number): EsferaPisoDef {
  const wx = -x;
  const wz = -z;
  return { ...base, az: (Math.atan2(wz, wx) * 180) / Math.PI, rH: Math.hypot(wx, wz), y: SOL_PARA_PISOS.terrazas[k]! + base.hondo, mira: SOL_PARA_PISOS.mira, terraza: k };
}
const floorOf = (tower: string, piso: number, k: number, x: number, z: number): EsferaPisoDef => enElSol({ id: `${tower}:piso-${piso + 1}`, tower, piso, hondo: 16 }, k, x, z);

/**
 * Every floor's bubble (nuestro, T68: laid by hand, the nearest to the statues first, with 30 m between bubbles at the
 * drawing's scale 1,5 and 8 m inside the Sun's glass; montana.test.ts checks them at both scales).
 */
export const ESFERAS_PISO: readonly EsferaPisoDef[] = [
  // Terrace 1 (the good Samaritan, Zacchaeus): Entrenamiento.
  floorOf("entrenamiento", 0, 1, -100, 8),
  floorOf("entrenamiento", 1, 1, 100, 8),
  floorOf("entrenamiento", 2, 1, -250, 8),
  floorOf("entrenamiento", 3, 1, 250, 8),
  // Terrace 3 (the sower): the Campos.
  floorOf("campos", 0, 3, -46, 8),
  floorOf("campos", 1, 3, 90, 8),
  floorOf("campos", 2, 3, -158, -70),
  floorOf("campos", 3, 3, 22, -110),
  // Terrace 2 (the woman Jesus protects, at the Temple): Ciencias.
  floorOf("ciencias", 0, 2, 0, 8),
  floorOf("ciencias", 1, 2, -140, 8),
  // Up to the north, out of the Sun (too big for it): the training's special floor, its front to the middle.
  { id: "astronautas:piso-especial", tower: "astronautas", especial: true, az: 90, rH: 520, y: 480, hondo: 15 },
  // Terrace 0 (Betesda) and 1: Servicios.
  enElSol({ id: "servicios:piso-1", tower: "servicios", piso: 0, hondo: 16 }, 0, -182, -2),
  enElSol({ id: "servicios:piso-2", tower: "servicios", piso: 1, hondo: 16 }, 0, 182, -2),
  enElSol({ id: "servicios:piso-3", tower: "servicios", piso: 2, hondo: 16 }, 0, -134, -154),
  floorOf("servicios", 3, 1, 172, -108),
  floorOf("servicios", 4, 1, -192, -116),
  // Terrace 2: Producción.
  floorOf("produccion", 0, 2, 140, 8),
  floorOf("produccion", 1, 2, -256, -64),
  floorOf("produccion", 2, 2, 256, -64),
  // Terrace 0: the crown of Ciencias with its castles (the residence and the classroom).
  enElSol({ id: "ciencias:cima", tower: "ciencias", cima: true, hondo: 22 }, 0, 0, -28),
];

/** Where the plant of self-sufficiency stands (D65; data/fondo-marino.ts PLANTA_S2): terrace 1, behind Entrenamiento. */
export const PLANTA_EN_EL_SOL = enElSol({ id: "autosustento:planta", tower: "autosustento", hondo: 14 }, 1, -36, -96);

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
 * esferas propias»). A floor in the Sun (on one of its terraces: `terraza`) has no bubble of its own: no skin, no air of
 * its own, no glass floor round it but the terrace's; it breathes the Sun's air. Its `Burbuja` (burbujaPiso) stays only
 * as the place of its landing and its door's side (where flights land: domain/vuelo-esferas.ts goes straight).
 */
export const sinBurbujaPropia = (d: EsferaPisoDef): boolean => d.terraza !== undefined;

/** The glass floors of the Sun's terraces in strips this wide, m (fewer boxes over its 680 m: walk.ts is indexed). */
export const TIRA_SOL_M = 8;

/**
 * The Sun's terraces as whole floors of glass (D95): at each terrace's height, the Sun's whole round (in front of the
 * statues and behind them) to a hand past its skin, as walk.ts strips, less `huecos(k)` (the floors standing on it, and
 * whatever else covers it). The Sun's middle at (hx, 0, hz) (data/centro-galactico.ts: the hall's middle, the lake's 0).
 */
export function suelosDelSol(hx: number, hz: number, huecos: (k: number) => readonly Rect[] = () => []): { k: number; y: number; rects: Rect[] }[] {
  const sol: Burbuja = { id: "sol", c: { x: hx, y: 0, z: hz }, r: SOL_PARA_PISOS.radio, puerta: { c: { x: hx, y: 0, z: hz }, r: 0, out: { x: 0, z: -1 } } };
  return SOL_PARA_PISOS.terrazas.map((y, k) => ({ k, y, rects: cubierta(sol, y, huecos(k), TIRA_SOL_M) }));
}
