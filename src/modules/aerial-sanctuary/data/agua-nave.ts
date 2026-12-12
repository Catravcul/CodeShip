import type { Ball } from "../domain/walk";
import { CUERPOS, sistemaSolarEn } from "./centro-galactico";

/**
 * THE SOLAR SYSTEM'S BUBBLES OF AIR (D60, T60, Berón 2026-12-11: «las esferas de sistema solar y pisos serían burbujas…
 * donde se puede entrar para respirar»): each sphere of the solar system (data/centro-galactico.ts: the Sun's and each
 * planet's, their radius `radio`) is a bubble of air in the ship's water, going round as its sphere does. D95 (T76): the
 * Sun's terraces are floors of glass side to side (data/pisos-esfera.ts `suelosDelSol`), walked on, and the floors in it
 * breathe its air (no bubble of their own); a planet's (it orbits and turns) are only seen: inside one flies, or floats
 * at its bottom (the water's skin) with the head in the air. The special floor's bubble stands still (data/montana.ts
 * buildHollow puts it in the water's `aire`); these the scene moves each frame.
 */
export function burbujasSistemaSolar(t: number): Ball[] {
  return sistemaSolarEn(t).map((b, i) => ({ ...b.centro, r: CUERPOS[i]!.radio }));
}

/** The ship's bubbles of air with the solar system's at time t, after the first `fijas` (the floors'): the same array, rewritten. */
export function moverAire(aire: Ball[], fijas: number, t: number): void {
  const bs = burbujasSistemaSolar(t);
  aire.length = fijas;
  aire.push(...bs);
}
