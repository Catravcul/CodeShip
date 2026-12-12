import { describe, expect, it } from "vitest";
import { balanceEnHora, balanceS2, type TasasS2 } from "./autosustento-s2";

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

describe("balanceEnHora (D103, T80: el balance en vivo en la consola de la planta)", () => {
  const b = balanceS2(T, 12);
  it("a lo largo del día, lo que se hace de O₂ es lo que se respira: el tanque vuelve a donde estaba y nunca baja de su reserva", () => {
    let o2 = 0;
    let min = Infinity;
    for (let h = 0; h < 24; h += 0.25) {
      const v = balanceEnHora(b, h);
      o2 += (v.o2.plantas + v.o2.electrolisis - v.o2.respiran) * 0.25;
      min = Math.min(min, v.o2.tanque);
    }
    expect(o2).toBeCloseTo(0, 6);
    expect(balanceEnHora(b, 0).o2.tanque).toBeCloseTo(balanceEnHora(b, 24).o2.tanque, 6);
    expect(min).toBeGreaterThanOrEqual(b.o2.necesita - 1e-9);
  });
  it("de noche (LED apagados) las plantas no dan O₂ y el tanque cubre; de día sobra y se llena", () => {
    const noche = balanceEnHora(b, 2);
    const dia = balanceEnHora(b, 12);
    expect(noche.luz).toBe(false);
    expect(noche.o2.plantas).toBe(0);
    expect(dia.luz).toBe(true);
    expect(dia.o2.plantas + dia.o2.electrolisis).toBeGreaterThan(dia.o2.respiran);
    expect(noche.o2.electrolisis).toBeLessThan(noche.o2.respiran);
  });
  it("agua y energía: lo de cada hora suma lo del día", () => {
    let kwh = 0;
    let repone = 0;
    for (let h = 0; h < 24; h++) {
      const v = balanceEnHora(b, h + 0.5);
      kwh += v.kw.electrolisis + v.kw.osmosis;
      repone += v.agua.osmosis;
      expect(v.agua.recupera).toBeCloseTo(v.agua.usan * T.recuperaAgua, 9);
    }
    expect(kwh).toBeCloseTo(b.electrolisisKwh + b.osmosisKwh, 6);
    expect(repone).toBeCloseTo(b.aguaPerdida, 6);
    expect(balanceEnHora(b, 12).kwhHoy).toBeCloseTo((b.electrolisisKwh + b.osmosisKwh) / 2, 6);
  });
});
