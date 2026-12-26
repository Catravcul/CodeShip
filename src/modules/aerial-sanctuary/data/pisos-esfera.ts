import type { Rect } from "../domain/walk";
import type { Burbuja, P3 } from "../domain/vuelo-esferas";
import type { BareTree, FloorPlacer, FloorSpot } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { PLANETAS_EN_ORDEN, SITIOS_SS } from "./tallas-nave";
import { apilar } from "../domain/tallas-sistema-solar";

/**
 * THE FLOORS IN THE SOLAR SYSTEM'S SPHERES (D126, T98; before, D108 and T83: on the terraces of the statues' bands of the
 * Sun and the four giants; D79, T68: all in the Sun). Berón (2026-12-11, D108): «repartir los pisos entre el sol y los
 * planetas (la idea original), no casi todos en el sol ni uno en su propia esfera»; D95: «un piso metido en una esfera
 * del sistema solar deja de tener su esfera propia»; D126 (2026-12-12): «fuera las estatuas y sus terrazas (se quedan las
 * esferas)».
 *
 * Each floor of sanctuary 1's buildings (as it is: its plan, its things, its ring), the crown of Ciencias with its castles,
 * the training's special floor and the plant of self-sufficiency (D65) stand, one over another, on their own glass (the
 * floor's deck, a round of glass ~8 m past its plate: no terraces since D126) inside one of the spheres that hold floors
 * (data/centro-galactico.ts `CON_PISOS`: since D147, T110, all nine bodies, by the law of data/tallas-nave.ts), in the
 * sphere's air (no bubble of its own), its landing to the south (`MIRA_SUR`). Shared by `cuotasDePisos` (none empty, no
 * two differing by more than one: `PISOS_POR_CUERPO`): the Sun (627 m) the plant, the special floor and Producción 3;
 * Saturn (267 m) the crown of Ciencias and Ciencias' two floors; Jupiter (201 m) Servicios' three big floors; Uranus and
 * Neptune, Entrenamiento; the Earth and Mars, the Campos; Venus, Producción 1–2; Mercury, Servicios 4–5. FICCIÓN
 * (nuestro). Checked in montana.test.ts (each inside its sphere, on its level, ~4 m of air from its things to the next
 * level up, none on another) and pisos-esfera.test.ts.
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
  /** In a sphere of the solar system (D108, D126: `ESFERAS_CON_PISOS`): which, and its floor's height over the sphere's middle, m. */
  readonly esfera?: string;
  readonly nivel?: number;
}

/**
 * The spheres as the floors need them (D147, T110: all nine, from data/tallas-nave.ts, a leaf, so this file loads before
 * data/montana.ts; pisos-esfera.test.ts checks them against data/centro-galactico.ts): each one's middle from the hall's
 * (at the lake's height 0, the Sun's) where it stands (D126: all still, `MOVIMIENTO`), and its radius, m.
 */
export const ESFERAS_CON_PISOS = SITIOS_SS as Readonly<Record<"sol" | (typeof PLANETAS_EN_ORDEN)[number], (typeof SITIOS_SS)[string]>>;
export type EsferaConPisos = keyof typeof ESFERAS_CON_PISOS;
/** Where the floors in a sphere look (azimuth, degrees): the south, the gates' side (D79). */
export const MIRA_SUR = -90;
/** The Sun as the floors need it (T68's name; D108: one of `ESFERAS_CON_PISOS`). */
export const SOL_PARA_PISOS = { ...ESFERAS_CON_PISOS.sol, mira: MIRA_SUR } as const;

/**
 * A floor in sphere `e`, its floor `nivel` m over the sphere's middle, at (`x`, `z`) m from the sphere's axis (the hall's
 * axes), looking south.
 */
function enEsfera(base: Omit<EsferaPisoDef, "az" | "rH" | "y" | "mira" | "nivel" | "esfera">, e: EsferaConPisos, nivel: number, x = 0, z = 0): EsferaPisoDef {
  const E = ESFERAS_CON_PISOS[e];
  const wx = E.c.x + x;
  const wz = E.c.z + z;
  return { ...base, az: (Math.atan2(wz, wx) * 180) / Math.PI, rH: Math.hypot(wx, wz), y: E.c.y + nivel + base.hondo, mira: MIRA_SUR, esfera: e, nivel };
}

