import { PLANO_ESCUELA } from "@modules/lengai/data/escuela-plano";
import { SALAS_SAB002 } from "@modules/lengai/data/sab002-salas";
import { EdificioArbol } from "@modules/lengai/domain/edificio-arbol";
import { emplazamiento, type Emplazamiento } from "../data/sab-map";

/**
 * LOS EDIFICIOS-ÁRBOL EN SU SITIO DE LA SABANA. Cada uno, lejos de los demás (data/sab-map.ts EMPLAZAMIENTOS), con su
 * exterior en su claro y sus salas como escenas aparte (Berón 2026-12-25: «el interior no se renderiza desde fuera y el
 * exterior no se renderiza desde dentro… debe haber una puerta para entrar en el edificio y una salida»).
 *
 * El primero, SAB-002 (la variación del edificio de estudio): su modelo trae el plano de la escuela, por el que se anda
 * (sus rampas y terrazas), girado y puesto en su sector. Aquí, dónde quedan sus puertas en el mapa. Puro.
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
