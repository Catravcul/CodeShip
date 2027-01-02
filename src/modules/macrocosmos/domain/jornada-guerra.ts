import { ROPA_OFICIO } from "@modules/personajes/data/piezas";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { Rol } from "../data/ejercito";
import { CUIDA_ANIMALES, JORNADA_GUERRA, PASOS, ROPA_ANIMALES, ROPA_EDIFICIO, ROPA_OBRA, TAREAS, type Bloque, type Carga, type Paso } from "../data/jornada-guerra";
import type { Turno } from "./horario";
import type { Punto } from "./terreno";

/**
 * The rules of the working day in a war (data/jornada-guerra.ts): which part of it each one is at and what they do in it.
 * Pure: the match (partida.ts) says where each place is and walks them there. It is what the idle do: it gives and takes
 * nothing, and any order comes first.
 */
export interface Quehacer {
  readonly bloque: Bloque;
  readonly paso: Paso;
  /** The steps after this one. */
  readonly sigue: readonly Paso[];
  /** Where, and how near is there (m). */
  destino: Punto;
  readonly cercaM: number;
  /** The herd it goes to (its place in `FaunaCampo.manadas`), until it has seen where it grazes now. */
  manada?: number;
  /** Whom a medic goes to see (its id). */
  paciente?: number;
  /** Seconds left there, and since it set out. */
  queda: number;
  lleva: number;
  /** Whether it has got there. */
  ahi: boolean;
}

/** What one does at that hour, with so many of its free time gone. */
export const bloqueDe = (t: Turno, libre: number): Bloque => (t === "estudio" ? "estudio" : t !== "libre" ? "tareas" : libre < JORNADA_GUERRA.comeH ? "comida" : libre < JORNADA_GUERRA.casaH ? "libre" : "casa");

/** What one does in that part of the day. */
export const pasosDe = (b: Bloque, rol: Rol, conAnimales: boolean): readonly Paso[] => (b !== "tareas" ? PASOS[b] : conAnimales ? CUIDA_ANIMALES : TAREAS[rol]);

/** How many of those warriors may be out with the animals at a time. */
export const guardiasFuera = (guerreros: number): number => Math.min(JORNADA_GUERRA.guardias.maximo, Math.floor(guerreros / JORNADA_GUERRA.guardias.uno));

/** What someone has in their hands now (nothing, in a fight): what its step brings, until it is there; or a load of the works. */
export function cargaDe(u: { readonly rival?: number; readonly quehacer?: Quehacer; readonly acarreo?: "ida" | "vuelta" }): Carga | undefined {
  if (u.rival !== undefined) return undefined;
  if (u.acarreo) return u.acarreo === "vuelta" ? "material" : undefined;
  return u.quehacer?.paso.lleva;
}

/** What someone is at in their day, for their frame; nothing, in a fight or with an order to follow. */
export function diceQuehacer(u: { readonly rival?: number; readonly quehacer?: Quehacer; readonly acarreo?: "ida" | "vuelta" }): string {
  if (u.rival !== undefined) return "";
  const que = u.acarreo ? (u.acarreo === "ida" ? "va a por material" : "lleva material a la obra") : u.quehacer?.paso.dice;
  return que ? `${que[0]!.toUpperCase()}${que.slice(1)}` : "";
}

/** What of someone says what they are at now: their role, whom they fight, their order, the post they hold and their day's task. */
export interface EnFaena {
  readonly profesion: Rol;
  readonly rival?: number;
  readonly orden: { readonly tipo: string; readonly edificio?: number };
  readonly trabaja?: number;
  readonly quehacer?: Quehacer;
  readonly acarreo?: "ida" | "vuelta";
}
/**
 * The uniform of the work someone is at now: in a fight or with any other order, their role's; at the works, the builder's; on
 * their way to a post or in it, its building's (`tipoDe`); with the animals, the keepers'. None in their free time: whoever
 * has clothes of their own wears them (not the player's hero, who has no free time: always at hand, always in uniform).
 */
export function uniformeDeFaena(u: EnFaena, tipoDe: (edificio: number) => string | undefined): UniformeId | undefined {
  const rol = ROPA_OFICIO[u.profesion] ?? "entrenamiento";
  const puesto = u.trabaja ?? (u.orden.tipo === "trabajar" ? u.orden.edificio : undefined);
  if (puesto !== undefined) return ROPA_EDIFICIO[tipoDe(puesto) ?? ""] ?? rol;
  if (u.rival !== undefined) return rol;
  if (u.acarreo || u.orden.tipo === "obrar") return ROPA_OBRA;
  if (u.orden.tipo === "alimentar") return ROPA_ANIMALES;
  if (u.orden.tipo !== "quieto" || !u.quehacer) return rol;
  if (u.quehacer.manada !== undefined || CUIDA_ANIMALES.includes(u.quehacer.paso)) return ROPA_ANIMALES;
  return u.quehacer.bloque === "tareas" || u.quehacer.bloque === "estudio" ? rol : undefined;
}
/** Every uniform `uniformeDeFaena` may answer: each has its light models (tools/guerra/gente.mjs). */
export const ROPAS_GUERRA: readonly UniformeId[] = [...new Set<UniformeId>([...(Object.keys(TAREAS) as Rol[]).map((r) => ROPA_OFICIO[r]!), ROPA_OBRA, ROPA_ANIMALES, ...Object.values(ROPA_EDIFICIO)])];
