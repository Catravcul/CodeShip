import { PLANO_ESCUELA } from "@modules/lengai/data/escuela-plano";
import { SALAS_SAB002 } from "@modules/lengai/data/sab002-salas";
import { GRUPOS_SAB006 } from "@modules/lengai/data/sab006-grupos";
import { EdificioArbol } from "@modules/lengai/domain/edificio-arbol";
import { emplazamiento, type Emplazamiento } from "../data/sab-map";

/**
 * LOS EDIFICIOS-ÁRBOL EN SU SITIO DE LA SABANA. Cada uno, lejos de los demás (data/sab-map.ts EMPLAZAMIENTOS), con su
 * exterior en su claro y sus salas como escenas aparte (Berón 2026-12-25: «el interior no se renderiza desde fuera y el
 * exterior no se renderiza desde dentro… debe haber una puerta para entrar en el edificio y una salida»).
 *
 * El primero, SAB-002 (la variación del edificio de estudio): su modelo trae el plano de la escuela, por el que se anda
 * (sus rampas y terrazas), girado y puesto en su sector. Aquí, dónde quedan sus puertas en el mapa. El segundo, SAB-006
 * (el Centro de Alimentación), en G3: aún sin plano de pisar, así que de él solo son pared sus tres troncos y se entra
 * por su puerta del suelo o desde el Mapa. Puro.
 */
export const SITIO_SAB002: Emplazamiento = emplazamiento("SAB-002")!;

/** Its decks, ramps and trunks, at its site: heights over its clearing's ground. */
export const PLANO_SAB002 = new EdificioArbol(PLANO_ESCUELA, {
  en: { x: SITIO_SAB002.x, z: SITIO_SAB002.z, yaw: SITIO_SAB002.mira },
  llano: { r: 48, funde: 70 },
  patio: { bx: -1.5, by: -23, r: 7 },
});

export interface PuertaSabana {
  readonly edificio: string;
  /** The room it opens (a `SalaInterior` id). */
  readonly sala: string;
  /** Its middle on the map, its floor over the clearing's ground, and its reach, m. */
  readonly x: number;
  readonly z: number;
  readonly y: number;
  readonly r: number;
  /** The building's own way in from the ground (the others are each room's, up on its deck). */
  readonly principal: boolean;
}

const SALA = (id: string): string => `sab-002:${id}`;
/** How far out of a closed room's wall its door is offered: on the ring of deck around it, m. */
const ANTE_SALA = 2.2;

/**
 * SAB-002's doors. Its own, on the ground at the foot of its ramp, opens its lowest room (the others, from the Mapa or
 * walking up to each); and each closed room's, all around its wall on its deck.
 */
export const PUERTAS_SAB002: readonly PuertaSabana[] = [
  { edificio: SITIO_SAB002.id, sala: SALA(SALAS_SAB002[0].id), ...PLANO_SAB002.aEscena(-1.5, -46), y: 0, r: 4, principal: true },
  ...SALAS_SAB002.map((s) => ({ edificio: SITIO_SAB002.id, sala: SALA(s.id), ...PLANO_SAB002.aEscena(s.bx, s.by), y: s.z, r: s.r + ANTE_SALA, principal: false })),
];

/** The door she stands at: within its reach and on its floor (`y`: her feet over the clearing's ground). The nearest for its size. */
export function puertaEn(x: number, z: number, y: number, puertas: readonly PuertaSabana[] = PUERTAS_SAB002): PuertaSabana | undefined {
  let mejor: PuertaSabana | undefined;
  let k = Infinity;
  for (const p of puertas) {
    if (Math.abs(y - p.y) > 1.5) continue;
    const d = Math.hypot(x - p.x, z - p.z) / p.r;
    if (d <= 1 && d < k) [mejor, k] = [p, d];
  }
  return mejor;
}

/** The floor of SAB-002 under her (over the clearing's ground), «pared», or undefined off it. */
export const pisoSab002 = (x: number, z: number, y: number): number | "pared" | undefined => PLANO_SAB002.piso(x, z, y);

// ── SAB-006, el Centro de Alimentación (sector G3) ──────────────────────────────────────────────────────────────────
export const SITIO_SAB006: Emplazamiento = emplazamiento("SAB-006")!;

/** From its model's plan (x east, y north; its front, the apple and the lake, south) to the map, turned as it stands. */
const aMapa006 = (bx: number, by: number): { x: number; z: number } => {
  const c = Math.cos(SITIO_SAB006.mira);
  const s = Math.sin(SITIO_SAB006.mira);
  return { x: SITIO_SAB006.x + bx * c - by * s, z: SITIO_SAB006.z - bx * s - by * c };
};

/** How thick its apple trees are where she walks (tools/blender/sab006.py: thick trunks on long roots), m. */
const TRONCO_SAB006 = 4.5;
/** Its three living trunks (A behind; B and C in front): walls to her. Their tops, about 60 m up. */
export const TRONCOS_SAB006: readonly { readonly x: number; readonly z: number; readonly r: number }[] = GRUPOS_SAB006.filter((g) => g.id.startsWith("arbol")).map((g) => ({ ...aMapa006(g.bx, g.by), r: TRONCO_SAB006 }));
const ALTO_SAB006 = 60;

/**
 * SAB-006's door: the gate of the winding stair under its hall (catalogo-edificios.ts: model x 6,6, z −1,7), on the
 * ground. It opens its community dining hall; the other ten rooms, from the Mapa («Interiores»): its decks are not
 * walked yet (it brings no plan to step on).
 */
export const PUERTAS_SAB006: readonly PuertaSabana[] = [{ edificio: SITIO_SAB006.id, sala: "sab-006:comedor", ...aMapa006(6.6, 1.7), y: 0, r: 4, principal: true }];

/** What of SAB-006 stops her: its trunks (unless she flies over the tree). No floor of its own yet. */
export function pisoSab006(x: number, z: number, y: number): "pared" | undefined {
  if (y > ALTO_SAB006) return undefined;
  for (const t of TRONCOS_SAB006) if (Math.hypot(x - t.x, z - t.z) < t.r) return "pared";
  return undefined;
}

/** A tree-building standing in the savanna: its site, its doors, what of it she steps on, and from where it is seen whole. */
export interface EdificioEnSitio {
  readonly sitio: Emplazamiento;
  readonly puertas: readonly PuertaSabana[];
  /** Its floor under her (over its clearing's ground), «pared», or undefined off it. */
  piso(x: number, z: number, y: number): number | "pared" | undefined;
  /** Where the Mapa leaves her: south of it, far enough to see its trees whole, looking at it (`yaw` as `Paseo.poner`). */
  readonly mirador: { readonly x: number; readonly z: number; readonly yaw: number };
}
const principal002 = PUERTAS_SAB002.find((p) => p.principal)!;
export const EDIFICIOS_SABANA: readonly EdificioEnSitio[] = [
  { sitio: SITIO_SAB002, puertas: PUERTAS_SAB002, piso: pisoSab002, mirador: { x: principal002.x + 8, z: principal002.z + 55, yaw: Math.atan2(8, 55) } },
  { sitio: SITIO_SAB006, puertas: PUERTAS_SAB006, piso: pisoSab006, mirador: { x: SITIO_SAB006.x + 10, z: SITIO_SAB006.z + 100, yaw: Math.atan2(10, 100) } },
];
