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
