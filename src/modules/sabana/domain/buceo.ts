/**
 * BUCEAR (el lago del Comandante del Agua: «para verlo sería necesario entrar en el lago», Berón 2026-12-27): bajo el
 * agua ella se queda a la profundidad a la que está; sube y baja con A y X, o nadando hacia donde mira, sin salirse del
 * agua ni entrar en el fondo. Al llegar arriba vuelve a nadar en la superficie. Puro.
 */
/** How fast A and X take her up and down (m/s; ours: a fin swimmer does about 1, too slow for 47 m on a phone). */
export const BUCEO_MS = 4;
/** Where her feet are when she swims at the top: this far under it, m. */
export const FLOTA_M = 1.3;
/** How near the bed her feet get, m. */
const SOBRE_FONDO = 0.25;

/** `y`: her feet; `sube`: how much she would go up now (down if negative). `techo`: something over her, if any. */
export function bucear(p: { readonly y: number; readonly fondo: number; readonly agua: number; readonly techo?: number | undefined }, sube: number): { readonly y: number; readonly bucea: boolean } {
  const flota = p.agua - FLOTA_M;
  const tope = Math.min(flota, (p.techo ?? Infinity) - 1.9);
  const y = Math.min(tope, Math.max(p.fondo + SOBRE_FONDO, p.y + sube));
  return { y, bucea: y < flota - 0.01 };
}
