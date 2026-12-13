/**
 * The energy park's rules that work without a scene (Cold Sanctuary's EnergyRule, WindTurbineUnit and
 * TidalTurbineUnit; docs/energia.md there): the turbines' power curve, the bird stop (a bird within 200 m stops a
 * turbine, which rearms 30 s after the last one), the tidal pilot's tip-speed governor and its marine stop, the
 * ice-throw screening and how many solar tables a demand asks for.
 */
export interface WindTurbineSpec {
  readonly ratedKW: number;
  readonly rotorM: number;
  readonly hubM: number;
  readonly cutInMs: number;
  readonly ratedMs: number;
  readonly cutOutMs: number;
}

/** One turbine's power with wind `v`, kW: cubic up to rated, nothing outside cut-in/cut-out. */
export function windPowerKW(v: number, t: WindTurbineSpec): number {
  if (v < t.cutInMs || v > t.cutOutMs) return 0;
  if (v >= t.ratedMs) return t.ratedKW;
  return (t.ratedKW * (v ** 3 - t.cutInMs ** 3)) / (t.ratedMs ** 3 - t.cutInMs ** 3);
}

/** The top of the blade, m. */
export const turbineTopM = (t: WindTurbineSpec): number => t.hubM + t.rotorM / 2;

/** Ice-throw screening (Seifert/DEWI): 1,5 × (hub + rotor). */
export const iceThrowRadiusM = (t: WindTurbineSpec): number => 1.5 * (t.hubM + t.rotorM);

export interface StopRule {
  /** An animal within this distance stops the machine, m. */
  readonly radiusM: number;
  /** With none, it rearms this long after the last one, s. */
  readonly resumeS: number;
}

/** A turbine's stop state: stopped since a detection, free again at `freeAtS`. */
export interface StopState {
  readonly stopped: boolean;
  readonly freeAtS: number;
  readonly stops: number;
  readonly why: string;
}

export const RUNNING: StopState = { stopped: false, freeAtS: -1, stops: 0, why: "" };

/**
 * Once a second (EnergySite.ScanNow): the distances to the animals near this machine. One within the radius
 * stops it (or keeps it stopped) and resets the rearm clock; with none, it rearms once the clock has run out.
 */
export function scan(s: StopState, nowS: number, distancesM: readonly number[], rule: StopRule, what = "un ave"): StopState {
  const near = distancesM.some((d) => d <= rule.radiusM);
  if (near) return { stopped: true, freeAtS: nowS + rule.resumeS, stops: s.stopped ? s.stops : s.stops + 1, why: `${what} a ≤ ${rule.radiusM} m` };
  if (s.stopped && nowS >= s.freeAtS) return { ...s, stopped: false, why: "" };
  return s;
}

export interface TidalSpec {
  readonly rotorM: number;
  readonly cp: number;
  readonly tipSpeedRatio: number;
  readonly maxTipMs: number;
  readonly seawaterKgM3: number;
}

/** The governor: the tip never goes faster than the seal-safe limit. */
export const tipSpeedMs = (current: number, t: TidalSpec): number => Math.min(t.maxTipMs, current * t.tipSpeedRatio);

/** One rotor's power, kW: ½ ρ A v³ Cp. */
export function tidalPowerKW(v: number, t: TidalSpec): number {
  const area = (Math.PI * t.rotorM * t.rotorM) / 4;
  return (0.5 * t.seawaterKgM3 * area * v ** 3 * t.cp) / 1000;
}

export interface SolarSpec {
  /** Share of a floor's yearly energy its panels pay. */
  readonly share: number;
  /** kWh per kWp per year. */
  readonly yieldKWhPerKWp: number;
  readonly tableKWp: number;
}

export const requiredKWp = (kW: number, s: SolarSpec): number => (Math.max(0, kW) * 8760 * s.share) / s.yieldKWhPerKWp;
export const tablesFor = (kW: number, s: SolarSpec): number => Math.max(0, Math.ceil(requiredKWp(kW, s) / s.tableKWp - 1e-4));

// ── The wind of great height (T90, D115: the molinos-árbol, docs/design/molinos-arbol.md) ──

/**
 * The air's density at `hGeo` m over the sea (geometric), kg/m³: the International Standard Atmosphere (ISO 2533, the US
 * Standard Atmosphere 1976 to 47 km), layer by layer in geopotential height: −6,5 K/km to 11 km, isothermal to 20 km,
 * +1 K/km to 32 km, +2,8 K/km to 47 km.
 */
export function isaDensidad(hGeo: number): number {
  const h = (6356766 * hGeo) / (6356766 + hGeo);
  const g0 = 9.80665;
  const R = 287.05287;
  const capas = [
    { h: 0, T: 288.15, p: 101325, L: -0.0065 },
    { h: 11000, T: 216.65, p: 22632.06, L: 0 },
    { h: 20000, T: 216.65, p: 5474.889, L: 0.001 },
    { h: 32000, T: 228.65, p: 868.0187, L: 0.0028 },
  ];
  const c = [...capas].reverse().find((q) => h >= q.h) ?? capas[0]!;
  const dh = Math.min(h, 47000) - c.h;
  const T = c.T + c.L * dh;
  const p = c.L === 0 ? c.p * Math.exp((-g0 * dh) / (R * c.T)) : c.p * (T / c.T) ** (-g0 / (R * c.L));
  return p / (R * T);
}

/** A big rotor as the power law sees it: its generator, its diameter, its power coefficient and the winds it works in. */
export interface RotorSpec {
  readonly ratedKW: number;
  readonly rotorM: number;
  /** Share of the wind's power it takes (Betz: at most 16/27 ≈ 0,593). */
  readonly cp: number;
  readonly cutInMs: number;
  readonly cutOutMs: number;
}

const area = (r: RotorSpec) => (Math.PI * r.rotorM * r.rotorM) / 4;

/** One rotor's power, kW, with wind `v` in air of density `rho`: ½ ρ A v³ Cp, never over its generator. */
export function potenciaRotorKW(v: number, rho: number, r: RotorSpec): number {
  if (v < r.cutInMs || v > r.cutOutMs) return 0;
  return Math.min(r.ratedKW, (0.5 * rho * area(r) * v ** 3 * r.cp) / 1000);
}

/** The wind at which it reaches its generator's power in air of density `rho`, m/s. */
export const vientoNominal = (rho: number, r: RotorSpec): number => ((2 * r.ratedKW * 1000) / (rho * area(r) * r.cp)) ** (1 / 3);

/** The wind of a power density `wM2` (W/m², as Archer and Caldeira 2009 give it) in air of density `rho`, m/s. */
export const vientoDeDensidad = (wM2: number, rho: number): number => ((2 * wM2) / rho) ** (1 / 3);

/** How many machines a demand asks for: those whose mean power covers it, plus `reserva` spare (N + 1). */
export const molinosPara = (demandaKW: number, mediaKW: number, reserva: number): number => (demandaKW <= 0 ? 0 : Math.ceil(demandaKW / mediaKW - 1e-9) + reserva);
