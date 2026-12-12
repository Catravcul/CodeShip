/**
 * SANCTUARY 2'S DAILY BALANCE (D65, T65; docs/design/santuario2.md «Fondo marino y autosustento»): what `residentes`
 * people living in the ship under the sea floor need each day and what its plant makes, with the rates of the data
 * (data/fondo-marino.ts AUTOSUSTENTO_S2, each with its source). Pure: no scene.
 */
export interface TasasS2 {
  /** O₂ a person breathes and CO₂ she breathes out, kg/day (BVAD). */
  readonly o2PorPersona: number;
  readonly co2PorPersona: number;
  /** Water a person uses (drink, food, washing), kg/day, and the share the water recovery gives back. */
  readonly aguaPorPersona: number;
  readonly recuperaAgua: number;
  /** The electrolyser's energy, kWh per kg of O₂ (water: 9/8 kg per kg of O₂). */
  readonly kwhPorKgO2: number;
  /** The spirulina's O₂ and CO₂, kg/day per m² of photobioreactor, and its harps' area, m². */
  readonly o2EspirulinaM2: number;
  readonly areaEspirulina: number;
  /** The crops' area a person needs to eat from them, m², and what one LED rack grows, m². */
  readonly cultivoPorPersona: number;
  readonly areaPorRack: number;
  /** The crops' O₂ per m², kg/day (they take the same CO₂ in moles: 44/32 of it in mass). */
  readonly o2CultivoM2: number;
  /** Desalination of the sea water that tops the ship's water up, kWh/m³. */
  readonly kwhPorM3Osmosis: number;
}

export interface BalanceS2 {
  readonly residentes: number;
  /** O₂ needed, and made by the crops, the spirulina and (the rest) the electrolyser, kg/day. */
  readonly o2: { readonly necesita: number; readonly cultivos: number; readonly espirulina: number; readonly electrolisis: number };
  /** The electrolyser: its energy, kWh/day, and the water it splits, kg/day. */
  readonly electrolisisKwh: number;
  readonly electrolisisAgua: number;
  /** CO₂ breathed out, taken by the plants and the spirulina, and the rest the CO₂ scrubber takes, kg/day. */
  readonly co2: { readonly exhala: number; readonly plantas: number; readonly depurador: number };
  /** Water lost a day (not recovered, plus the electrolyser's), kg, and the desalination's energy to put it back, kWh. */
  readonly aguaPerdida: number;
  readonly osmosisKwh: number;
  /** Water used a day by all, kg, and the share the recovery gives back. */
  readonly aguaUsan: number;
  readonly recuperaAgua: number;
  /** LED racks the crops take, and their area, m². */
  readonly racks: number;
  readonly areaCultivo: number;
}

const O2_A_CO2 = 44 / 32;
const AGUA_POR_O2 = 9 / 8;

/** The day's balance for `residentes` people with `racks` LED racks (if not given, as many as they need). */
export function balanceS2(t: TasasS2, residentes: number, racks?: number): BalanceS2 {
  const n = Math.max(0, residentes);
  const nRacks = racks ?? Math.ceil((n * t.cultivoPorPersona) / t.areaPorRack);
  const areaCultivo = nRacks * t.areaPorRack;
  const necesita = n * t.o2PorPersona;
  const cultivos = Math.min(necesita, areaCultivo * t.o2CultivoM2);
  const espirulina = Math.min(necesita - cultivos, t.areaEspirulina * t.o2EspirulinaM2);
  const electrolisis = Math.max(0, necesita - cultivos - espirulina);
  const exhala = n * t.co2PorPersona;
  const plantas = Math.min(exhala, (cultivos + espirulina) * O2_A_CO2);
  const electrolisisAgua = electrolisis * AGUA_POR_O2;
  const aguaPerdida = n * t.aguaPorPersona * (1 - t.recuperaAgua) + electrolisisAgua;
  return {
    residentes: n,
    o2: { necesita, cultivos, espirulina, electrolisis },
    electrolisisKwh: electrolisis * t.kwhPorKgO2,
    electrolisisAgua,
    co2: { exhala, plantas, depurador: exhala - plantas },
    aguaPerdida,
    osmosisKwh: (aguaPerdida / 1000) * t.kwhPorM3Osmosis,
    aguaUsan: n * t.aguaPorPersona,
    recuperaAgua: t.recuperaAgua,
    racks: nRacks,
    areaCultivo,
  };
}