/**
 * D147 (T110; Berón 2026-12-14: «los pisos deberían distribuirse entre los planetas y sol, ahora mismo… muchos acumulados
 * en pocos planetas y muchos planetas quedaban vacíos»). The bodies by size, the biggest first: the floors are shared
 * among them by `cuotasDePisos` (domain/tallas-sistema-solar.ts: none empty, no two differing by more than one): 21 in
 * 9, three in the Sun, Saturn and Jupiter, two in each of the rest.
 */
export const CUERPOS_POR_TALLA: readonly EsferaConPisos[] = (Object.keys(ESFERAS_CON_PISOS) as EsferaConPisos[]).slice().sort((a, b) => ESFERAS_CON_PISOS[b].radio - ESFERAS_CON_PISOS[a].radio);

/** A floor of the list: which (a floor of sanctuary 1, a crown, the special floor, the plant) and how deep under its bubble's middle. */
type PisoBase = Omit<EsferaPisoDef, "az" | "rH" | "y" | "mira" | "nivel" | "esfera">;
const piso = (tower: string, i: number): PisoBase => ({ id: `${tower}:piso-${i + 1}`, tower, piso: i, hondo: 16 });
const PLANTA_BASE: PisoBase = { id: "autosustento:planta", tower: "autosustento", hondo: 14 };

/**
 * Which floors in which body, from the lowest up (nuestro, T110): a building's floors kept together where its share
 * allows; the biggest floors in the biggest bodies (the special floor, 339 × 117 m, in the Sun; the crown of Ciencias
 * in Saturn; Servicios' three big floors in Jupiter).
 */
export const PISOS_POR_CUERPO: Readonly<Record<EsferaConPisos, readonly PisoBase[]>> = {
  sol: [PLANTA_BASE, { id: "astronautas:piso-especial", tower: "astronautas", especial: true, hondo: 15 }, piso("produccion", 2)],
  saturno: [{ id: "ciencias:cima", tower: "ciencias", cima: true, hondo: 22 }, piso("ciencias", 0), piso("ciencias", 1)],
  jupiter: [piso("servicios", 0), piso("servicios", 1), piso("servicios", 2)],
  urano: [piso("entrenamiento", 0), piso("entrenamiento", 1)],
  neptuno: [piso("entrenamiento", 2), piso("entrenamiento", 3)],
  tierra: [piso("campos", 0), piso("campos", 1)],
  marte: [piso("campos", 2), piso("campos", 3)],
  venus: [piso("produccion", 0), piso("produccion", 1)],
  mercurio: [piso("servicios", 3), piso("servicios", 4)],
};

/** One floor over another in a sphere: this far apart (a floor's things are 18 m at most, and 4 m of air and more), m. */
export const PASO_PISOS = { paso: 24, alto: 18 } as const;

/** Every floor in its body, one over another, the stack centred on the body's middle. */
const TODOS: readonly EsferaPisoDef[] = (Object.keys(PISOS_POR_CUERPO) as EsferaConPisos[]).flatMap((e) => {
  const ps = PISOS_POR_CUERPO[e];
  const niveles = apilar(ps.length, PASO_PISOS.paso, PASO_PISOS.alto);
  return ps.map((p, i) => enEsfera(p, e, niveles[i]!));
});

/** Every floor but the plant (its own name below), in its sphere. */
export const ESFERAS_PISO: readonly EsferaPisoDef[] = TODOS.filter((d) => d.id !== PLANTA_BASE.id);

/** Where the plant of self-sufficiency stands (D65; data/fondo-marino.ts PLANTA_S2): in the Sun, its lowest level. */
export const PLANTA_EN_EL_SOL = TODOS.find((d) => d.id === PLANTA_BASE.id)!;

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
 * D95 (T76, Berón 2026-12-11: «los pisos que se meten en esferas del sistema solar se supone que dejan de tener esferas
 * propias»). A floor in a sphere of the solar system (since D108 every one) has no bubble of its own: no skin, no air of
 * its own; it breathes the sphere's air. Its glass floor round it (its deck: `cubierta`) is its own since D126 (no
 * terraces): walked on, flown through (`Floor.pasable`). Its `Burbuja` (burbujaPiso) stays as the size of its deck and the
 * place of its landing and its door's side (where flights land: domain/vuelo-esferas.ts goes straight).
 */
export const sinBurbujaPropia = (d: EsferaPisoDef): boolean => d.esfera !== undefined;
