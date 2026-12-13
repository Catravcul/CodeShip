import { describe, expect, it } from "vitest";
import { isaDensidad, potenciaRotorKW, vientoNominal, molinosPara, vientoDeDensidad } from "./energy";

describe("la eólica de gran altura (T90, D115)", () => {
  it("la densidad del aire de la atmósfera estándar (ISA): 1,225 al nivel del mar, 0,4135 a 10 km, 0,0040 a 40 km", () => {
    expect(isaDensidad(0)).toBeCloseTo(1.225, 3);
    expect(isaDensidad(10000)).toBeCloseTo(0.4135, 3);
    expect(isaDensidad(11000)).toBeCloseTo(0.3648, 3);
    expect(isaDensidad(20000)).toBeCloseTo(0.0889, 3);
    expect(isaDensidad(40000)).toBeCloseTo(0.004, 3);
  });
  const D = { ratedKW: 26000, rotorM: 310, cp: 0.45, cutInMs: 3, cutOutMs: 50 };
  it("½ ρ A v³ Cp, limitado por el generador: el Dongfang a 10 km llega a sus 26 MW con 15,5 m/s; al nivel del mar, con 10,8 m/s", () => {
    expect(potenciaRotorKW(10, isaDensidad(10000), D)).toBeCloseTo((0.5 * isaDensidad(10000) * Math.PI * 155 ** 2 * 1000 * 0.45) / 1000, -1);
    expect(potenciaRotorKW(30, isaDensidad(10000), D)).toBe(26000);
    expect(potenciaRotorKW(2, isaDensidad(10000), D)).toBe(0);
    expect(potenciaRotorKW(60, isaDensidad(10000), D)).toBe(0);
    expect(vientoNominal(isaDensidad(10000), D)).toBeCloseTo(15.5, 1);
    expect(vientoNominal(isaDensidad(0), D)).toBeCloseTo(10.8, 1);
    // A 40 km, con el aire 300 veces más fino, no llega ni con 50 m/s.
    expect(potenciaRotorKW(49, isaDensidad(40000), D)).toBeLessThan(26000);
  });
  it("el viento que da una densidad de potencia (Archer y Caldeira dan W/m²): 10 kW/m² a 10 km son ~37 m/s", () => {
    expect(vientoDeDensidad(10000, isaDensidad(10000))).toBeCloseTo(36.5, 0);
  });
  it("cuántos molinos: los que cubren la demanda con la potencia media de uno, más los de reserva", () => {
    expect(molinosPara(1000, 26000, 1)).toBe(2);
    expect(molinosPara(30000, 26000, 1)).toBe(3);
    expect(molinosPara(0, 26000, 0)).toBe(0);
  });
});
