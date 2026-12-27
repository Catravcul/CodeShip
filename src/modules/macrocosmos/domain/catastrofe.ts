import { BASE_CATASTROFE, CAMBIO, FORMA, type Extravio, type Forma } from "../data/catastrofe";
import { COMBATE } from "../data/ejercito";

/** The change of shape of the guardian that is a natural catastrophe (docs/design/catastrofe-guardian.md). Pure. */
export interface Cambiante {
  /** Its shape (while it changes, already the new one). Only this guardian has one. */
  forma?: Forma;
  /** Seconds left of the change under way. */
  cambia?: number;
  /** Seconds until it may change again. */
  recarga?: number;
}

/** It is born a giant. */
export const NACE: Forma = "gigante";
export const otra = (f: Forma): Forma => (f === "gigante" ? "catastrofe" : "gigante");
export const cambiando = (u: Cambiante): boolean => (u.cambia ?? 0) > 0;
export const puedeCambiar = (u: Cambiante): boolean => !!u.forma && !(u.recarga ?? 0);

/** Casts the change; false when it cannot yet. */
export function cambiaForma(u: Cambiante): boolean {
  if (!u.forma || !puedeCambiar(u)) return false;
  u.forma = otra(u.forma);
  u.cambia = CAMBIO.duraS;
  u.recarga = CAMBIO.recargaS;
  return true;
}

/** Its clocks. */
export function pasaTiempo(u: Cambiante, dt: number): void {
  if (u.cambia) u.cambia = Math.max(0, u.cambia - dt);
  if (u.recarga) u.recarga = Math.max(0, u.recarga - dt);
}

/** Whether this shape goes over the mountains. */
export const vuelaForma = (u: Cambiante): boolean => !!u.forma && FORMA[u.forma].vuela;

/** What a blow of each shape takes in all, in blows of its level: the fist with that many under it, the storm with that many within its reach. */
export const quita = (f: Forma, n: number): number => (n <= 0 ? 0 : FORMA[f].centro === "propio" ? FORMA[f].fuerza * n : FORMA[f].fuerza * (1 + COMBATE.salpica * (n - 1)));
/** The shape that takes more; when neither would take anything, the storm, which is faster. */
export const formaMejor = (bajoElPuno: number, enLaTormenta: number): Forma => (quita("gigante", bajoElPuno) > quita("catastrofe", enLaTormenta) ? "gigante" : "catastrofe");

interface Sitio {
  readonly x: number;
  readonly z: number;
}
/** That place, or the nearest one to it in its base (`c`, its middle), which it does not leave. */
export function enSuBase(c: Sitio, x: number, z: number): Sitio {
  const d = Math.hypot(x - c.x, z - c.z);
  const k = d > BASE_CATASTROFE.radioM ? BASE_CATASTROFE.radioM / d : 1;
  return { x: c.x + (x - c.x) * k, z: c.z + (z - c.z) * k };
}
/** Whether, from its base, its blow gets there (`r`: how wide what stands there is). */
export const llegaDesdeBase = (f: Forma, c: Sitio, x: number, z: number, r = 0): boolean => Math.hypot(x - c.x, z - c.z) - r <= BASE_CATASTROFE.radioM + FORMA[f].alcanceM * 0.9;

/** How far off its way (rad) someone lost in the fog walks now: round and round, and now and then right. `id`: not all at once. */
export function rumboPerdido(e: Extravio, t: number, id: number): number {
  const s = (t + id * 2.39996) % e.vueltaS;
  return s < e.claroS ? 0 : ((s - e.claroS) / (e.vueltaS - e.claroS)) * Math.PI * 2;
}