/**
 * THE PLANT'S LIVE BALANCE (D103, T80; relevo de T65: «llevar en vivo el balance de la planta (O2, agua, kWh) a un
 * panel»): the day's balance hour by hour, for the plant's console. The LED of the crops and the spirulina's lamps are on
 * `LUZ.horas` a day (from `LUZ.desde`): only then do the plants give O₂; the people breathe all day; the electrolyser runs
 * steady, and the O₂ tank takes the light hours' surplus and gives it back at night, holding a day's O₂ as reserve.
 */
export const LUZ = { desde: 6, horas: 16, reality: "real" as const, source: "16 h de luz al día, el fotoperiodo habitual de la lechuga en granjas verticales (Kozai, Niu y Takagaki 2019, «Plant Factory», 2.ª ed., Academic Press); el horario, nuestro" };

export interface BalanceHora {
  /** Are the grow lights on? */
  readonly luz: boolean;
  /** O₂, kg/h (and the tank, kg). */
  readonly o2: { readonly respiran: number; readonly plantas: number; readonly electrolisis: number; readonly tanque: number };
  /** Water, kg/h: used, recovered, split by the electrolyser, topped up by desalination. */
  readonly agua: { readonly usan: number; readonly recupera: number; readonly electrolisis: number; readonly osmosis: number };
  /** Power now, kW. */
  readonly kw: { readonly electrolisis: number; readonly osmosis: number };
  /** Energy since midnight, kWh. */
  readonly kwhHoy: number;
}

const enLuz = (h: number): boolean => {
  const x = (((h - LUZ.desde) % 24) + 24) % 24;
  return x < LUZ.horas;
};
/** Hours of light from midnight to `h` (0–24). */
const horasLuz = (h: number): number => {
  const a = LUZ.desde;
  const b = a + LUZ.horas;
  const tramo = (x: number) => Math.max(0, Math.min(x, b) - a) + Math.max(0, Math.min(x, b - 24));
  return tramo(h);
};

/** The balance `b` at hour `hora` (0–24) of the day. */
export function balanceEnHora(b: BalanceS2, hora: number): BalanceHora {
  const h = Math.max(0, Math.min(24, hora));
  const luz = enLuz(h);
  const plantasDia = b.o2.cultivos + b.o2.espirulina;
  const respiran = b.o2.necesita / 24;
  const electrolisis = b.o2.electrolisis / 24;
  // The tank: a day's O₂ in reserve, plus what has gone in since the lights' lowest point (the end of the night).
  const cum = (x: number) => (plantasDia * horasLuz(x)) / LUZ.horas + (electrolisis - respiran) * x;
  const fin = LUZ.desde;
  const tanque = b.o2.necesita + cum(h) - cum(fin) + (h < fin ? cum(24) : 0);
  const usan = b.aguaUsan / 24;
  return {
    luz,
    o2: { respiran, plantas: luz ? plantasDia / LUZ.horas : 0, electrolisis, tanque },
    agua: { usan, recupera: usan * b.recuperaAgua, electrolisis: b.electrolisisAgua / 24, osmosis: b.aguaPerdida / 24 },
    kw: { electrolisis: b.electrolisisKwh / 24, osmosis: b.osmosisKwh / 24 },
    kwhHoy: ((b.electrolisisKwh + b.osmosisKwh) * h) / 24,
  };
}
