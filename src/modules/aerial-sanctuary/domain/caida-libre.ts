/**
 * THE FALL FROM THE KINGDOM OF THE CLOUDS (D112, T88; Berón 2026-12-12: «quien salta del reino cae ~2 min hasta la capa de
 * nubes»): a body falling through the real atmosphere, from ~40 km to the top of the sea of clouds (~12 km). Pure physics,
 * REAL: gravity that weakens with height and the air's drag, ½·ρ·v²·Cd·A, with the air's density of the U.S. Standard
 * Atmosphere 1976 (NOAA, NASA, USAF 1976, tabla 4: capas hasta 71 km). The same physics carried Felix Baumgartner from
 * 38 969 m to 1 357,6 km/h (Mach 1,25) in 2012 (Red Bull Stratos, récord de la FAI) and Alan Eustace from 41 422 m in
 * 2014. Aproximada: no wind, no lift; her body's drag is a skydiver's belly to earth (`CUERPO`).
 */

/** The U.S. Standard Atmosphere 1976 below 71 km: each layer's geopotential base (m), temperature (K), lapse (K/m) and pressure (Pa). */
const CAPAS: readonly { readonly h: number; readonly t: number; readonly l: number; readonly p: number }[] = [
  { h: 0, t: 288.15, l: -0.0065, p: 101325 },
  { h: 11000, t: 216.65, l: 0, p: 22632.06 },
  { h: 20000, t: 216.65, l: 0.001, p: 5474.889 },
  { h: 32000, t: 228.65, l: 0.0028, p: 868.0187 },
  { h: 47000, t: 270.65, l: 0, p: 110.9063 },
  { h: 51000, t: 270.65, l: -0.0028, p: 66.93887 },
  { h: 71000, t: 214.65, l: -0.002, p: 3.956420 },
];
/** The Earth's radius (the standard's, m), sea-level gravity (m/s²), the gas constant of dry air (J/(kg·K)) and its γ. */
export const TIERRA = { r: 6356766, g0: 9.80665, rAire: 287.053, gamma: 1.4 } as const;
const G0M_R = (TIERRA.g0) / TIERRA.rAire;

/** The air at geometric height `h` m: temperature (K), pressure (Pa), density (kg/m³) and the speed of sound (m/s). */
export function aire(h: number): { t: number; p: number; rho: number; sonido: number } {
  const z = Math.max(0, h);
  const H = (TIERRA.r * z) / (TIERRA.r + z);
  let c = CAPAS[0]!;
  for (const q of CAPAS) if (H >= q.h) c = q;
  const dh = H - c.h;
  const t = c.t + c.l * dh;
  const p = c.l === 0 ? c.p * Math.exp((-G0M_R * dh) / c.t) : c.p * Math.pow(c.t / t, G0M_R / c.l);
  return { t, p, rho: p / (TIERRA.rAire * t), sonido: Math.sqrt(TIERRA.gamma * TIERRA.rAire * t) };
}

/** Gravity at height `h` m (inverse square from the Earth's middle), m/s². */
export const gravedad = (h: number): number => TIERRA.g0 * (TIERRA.r / (TIERRA.r + Math.max(0, h))) ** 2;

/**
 * Her body falling (nuestro, from real numbers): 60 kg, and the drag area of a skydiver belly to earth: 80 kg fall at
 * ~55 m/s at sea level (USPA, Skydiver's Information Manual: «terminal velocity… about 120 mph»), Cd·A = 2·m·g/(ρ·v²)
 * ≈ 0,42 m², ×(60/80)^(2/3) for her smaller body ≈ 0,35 m².
 */
export const CUERPO = { masaKg: 60, cdA: 0.35 } as const;
export interface Cuerpo {
  readonly masaKg: number;
  readonly cdA: number;
}

/** A fall now: her height (m over the sea) and her speed down (m/s), and the time since it began (s). */
export interface Caida {
  readonly h: number;
  readonly v: number;
  readonly t: number;
}

/** Her acceleration down at height `h` and speed `v` (gravity less drag), m/s². */
export const aceleracion = (h: number, v: number, c: Cuerpo = CUERPO): number => gravedad(h) - (0.5 * aire(h).rho * v * Math.abs(v) * c.cdA) / c.masaKg;

/** The fall after `dt` s (sub-steps of 0,05 s at most: drag changes fast low down). */
export function caer(s: Caida, dt: number, c: Cuerpo = CUERPO): Caida {
  const n = Math.max(1, Math.ceil(dt / 0.05));
  const d = dt / n;
  let { h, v } = s;
  for (let i = 0; i < n; i++) {
    v += aceleracion(h, v, c) * d;
    h -= v * d;
  }
  return { h, v, t: s.t + dt };
}

/** The speed she would fall at for good at height `h` (drag = weight), m/s. */
export const velocidadTerminal = (h: number, c: Cuerpo = CUERPO): number => Math.sqrt((2 * c.masaKg * gravedad(h)) / (aire(h).rho * c.cdA));

/** A whole fall from `desde` to `hasta` m (from still): how long it takes (s), its top speed (m/s) and its top Mach. */
export function caidaEntera(desde: number, hasta: number, c: Cuerpo = CUERPO): { segundos: number; vMax: number; machMax: number; vFinal: number } {
  let s: Caida = { h: desde, v: 0, t: 0 };
  let vMax = 0;
  let machMax = 0;
  while (s.h > hasta && s.t < 3600) {
    s = caer(s, 0.05, c);
    vMax = Math.max(vMax, s.v);
    machMax = Math.max(machMax, s.v / aire(s.h).sonido);
  }
  return { segundos: s.t, vMax, machMax, vFinal: s.v };
}
