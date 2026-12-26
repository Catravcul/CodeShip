import { HEROE_WENDIGO, WENDIGO } from "../data/wendigo";
import { RECORRIDO_ANACONDA, WATER_Y } from "../data/site";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";

/**
 * R9 (Berón 2026-12-17 11:25: «en el glacial el nuevo guardián sería quien recoge al emblema»): THE WENDIGO ON ITS GUARD.
 * Pure: where it walks (the ring the anaconda swam, `RECORRIDO_ANACONDA`, already clear of the tree-buildings, the
 * icebergs and the caps, and inside the piteraq's calm), its body on the sea as balls (its feet's track, what the pigs
 * follow), and how it goes to receive a newborn pig: it walks on round its ring to where it comes nearest the globe and
 * waits there, kneeling, its hand held out under the sphere (its arms are ~1 km long), until the pig is in the sea.
 * Nuestro (ficción): its ring, its pace and its way of receiving.
 */

/** Its height (m): the anaconda's length (4,6 m) at the emblems' scale, as data/wendigo.ts says. */
export const ALTO_WENDIGO = WENDIGO.altoM.value * ESCALA_EMBLEMA;
/** Its ring round the sanctuary (the anaconda's way since T47), m. */
export const RING_WENDIGO = { x: RECORRIDO_ANACONDA.x, z: RECORRIDO_ANACONDA.z, r: WENDIGO.rondaR.value } as const;
/** Its pace, m/s (data/wendigo.ts `pasoMs`), and one lap of its ring, s. */
export const PASO_WENDIGO = WENDIGO.pasoMs.value;
export const CICLO_WENDIGO = (2 * Math.PI * RING_WENDIGO.r) / PASO_WENDIGO;
/** Its stride (m) and one stride's time (s): a hunched giant's, 0,45 of its height. */
export const ZANCADA_WENDIGO = 0.45 * ALTO_WENDIGO;
export const ZANCADA_S = ZANCADA_WENDIGO / PASO_WENDIGO;
/** Its feet on the sea: a foot's half width (its three clawed toes, ~0,1 m × 776; the anaconda's half thickness), m. */
export const PIE_WENDIGO = 80;

/** Its angle on its ring at its guard's clock t (s), rad (anticlockwise from +x, as the anaconda swam). */
export const anguloWendigo = (t: number): number => (PASO_WENDIGO * t) / RING_WENDIGO.r;

/** Where it stands (its middle, on the sea) at its guard's clock t, and where it faces (rad, from +z towards +x). */
export function dondeWendigo(t: number): { readonly x: number; readonly z: number; readonly rumbo: number } {
  const a = anguloWendigo(t);
  return { x: RING_WENDIGO.x + Math.cos(a) * RING_WENDIGO.r, z: RING_WENDIGO.z + Math.sin(a) * RING_WENDIGO.r, rumbo: Math.atan2(-Math.sin(a), Math.cos(a)) };
}

export interface BolaW {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

/**
 * Its body on the sea at its guard's clock t: its feet's track, from its leading foot (half a stride ahead) back to its
 * trailing heel (half a stride behind), a ball every ~`PIE_WENDIGO` m; the first ball, ahead. What the guard register
 * checks and the pigs follow (in its wake, behind its heels).
 */
export function huellaWendigo(t: number): BolaW[] {
  const a = anguloWendigo(t);
  const n = Math.ceil(ZANCADA_WENDIGO / PIE_WENDIGO);
  const out: BolaW[] = [];
  for (let i = 0; i <= n; i++) {
    const s = ZANCADA_WENDIGO / 2 - (ZANCADA_WENDIGO * i) / n;
    const b = a + s / RING_WENDIGO.r;
    out.push({ x: RING_WENDIGO.x + Math.cos(b) * RING_WENDIGO.r, y: WATER_Y, z: RING_WENDIGO.z + Math.sin(b) * RING_WENDIGO.r, r: PIE_WENDIGO });
  }
  return out;
}

export type ModoWendigo = "ronda" | "va" | "espera";
export interface EstadoWendigo {
  /** Its guard's clock (s): where on its ring it is (`dondeWendigo`). */
  readonly t: number;
  readonly modo: ModoWendigo;
}

/**
 * One step of its guard (dt s): on its round it walks on; when a pig is about to be born (`parto`, domain/anaconda.ts
 * `vaARecibir`) it goes on walking to `tRecibe` (its guard's moment nearest the globe: guardia.ts `recibe`) and waits
 * there, still, until the newborn is in the sea; then it walks on.
 */
export function pasoWendigo(e: EstadoWendigo, dt: number, parto: boolean, tRecibe: number): EstadoWendigo {
  if (!parto) return { t: e.modo === "espera" ? e.t : e.t + dt, modo: "ronda" };
  if (e.modo === "espera") return e;
  // How far it still has to walk to its receiving place (forward only, within one lap).
  const falta = (((tRecibe - e.t) % CICLO_WENDIGO) + CICLO_WENDIGO) % CICLO_WENDIGO;
  if (falta <= dt) return { t: e.t + falta, modo: "espera" };
  return { t: e.t + dt, modo: "va" };
}

/** The hero (data/wendigo.ts HEROE_WENDIGO, Berón 21:03 and his freed sheet): 3,5 m with its antlers, the sculpted 4,6 m body scaled by this. */
export const ALTO_HEROE_WENDIGO = HEROE_WENDIGO.altoM.value;
export const ESCALA_HEROE_WENDIGO = ALTO_HEROE_WENDIGO / WENDIGO.altoM.value;
/** One stride's time (s) of the hero: 0,45 of its height at its pace. */
export const ZANCADA_HEROE_S = (0.45 * ALTO_HEROE_WENDIGO) / HEROE_WENDIGO.pasoMs.value;

/** Where the hero stands on its round on the ice at its clock t (s), anticlockwise, and where it faces. */
export function dondeHeroeWendigo(t: number): { readonly x: number; readonly z: number; readonly rumbo: number } {
  const R = HEROE_WENDIGO.ronda.value;
  const a = (HEROE_WENDIGO.pasoMs.value * t) / R.r;
  return { x: R.x + Math.cos(a) * R.r, z: R.z + Math.sin(a) * R.r, rumbo: Math.atan2(-Math.sin(a), Math.cos(a)) };
}
