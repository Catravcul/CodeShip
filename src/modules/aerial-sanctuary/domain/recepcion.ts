import { aire, gravedad, TIERRA, velocidadTerminal, type Cuerpo } from "./caida-libre";

/**
 * WHAT REACHES THE KINGDOM FROM SPACE, AND HOW (D140, T107; Berón 2026-12-14: «¿nos falta una fábrica en el reino de las
 * nubes realista, otra lanzadera o una estación para recibir los componentes que sanctuary6 envíe del espacio?»).
 * Pure physics, REAL: at 40 km the air (U.S. Standard Atmosphere 1976, `aire`) is ~0,004 kg/m³, a quarter of Mars's at
 * its surface (~0,016 kg/m³, NASA Mars Fact Sheet). A parachute that lands a capsule at sea at 24 km/h (Crew Dragon)
 * would come down through the kingdom at over 100 m/s; a Starship falling belly first reaches it at over 1 km/s. So
 * nothing lands in the kingdom on parachutes: only a propulsive landing caught by a tower (SpaceX's «chopsticks») gets
 * there, and what comes back on parachutes (Dragon, Varda) falls through it to the island's sea. docs/design/recepcion-s6.md.
 */

/** A descent rate at sea level carried up to height `h` m: drag balances weight, so v grows as √(ρ₀/ρ). */
export function paracaidasEnElReino(vMarMs: number, h: number): number {
  return vMarMs * Math.sqrt((aire(0).rho / aire(h).rho) * (gravedad(h) / TIERRA.g0));
}

/** Propellant to change speed by `dv` m/s with engines of `isp` s, for a vehicle of `masaKg` when the burn ends (Tsiolkovsky). */
export function propulsanteDeFrenado(masaKg: number, dv: number, isp: number): number {
  return masaKg * (Math.exp(dv / (TIERRA.g0 * isp)) - 1);
}

/** Gravity losses of a landing burn, as a share of the speed killed (nuestro: a short, hard burn, ~10 %). */
export const PERDIDA_GRAVEDAD = 0.1;

/**
 * The landing burn of a vehicle that falls belly first (`c`: its landed mass and drag area) to a tower at height `h`:
 * the terminal speed it arrives with, the Δv to stop (plus gravity losses) and the propellant; and the same at sea level.
 */
export function frenadoEnElReino(c: Cuerpo, isp: number, h: number): { vTerminal: number; deltaV: number; propulsanteKg: number; vTerminalMar: number; propulsanteMarKg: number } {
  const vTerminal = velocidadTerminal(h, c);
  const vTerminalMar = velocidadTerminal(0, c);
  const deltaV = vTerminal * (1 + PERDIDA_GRAVEDAD);
  const dvMar = vTerminalMar * (1 + PERDIDA_GRAVEDAD);
  return { vTerminal, deltaV, propulsanteKg: propulsanteDeFrenado(c.masaKg, deltaV, isp), vTerminalMar, propulsanteMarKg: propulsanteDeFrenado(c.masaKg, dvMar, isp) };
}

export type PlataformaReino = "39A" | "torre";
/** The cargo carriers of the 6's orders (station/domain/component-supply.ts `planShipment`): inside, outside, or on its own. */
export type Portador = "cygnus" | "dragon" | "libre";

/**
 * Where an order of the 6 leaves the kingdom and how what goes with it comes back (nuestro, from the real vehicles):
 * Falcon 9 and Falcon Heavy from the 39A (real: both fly from LC-39A); Starship from its tower, which also catches it.
 * Cygnus burns up on re-entry (real: it carries the station's rubbish down); Dragon splashes down under its parachutes,
 * here in the island's sea (it falls through the kingdom); Starship comes back to the tower that launched it.
 */
export function viaDelPedido(lanzador: string, portador: Portador): { plataforma: PlataformaReino; vuelta: string } {
  const plataforma: PlataformaReino = lanzador === "starship" ? "torre" : "39A";
  if (plataforma === "torre") return { plataforma, vuelta: "vuelve entera a la torre del reino, que la caza con sus brazos" };
  if (portador === "cygnus") return { plataforma, vuelta: "no vuelve: se quema al entrar con la basura (como la Cygnus real)" };
  return { plataforma, vuelta: "la cápsula cruza el reino con sus paracaídas y amerriza en el mar de la isla; la recoge un barco" };
}

/**
 * T121 (D158): THE CATCH, AS IT IS SEEN (the reto «Captura» done: Flight 15's ship caught by the tower, IBTimes). The
 * time is compressed (nuestro): ~20 s from belly first over the tower to the engines off between the arms. Phases: it
 * falls belly first (the shield to the wind); it flips to vertical lighting its Raptors; it comes down slower and slower
 * to the catch point; the arms close under its catch points; the engines go off. Returned at `t` s: its height over the
 * catch point (m), how much it lies (1 belly first, 0 upright), whether the engines burn, how closed the arms are (0–1),
 * and whether it is over.
 */
export interface CapturaAhora {
  readonly alto: number;
  readonly tumbada: number;
  readonly motores: boolean;
  readonly brazos: number;
  readonly fin: boolean;
}
export const CAPTURA_ANIM = { caeDesde: 900, giraEn: 300, bajaDesde: 120, caidaS: 4, giroS: 3, bajadaS: 10, cierreS: 3, apagaS: 2 } as const;
const suave = (u: number) => u * u * (3 - 2 * u);

export function capturaEn(t: number): CapturaAhora {
  const A = CAPTURA_ANIM;
  const t1 = A.caidaS;
  const t2 = t1 + A.giroS;
  const t3 = t2 + A.bajadaS;
  const t4 = t3 + A.cierreS;
  if (t < t1) return { alto: A.caeDesde - ((A.caeDesde - A.giraEn) * Math.max(0, t)) / t1, tumbada: 1, motores: false, brazos: 0, fin: false };
  if (t < t2) {
    const u = (t - t1) / A.giroS;
    return { alto: A.giraEn - (A.giraEn - A.bajaDesde) * (1 - (1 - u) ** 2), tumbada: 1 - suave(u), motores: true, brazos: 0, fin: false };
  }
  if (t < t3) {
    const u = (t - t2) / A.bajadaS;
    return { alto: A.bajaDesde * (1 - u) ** 2, tumbada: 0, motores: true, brazos: 0, fin: false };
  }
  if (t < t4) return { alto: 0, tumbada: 0, motores: t < t3 + A.apagaS, brazos: suave((t - t3) / A.cierreS), fin: false };
  return { alto: 0, tumbada: 0, motores: false, brazos: 1, fin: true };
}

/**
 * T121 (D158): THE LIFT-OFF OF THE RETO «Despegue», as it is seen: the stack rises from the mount with ~0,5 g (Starship's
 * thrust to weight ~1,5 at lift-off: 33 Raptors, ~7 590 tf on ~5 000 t, Wikipedia «SpaceX Starship»), its engines lit,
 * until it is out of sight (`alto` m over the mount); then it is over.
 */
export const DESPEGUE_ANIM = { aceleracion: 0.5 * TIERRA.g0, duraS: 22 } as const;
export function despegueEn(t: number): { readonly alto: number; readonly motores: boolean; readonly fin: boolean } {
  const s = Math.max(0, Math.min(t, DESPEGUE_ANIM.duraS));
  return { alto: 0.5 * DESPEGUE_ANIM.aceleracion * s * s, motores: t < DESPEGUE_ANIM.duraS, fin: t >= DESPEGUE_ANIM.duraS };
}
