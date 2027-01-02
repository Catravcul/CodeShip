/**
 * EL SOL DE VERDAD A UNA LATITUD (Berón 2026-12-17: «¿se ha probado como se ve de noche cada sanctuary?… implementarlos»;
 * el polo: a 79,8° N el Sol no sale y se pone como en el ecuador). Su altura y su rumbo a una hora solar, con la latitud y
 * la declinación del día: sen h = sen φ sen δ + cos φ cos δ cos H, H = 15° × (hora − 12) (Meeus 1998, Astronomical
 * Algorithms, cap. 13). En verano a 79,8° N no baja del horizonte (el sol de medianoche); a finales de septiembre pasa
 * de 7° a mediodía a −13° a medianoche (noche oscura: la aurora). Puro.
 */
const RAD = Math.PI / 180;

export interface SolReal {
  /** Its elevation over the horizon, degrees. */
  readonly altura: number;
  /** Unit vector towards it: x east, y up, z south (north is −z). */
  readonly dir: { readonly x: number; readonly y: number; readonly z: number };
}

export function solReal(hora: number, latitud: number, declinacion: number): SolReal {
  const H = (hora - 12) * 15 * RAD;
  const f = latitud * RAD;
  const d = declinacion * RAD;
  const senh = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H);
  const h = Math.asin(Math.max(-1, Math.min(1, senh)));
  // Its direction in the local frame (east, north, up), then x east, z south.
  const este = -Math.cos(d) * Math.sin(H);
  const norte = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H);
  const arriba = senh;
  const n = Math.hypot(este, norte, arriba) || 1;
  return { altura: h / RAD, dir: { x: este / n, y: arriba / n, z: -norte / n } };
}

/** 0 at night (sun under −12°: nautical night), 1 in day (over 6°); between, the twilight. */
export function luzDia(altura: number): number {
  const t = Math.min(1, Math.max(0, (altura + 12) / 18));
  return t * t * (3 - 2 * t);
}
