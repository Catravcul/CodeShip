import type { Bola } from "@modules/fauna/domain/guardia";
import { RONDA_DRAGON_OASIS as R, TALLA_DRAGON_OASIS as T } from "../data/dragon";

/**
 * POR DÓNDE VUELA EL DRAGÓN DEL OASIS (sus números: ../data/dragon.ts), puro: su camino es una curva cerrada, y su cuerpo
 * de anguila va entero sobre ella, cada punto por donde pasó la cabeza.
 */
interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** The way at the angle `a` round the cavern (rad). */
export function caminoDragon(a: number): P3 {
  const r = R.radio + R.meandros.m * Math.sin(R.meandros.n * a);
  return { x: r * Math.cos(a), y: R.altura + R.olas.m * Math.sin(R.olas.n * a), z: r * Math.sin(a) };
}

const VUELTA_S = R.rondaS + R.descansoS;
export type FaseDragonOasis = "ronda" | "descanso";
export const faseDragon = (t: number): FaseDragonOasis => (((t % VUELTA_S) + VUELTA_S) % VUELTA_S < R.rondaS ? "ronda" : "descanso");

/** How awake it is at time `t` (1 on its round, 0 asleep, easing from one to the other). */
export function despierto(t: number): number {
  const u = ((t % VUELTA_S) + VUELTA_S) % VUELTA_S;
  if (u < R.rondaS) return 1;
  const k = Math.min(1, Math.max(0, Math.min(u - R.rondaS, VUELTA_S - u) / R.transicionS));
  return 1 - k * k * (3 - 2 * k);
}

/** What it has flown by time `t`, m: the area under its pace, which eases between the round's and the rest's. */
function recorrido(t: number): number {
  const [v, w, q] = [R.velocidadMs, R.velocidadDescansoMs, R.transicionS];
  const vuelta = v * R.rondaS + w * R.descansoS + (v - w) * q;
  const n = Math.floor(t / VUELTA_S);
  const u = t - n * VUELTA_S;
  // The integral of 1 − (3k² − 2k³) from 0 to k·q.
  const frena = (k: number): number => q * (k - k ** 3 + k ** 4 / 2);
  let s = v * Math.min(u, R.rondaS);
  if (u > R.rondaS) {
    const d = u - R.rondaS;
    s += w * d + (v - w) * frena(Math.min(1, d / q));
    const e = R.descansoS - d;
    if (e < q) s += (v - w) * (frena(1) - frena(e / q));
  }
  return n * vuelta + s;
}

/** The angle of its middle (where its tail begins) at time `t`. */
export const anguloDragon = (t: number): number => R.azInicio + recorrido(t) / R.radio;

/** The point of the way `s` m ahead of its middle (behind it, negative), and which way it goes there (unit). */
export function enSuCamino(t: number, s: number): { readonly en: P3; readonly rumbo: P3 } {
  const a = anguloDragon(t) + s / R.radio;
  const en = caminoDragon(a);
  const [p, q] = [caminoDragon(a - 0.004), caminoDragon(a + 0.004)];
  const l = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
  return { en, rumbo: { x: (q.x - p.x) / l, y: (q.y - p.y) / l, z: (q.z - p.z) / l } };
}

/** Its body at time `t`: balls that cover it, from its head to the tip of its tail. */
export function cuerpoDragonOasis(t: number): Bola[] {
  const out: Bola[] = [{ ...enSuCamino(t, T.delante - T.cabeza * 0.6).en, r: T.cabeza }];
  for (let s = T.delante - T.cabeza * 1.2; s > -T.detras; s -= T.cuerpo) out.push({ ...enSuCamino(t, s).en, r: T.cuerpo * Math.min(1, Math.max(0.3, (s + T.detras) / (0.5 * T.detras))) });
  return out;
}
