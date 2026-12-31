import type { Rol } from "../data/ejercito";
import { CUIDA_ANIMALES, DIA, JORNADA_GUERRA, PASOS, TAREAS, type Bloque, type Carga, type Paso } from "../data/jornada-guerra";
import type { Punto } from "./terreno";

/**
 * The rules of the working day in a war (data/jornada-guerra.ts): which part of it each one is at and what they do in it.
 * Pure: the match (partida.ts) says where each place is and walks them there. It is what the idle do: it gives and takes
 * nothing, and any order comes first.
 */
export interface Quehacer {
  readonly bloque: Bloque;
  /** When it began its last tasks (s of the match). */
  readonly tareasDesde: number;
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

/** What part of the day comes after that one, its tasks having begun then; the first of all, one each, so they do not all eat at once. */
export function bloqueTras(antes: Pick<Quehacer, "bloque" | "tareasDesde"> | undefined, tiempo: number, id: number): Bloque {
  if (!antes) return DIA[id % DIA.length]!;
  if (antes.bloque === "tareas" && tiempo - antes.tareasDesde < JORNADA_GUERRA.tareasS) return "tareas";
  return DIA[(DIA.indexOf(antes.bloque) + 1) % DIA.length]!;
}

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
