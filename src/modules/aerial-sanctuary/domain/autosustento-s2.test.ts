import { describe, expect, it } from "vitest";
import { balanceS2, type TasasS2 } from "./autosustento-s2";

const T: TasasS2 = {
  o2PorPersona: 0.816,
  co2PorPersona: 1.04,
  aguaPorPersona: 3.8,
  recuperaAgua: 0.98,
  kwhPorKgO2: 7.7,
  o2EspirulinaM2: 0.016,
  areaEspirulina: 48,
  cultivoPorPersona: 23,
  areaPorRack: 14.4,
  o2CultivoM2: 0.0225,
  kwhPorM3Osmosis: 3,
};

describe("balanceS2 (D65: el santuario 2 se sostiene solo)", () => {
  it("las plantas, la espirulina y el electrolizador dan juntos todo el O₂ que se respira", () => {
    const b = balanceS2(T, 12);
    expect(b.o2.cultivos + b.o2.espirulina + b.o2.electrolisis).toBeCloseTo(b.o2.necesita, 6);
    expect(b.o2.necesita).toBeCloseTo(12 * 0.816, 6);
    expect(b.o2.electrolisis).toBeGreaterThan(0);
  });
  it("con los cultivos de 23 m² por persona, salen los estantes que hacen falta", () => {
    const b = balanceS2(T, 12);
    expect(b.areaCultivo).toBeGreaterThanOrEqual(12 * 23);
    expect(b.racks).toBe(Math.ceil((12 * 23) / 14.4));
  });
  it("el electrolizador gasta 7,7 kWh y 9/8 kg de agua por kg de O₂", () => {
    const b = balanceS2(T, 12, 0);
    expect(b.o2.cultivos).toBe(0);
    expect(b.electrolisisKwh).toBeCloseTo((12 * 0.816 - b.o2.espirulina) * 7.7, 6);
    expect(b.electrolisisAgua).toBeCloseTo(b.o2.electrolisis * (9 / 8), 6);
  });
  it("el CO₂ que no toman las plantas lo quita el depurador", () => {
    const b = balanceS2(T, 12);
    expect(b.co2.plantas + b.co2.depurador).toBeCloseTo(b.co2.exhala, 6);
    expect(b.co2.depurador).toBeGreaterThanOrEqual(0);
  });
  it("el agua que se pierde la repone la ósmosis del agua de mar", () => {
    const b = balanceS2(T, 12);
    expect(b.aguaPerdida).toBeCloseTo(12 * 3.8 * 0.02 + b.electrolisisAgua, 6);
    expect(b.osmosisKwh).toBeCloseTo((b.aguaPerdida / 1000) * 3, 6);
  });
  it("sin residentes no gasta nada", () => {
    const b = balanceS2(T, 0);
    expect(b.o2.necesita).toBe(0);
    expect(b.electrolisisKwh).toBe(0);
    expect(b.racks).toBe(0);
  });
});
