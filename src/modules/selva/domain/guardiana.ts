import { SOLIMOES } from "../data/mamiraua";

/**
 * The guardian anaconda's round over the selva (Berón 2026-12-17: she flies with the magnate grimorio, and «se puede
 * agrandar el río para que entre»): an oval whose east half lies in the Solimões, where she swims with her back out of the
 * water, and whose west half crosses over the várzea, where she flies above the canopy. Pure: s = m along her round.
 */
export const RONDA_GUARDIANA = { cx: 550, ax: 750, bz: 1800, vuelaY: 420, nadaY: -40, velocidadMs: 20 } as const;

const perimetro = (() => {
  const { ax, bz } = RONDA_GUARDIANA;
  // Ramanujan's approximation.
  const h = ((ax - bz) / (ax + bz)) ** 2;
  return Math.PI * (ax + bz) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
})();
export const PERIMETRO_GUARDIANA = perimetro;

const suave = (k: number): number => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** Over the river's west bank she is in the water; inland she has risen into the air. */
export function alturaGuardiana(x: number): number {
  const orilla = SOLIMOES.centroX - SOLIMOES.anchoM / 2;
  const agua = suave((x - (orilla - 250)) / 400);
  return RONDA_GUARDIANA.vuelaY + (RONDA_GUARDIANA.nadaY - RONDA_GUARDIANA.vuelaY) * agua;
}

export function rutaGuardiana(s: number): { x: number; y: number; z: number } {
  const { cx, ax, bz } = RONDA_GUARDIANA;
  const a = (s / perimetro) * Math.PI * 2;
  const x = cx + Math.cos(a) * ax;
  const z = Math.sin(a) * bz;
  return { x, y: alturaGuardiana(x), z };
}
