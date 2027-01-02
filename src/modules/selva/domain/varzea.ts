import { ARBOLES, FUERA_SELVA, SELVA, type Arbol } from "../data/mamiraua";

/**
 * The várzea's ground, pure: the channel's line, how high the land is over the water now (natural levees by the channel,
 * lower toward the lake's back-swamp, as the sediment settles: Wittmann et al. 2004), where the water is and where each
 * tree stands (deterministic: the same forest every time).
 */

/** The channel's centre line: x as a function of z (a meander, ours). */
export const canalX = (z: number): number => 55 * Math.sin(z / 60) + 18 * Math.sin(z / 23 + 1);

/** Distance from the channel's edge (negative: in the channel), m. */
export const alCanal = (x: number, z: number): number => Math.abs(x - canalX(z)) - SELVA.canalAnchoM / 2;
export const alLago = (x: number, z: number): number => Math.hypot(x - SELVA.lago.x, z - SELVA.lago.z) - SELVA.lago.r;

/** Small hash noise in −1..1. */
function ruido(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
function suave(x: number, z: number): number {
  return 0.5 * Math.sin(x / 17 + Math.cos(z / 23)) + 0.3 * Math.sin(z / 11 - x / 29) + 0.2 * Math.cos((x + z) / 7);
}

/**
 * The land's height over the water now, m: the channel's bed and the lake's are under it (−4 and −3,5 m), the banks rise
 * to the levee (~2,5 m, 20–60 m from the channel: «restinga alta») and fall toward the back-swamp («chavascal», ~0,3 m,
 * puddled), the lake's shore a gentle beach. Ours, from the shape the sources describe.
 */
export function alturaSuelo(x: number, z: number): number {
  const c = alCanal(x, z);
  const l = alLago(x, z);
  if (c < 0) return -4 + 3 * Math.max(0, 1 + c / 8);
  if (l < 0) return -3.5 + 3.2 * Math.max(0, 1 + l / 10);
  // Levee by the channel, low toward the lake.
  const dique = 2.6 * Math.exp(-(((c - 30) / 45) ** 2)) + 0.6 * Math.min(1, c / 6);
  const orillaLago = Math.min(1, l / 25);
  const base = 0.35 + dique * orillaLago + 0.25 * suave(x, z);
  return Math.max(-0.4, base * Math.min(1, l / 6));
}

/** The water's top over a point, if any water is there now (y = 0: the level now). */
export const aguaEn = (x: number, z: number): number | undefined => (alturaSuelo(x, z) < 0 ? 0 : undefined);

export interface ArbolEn {
  readonly tipo: Arbol;
  readonly x: number;
  readonly z: number;
  /** Its height (m) and crown width (m) in the scene: twice the real ones (reglas.md §6.3). */
  readonly alto: number;
  readonly copa: number;
}

/**
 * The forest: a grid every 10 m, jittered (7 m until its trees were doubled: the crowns still close over her); nothing in the water; on the new banks near the channel the pioneers
 * (Cecropia), açaí in the wettest ground, the canopy trees on the levees, a few emergent ceibas, murumuru below.
 */
export function bosque(medio = SELVA.medio, paso = 10): ArbolEn[] {
  const out: ArbolEn[] = [];
  for (let gx = -medio + paso; gx < medio; gx += paso)
    for (let gz = -medio + paso; gz < medio; gz += paso) {
      const x = gx + ruido(gx, gz) * paso * 0.45;
      const z = gz + ruido(gz, gx) * paso * 0.45;
      const h = alturaSuelo(x, z);
      if (h < 0.15) continue;
      const c = alCanal(x, z);
      const r = (ruido(x * 3, z * 3) + 1) / 2;
      // The path she walks in by (a strip of the levee kept open: ours).
      if (Math.abs(z - -150) < 3 && x < canalX(z) - 20) continue;
      let tipo: Arbol;
      if (c < 14) tipo = r < 0.75 ? "cecropia" : "acai";
      else if (h < 0.6) tipo = r < 0.55 ? "acai" : "murumuru";
      else if (r < 0.025) tipo = "ceiba";
      else if (r < 0.2) tipo = "murumuru";
      else if (r < 0.32) tipo = "acai";
      else tipo = "dosel";
      const a = ARBOLES[tipo];
      const k = 0.8 + 0.4 * ((ruido(z, x * 5) + 1) / 2);
      out.push({ tipo, x, z, alto: a.altoM * k * FUERA_SELVA, copa: a.copaM * k * FUERA_SELVA });
    }
  return out;
}
