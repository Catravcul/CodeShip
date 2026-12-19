import type { Reality } from "@core/reality";

/**
 * HOW A PREDATOR HUNTS THE OTHER ANIMALS (2026-12-16; Berón: «los animales son realistas, pueden atacar a humanos y
 * cazarse entre ellos»). Real hunts by species, with source: it searches while hungry, picks the nearest of its prey
 * within sight, stalks it slowly (the lion and the cheetah, low in the grass) or waits for it (the crocodile at the
 * ford), rushes it from its rush distance, chases it a limited time and either brings it down (its real success rate)
 * or gives up and rests; after a kill it feeds at the carcass and its hunger is gone for a while.
 *
 * Pure: the scene gives where it is, its prey near and a random draw; this says where it goes, how fast, and the kill.
 */
export interface Caza {
  /** Its prey species (scene ids). */
  readonly presas: readonly string[];
  /** It sees prey this far, m (real; the scene scales it by its drawing). */
  readonly veM: number;
  /** It stalks (`acecha`) or waits in ambush until the prey comes (`embosca`). */
  readonly modo: "acecha" | "embosca";
  /** Its stalking speed, m/s. */
  readonly acechoMs: number;
  /** From this distance it rushes, m. */
  readonly arrancaM: number;
  /** Its chase speed, m/s, and how long it can keep it, s. */
  readonly carreraMs: number;
  readonly carreraS: number;
  /** The share of chases that end in a kill (real). */
  readonly exito: number;
  /** How long it feeds at a kill, s (game time), and rests after a failed chase. */
  readonly comeS: number;
  readonly descansaS: number;
  readonly fuente: string;
  readonly reality: Reality;
}

export type FaseCaza = "busca" | "acecha" | "persigue" | "come" | "descansa";

export interface EstadoCaza {
  readonly fase: FaseCaza;
  readonly t: number;
  /** The prey it is after (its id) or the carcass it eats at. */
  readonly presa?: number;
  readonly en?: { readonly x: number; readonly z: number };
}

export interface PresaCerca {
  readonly id: number;
  readonly especie: string;
  readonly x: number;
  readonly z: number;
}

export interface PasoCaza {
  readonly estado: EstadoCaza;
  /** Where it goes now and how fast (none: it stays as it is: wanders when searching, still when eating or resting). */
  readonly hacia?: { readonly x: number; readonly z: number };
  readonly speed: number;
  /** It brought this prey down now. */
  readonly mata?: number;
  /** It just gave up a chase. */
  readonly falla?: boolean;
}

/** It hunts only this hungry (fauna/domain/desires.ts: 0–1). */
export const HAMBRE_CAZA = 0.55;
/** It catches its prey within this many metres (× its drawing). */
const ALCANZA_M = 2;

export const inicioCaza = (): EstadoCaza => ({ fase: "busca", t: 0 });

/**
 * One step. `escala`: its drawing's (distances and speeds × it, as the scene's ×2 fauna); `azar`: 0–1, drawn once per
 * chase's end (the kill or the miss).
 */
export function pasoCaza(e: EstadoCaza, c: Caza, yo: { readonly x: number; readonly z: number }, presas: readonly PresaCerca[], hambre: number, dt: number, azar: number, escala = 1): PasoCaza {
  const tt = e.t + dt;
  if (e.fase === "come") return tt >= c.comeS ? { estado: { fase: "descansa", t: 0 }, speed: 0 } : { estado: { ...e, t: tt }, speed: 0 };
  if (e.fase === "descansa") return tt >= c.descansaS ? { estado: inicioCaza(), speed: 0 } : { estado: { ...e, t: tt }, speed: 0 };
  const suya = (q: PresaCerca) => c.presas.includes(q.especie);
  const d = (q: { x: number; z: number }) => Math.hypot(q.x - yo.x, q.z - yo.z);
  if (e.fase === "busca") {
    if (hambre < HAMBRE_CAZA) return { estado: { ...e, t: tt }, speed: 0 };
    let mejor: PresaCerca | undefined;
    for (const q of presas) if (suya(q) && d(q) <= c.veM * escala && (!mejor || d(q) < d(mejor))) mejor = q;
    if (!mejor) return { estado: { ...e, t: tt }, speed: 0 };
    return { estado: { fase: "acecha", t: 0, presa: mejor.id }, speed: 0 };
  }
  const q = presas.find((p) => p.id === e.presa);
  // Its prey went out of sight (or out of the scene): it searches again.
  if (!q || d(q) > c.veM * escala * 1.3) return { estado: inicioCaza(), speed: 0 };
  if (e.fase === "acecha") {
    if (d(q) <= c.arrancaM * escala) return { estado: { fase: "persigue", t: 0, presa: q.id }, hacia: q, speed: c.carreraMs * escala };
    // The ambusher waits where it is; the stalker creeps up.
    return { estado: { ...e, t: tt }, ...(c.modo === "acecha" ? { hacia: q } : {}), speed: c.modo === "acecha" ? c.acechoMs * escala : 0 };
  }
  // Chasing.
  if (d(q) <= ALCANZA_M * escala || tt >= c.carreraS) {
    if (azar < c.exito && d(q) <= c.carreraMs * escala * dt + ALCANZA_M * escala * 3) return { estado: { fase: "come", t: 0, presa: q.id, en: { x: q.x, z: q.z } }, speed: 0, mata: q.id };
    return { estado: { fase: "descansa", t: 0 }, speed: 0, falla: true };
  }
  return { estado: { ...e, t: tt }, hacia: q, speed: c.carreraMs * escala };
}
