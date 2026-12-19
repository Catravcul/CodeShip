import { describe, expect, it } from "vitest";
import { caudalPara, chorroMs, kWhPorM3, peltonKW, horasDeReserva } from "./hidraulica";

describe("la hidráulica del 3 (T92, D117)", () => {
  it("una Pelton: ρ g Q H η; Bieudron, 25 m³/s a 1 869 m, da sus 423 MW con η ≈ 0,92", () => {
    expect(peltonKW(25, 1869, 0.923) / 1000).toBeCloseTo(423, -1);
    expect(caudalPara(peltonKW(3, 1869, 0.9), 1869, 0.9)).toBeCloseTo(3, 6);
  });
  it("el chorro sale a √(2 g H): 191 m/s a 1 869 m, como los de Bieudron (191,5 m/s)", () => {
    expect(chorroMs(1869)).toBeCloseTo(191.5, 0);
  });
  it("como almacén: 1 m³ a 40 km guarda ~109 kWh; a 100 m, 0,27", () => {
    expect(kWhPorM3(40000, 1)).toBeCloseTo(109, 0);
    expect(kWhPorM3(100, 1)).toBeCloseTo(0.27, 2);
    expect(horasDeReserva(10000, 1869, 0.9, 1000)).toBeCloseTo((10000 * kWhPorM3(1869, 0.9)) / 1000, 6);
  });
});
