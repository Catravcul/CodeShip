import type { Ball } from "../domain/walk";
import { CUERPOS, sistemaSolarEn } from "./centro-galactico";

/**
 * THE SOLAR SYSTEM'S BUBBLES OF AIR (D60, T60, Berón 2026-12-11: «las esferas de sistema solar y pisos serían burbujas…
 * donde se puede entrar para respirar»): each sphere of the solar system (data/centro-galactico.ts: the Sun's and each
 * planet's, their radius `radio`) is a bubble of air in the ship's water, where its sphere is. D95 (T76), D126 (T98): the
 * floors in the Sun and the giants breathe their air (no bubble of their own), each on its own glass; in a rocky planet
 * (no floor) one flies, or floats at its bottom (the water's skin) with the head in the air. The scene puts them each
 * frame (since D126 all still by default: data/centro-galactico.ts `MOVIMIENTO`; turning, all go round together).
 */
export function burbujasSistemaSolar(t: number, vueltaHoras?: number): Ball[] {
  return sistemaSolarEn(t, vueltaHoras).map((b, i) => ({ ...b.centro, r: CUERPOS[i]!.radio }));
}

/** The ship's bubbles of air with the solar system's at time t, after the first `fijas` (the floors'): the same array, rewritten. */
export function moverAire(aire: Ball[], fijas: number, t: number, vueltaHoras?: number): void {
  const bs = burbujasSistemaSolar(t, vueltaHoras);
  aire.length = fijas;
  aire.push(...bs);
}
