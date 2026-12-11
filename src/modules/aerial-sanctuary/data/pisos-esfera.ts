import type { Rect, Solid } from "../domain/walk";
import type { Burbuja, P3 } from "../domain/vuelo-esferas";
import type { BareTree, FloorPlacer, FloorSpot } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";

/**
 * THE FLOORS IN GLASS SPHERES ROUND THE MIDDLE (D43, D48, T51; Berón 2026-12-10: «dicho agujero negro se puede colocar en
 * el centro, y alrededor se pueden crear esferas transparentes que contengan cada una uno de los pisos flotando; entonces
 * ya no estarían en las paredes»; the spheres stand still, to fly in and out of). Each floor of sanctuary 1's buildings
 * (as it is: its plan, its things, its ring), the crown of Ciencias with its castles and the training's special floor
 * float each in a sphere of glass, still, round the hall's middle (Sagittarius A*, T50), no longer born from its wall:
 * a floor of glass at the floor's height fills the sphere's round (walked on, the floor's area), a rim of glass round it,
 * and one round DOOR facing the middle, where one flies in and out (domain/vuelo-esferas.ts; no carpets since D42).
 * Inside, one walks with the world's gravity, down to the floor. FICCIÓN (nuestro).
 *
 * Where (nuestro, T51): a ring 620 m from the hall's axis at two heights (the spheres' middles at 100 and 260 m over the
 * lake), each building's floors together, zigzagging up and down, in the order their walls held them (Entrenamiento, the
 * Campos and Ciencias to the east, Servicios and Producción to the west); the special floor, the biggest, alone to the
 * north (its front, where its rooms open, facing the middle); the crown to the west-south-west. The south (the gates')
 * stays clear: from each gate the comb at the middle is seen (montana.test.ts, with rays). Free for the solar system
 * that orbits Sagittarius A* (T50): the hall within ~500 m of its axis and its whole lower half (`BANDA_PISOS`).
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
}

const RING_R = 620;
const LOW = 100;
const HIGH = 260;
const floorOf = (tower: string, piso: number, az: number, alto: boolean): EsferaPisoDef => ({ id: `${tower}:piso-${piso + 1}`, tower, piso, az, rH: RING_R, y: alto ? HIGH : LOW, hondo: 16 });

/** Every floor's sphere (nuestro, T51; positions for the drawing scale up to 1,5: montana.test.ts checks them at both). */
export const ESFERAS_PISO: readonly EsferaPisoDef[] = [
  // East: Entrenamiento, the Campos, Ciencias (zigzag: a floor low, the next high).
  ...[-48, -38.5, -29, -19.5].map((az, i) => floorOf("entrenamiento", i, az, i % 2 === 1)),
  ...[-5, 4.5, 14, 23.5].map((az, i) => floorOf("campos", i, az, i % 2 === 1)),
  ...[38, 47.5].map((az, i) => floorOf("ciencias", i, az, i % 2 === 1)),
  // North: the training's special floor (all its rooms on one platform), its front to the middle.
  { id: "astronautas:piso-especial", tower: "astronautas", especial: true, az: 90, rH: 740, y: 240, hondo: 15 },
  // West: Servicios, Producción and the crown of Ciencias with its castles (the residence and the classroom).
  ...[120, 129.5, 139, 148.5, 158].map((az, i) => floorOf("servicios", i, az, i % 2 === 1)),
  ...[172, 181.5, 191].map((az, i) => floorOf("produccion", i, az, i % 2 === 0)),
  { id: "ciencias:cima", tower: "ciencias", cima: true, az: 212, rH: RING_R, y: 140, hondo: 22 },
];

/**
 * What the spheres keep to (for T50's solar system and T52's trees): their glass within this band, m from the hall's
 * axis and over the lake. Out of it they never go (montana.test.ts).
 */
export const BANDA_PISOS = { rMin: 500, rMax: 940, yMin: 30, yMax: 440, surLibreDeg: 35 } as const;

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

/** The side (sanctuary 1's `side`: its front, +z, the world's +z, +x, −z or −x) that faces the hall's middle best. */
export function ladoHaciaCentro(az: number): number {
  const a = (az * Math.PI) / 180;
  const d = { x: -Math.cos(a), z: -Math.sin(a) };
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
    return { c: { x: c.x, z: c.z }, y: sueloEsfera(d), side: ladoHaciaCentro(d.az) };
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

/** A sphere of a floor with its door, its radius `r`, facing the hall's middle at (hx, hz). */
export function burbujaPiso(d: EsferaPisoDef, r: number, hx: number, hz: number): Burbuja {
  const E = ESFERA_PISO;
  const c = centroEsfera(d, hx, hz);
  const h = Math.hypot(hx - c.x, hz - c.z) || 1;
  const out = { x: (hx - c.x) / h, z: (hz - c.z) / h };
  const py = sueloEsfera(d) + E.puertaSobre;
  const reach = Math.sqrt(Math.max(0, r * r - (py - c.y) ** 2));
  const pr = Math.min(E.puertaMax, Math.max(E.puertaMin, E.puertaParte * r));
  return { id: d.id, c, r, puerta: { c: { x: c.x + out.x * reach, y: py, z: c.z + out.z * reach }, r: pr, out } };
}

/** The round of the sphere's glass floor (its radius at the floor's height), less a hand. */
export const radioCubierta = (b: Burbuja, y: number): number => Math.sqrt(Math.max(0, b.r * b.r - (y - b.c.y) ** 2)) - 0.3;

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

/** The glass floor of a sphere at `y` as strips (walk.ts rectangles), less the holes (the floor it holds, which is its own). */
export function cubierta(b: Burbuja, y: number, huecos: readonly Rect[] = []): Rect[] {
  const R = radioCubierta(b, y);
  const n = Math.max(1, Math.ceil((2 * R) / ESFERA_PISO.tira));
  const out: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = -R + (2 * R * i) / n;
    const u1 = -R + (2 * R * (i + 1)) / n;
    const m = (u0 + u1) / 2;
    const h = Math.sqrt(Math.max(0, R * R - m * m));
    if (h < 0.5) continue;
    const strip = { x0: b.c.x + u0, x1: b.c.x + u1, z0: b.c.z - h, z1: b.c.z + h };
    out.push(...huecos.reduce<Rect[]>((acc, q) => acc.flatMap((s) => resta(s, q)), [strip]));
  }
  return out;
}

/** The rim of glass round the glass floor at `y` (solid, not drawn: the sphere's glass is), open at the door. */
export function bordeCristal(b: Burbuja, y: number): Solid[] {
  const E = ESFERA_PISO.borde;
  const R = radioCubierta(b, y) + 0.6;
  const n = Math.ceil((2 * Math.PI * R) / (2 * E.half));
  const door = Math.atan2(b.puerta.out.z, b.puerta.out.x);
  const open = Math.asin(Math.min(1, (b.puerta.r * 0.8) / R));
  const out: Solid[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    let da = Math.abs(a - door) % (2 * Math.PI);
    if (da > Math.PI) da = 2 * Math.PI - da;
    if (da < open) continue;
    const x = b.c.x + R * Math.cos(a);
    const z = b.c.z + R * Math.sin(a);
    out.push({ x0: x - E.half, x1: x + E.half, z0: z - E.half, z1: z + E.half, y0: y - 1.2, y1: y + E.alto });
  }
  return out;
}
