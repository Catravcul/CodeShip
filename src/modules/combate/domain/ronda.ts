/**
 * EL ASALTO POR POSTURAS, FASE 1 (Berón 2026-12-17: «en fase 1 se espera a que termine de adoptar la postura y se muestra
 * la siguiente silueta y el contrincante espera a que el jugador termine para realizar su movimiento… luego que lo
 * validemos… se puede pasar a fase2»). Pure: the exchanges of a round in order; each shows its silhouette, waits for her,
 * and with «Listo» her posture is judged: fitted, it lands (or stops the rival's); not fitted, the rival's strike lands
 * and the same exchange comes again. At the end, the judges' card (10-9 to whoever won more exchanges).
 *
 * Fase 2 (later, Berón): the same exchanges against the clock while the rival keeps attacking (`limiteS`).
 */
import type { Tecnica } from "../data/posturas";

export interface Intercambio {
  /** What the rival does (shown before the silhouette). */
  readonly rival: string;
  /** What she must do: its silhouette. */
  readonly tecnica: Tecnica;
  /** The rival's move the scene animates for it (its own posture name). */
  readonly gesto: "jab" | "gancho" | "patada-baja" | "clinch" | "avanza" | "abre";
  /** Fase 2 only: seconds to fit it before the strike lands. */
  readonly limiteS?: number;
}

export interface EstadoAsalto {
  readonly i: number;
  /** Exchanges she won and those the rival won (each landed strike). */
  readonly ella: number;
  readonly rival: number;
  readonly intentos: number;
}

export const INICIO_ASALTO: EstadoAsalto = { i: 0, ella: 0, rival: 0, intentos: 0 };

/** After «Listo»: fitted, on to the next; not, the rival scores and the exchange stays. */
export function juzgar(s: EstadoAsalto, encajada: boolean): EstadoAsalto {
  return encajada ? { ...s, i: s.i + 1, ella: s.ella + 1, intentos: s.intentos + 1 } : { ...s, rival: s.rival + 1, intentos: s.intentos + 1 };
}

export const terminado = (xs: readonly Intercambio[], s: EstadoAsalto): boolean => s.i >= xs.length;

/**
 * The judges' card for the round (Unified Rules of MMA, 10-point must system: the winner of the round 10, the loser 9 or
 * less): here by the exchanges won; she wins the round when she won more than the rival landed.
 */
export function tarjeta(s: EstadoAsalto): { readonly ella: number; readonly rival: number; readonly gana: "ella" | "rival" } {
  const gana = s.ella > s.rival ? "ella" : "rival";
  const dominio = Math.abs(s.ella - s.rival) >= 5;
  return gana === "ella" ? { ella: 10, rival: dominio ? 8 : 9, gana } : { ella: dominio ? 8 : 9, rival: 10, gana };
}
