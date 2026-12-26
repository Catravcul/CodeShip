import { describe, expect, it } from "vitest";
import { faltasVientre, type MomentoVientre, type VientreEmblema } from "./vientre";

const emblema = (en: (k: number) => MomentoVientre): VientreEmblema => ({ santuario: 9, emblema: "prueba", vientre: "su vientre", nacer: "nace", fin: 1.2, en });

describe("D145 (T111): la regla de los vientres", () => {
  it("cumple: prenatal en el vientre, al nacer sale sin crecer y crece fuera; luego el vientre vacío", () => {
    const v = emblema((k) => (k < 0.5 ? { prenatal: true, lugar: "vientre", largo: k } : k < 0.6 ? { prenatal: false, lugar: "saliendo", largo: 0.5 } : k < 1 ? { prenatal: false, lugar: "fuera", largo: k } : { prenatal: false, lugar: "ninguno", largo: 0 }));
    expect(faltasVientre(v)).toEqual([]);
  });

  it("no cumple: ya nacido y creciendo dentro (el cangrejo de antes, hasta la muda 13 en el agujero negro)", () => {
    const v = emblema((k) => (k < 0.3 ? { prenatal: true, lugar: "vientre", largo: k } : k < 1 ? { prenatal: false, lugar: "vientre", largo: k } : { prenatal: false, lugar: "saliendo", largo: 1 }));
    expect(faltasVientre(v).some((f) => /aún en el vientre/.test(f))).toBe(true);
  });

  it("no cumple: crece mientras sale, o una fase prenatal fuera del vientre", () => {
    expect(faltasVientre(emblema((k) => (k < 0.5 ? { prenatal: true, lugar: "vientre", largo: k } : { prenatal: false, lugar: "saliendo", largo: k })))[0]).toMatch(/crece mientras sale/);
    expect(faltasVientre(emblema((k) => (k < 0.5 ? { prenatal: true, lugar: "fuera", largo: k } : { prenatal: false, lugar: "fuera", largo: k })))[0]).toMatch(/prenatal fuera/);
  });

  it("no cumple: nunca nace, o vuelve a ser embrión sin vaciarse el vientre", () => {
    expect(faltasVientre(emblema(() => ({ prenatal: true, lugar: "vientre", largo: 1 })))).toContain("prueba: no llega a nacer");
    expect(faltasVientre(emblema((k) => ({ prenatal: k % 0.4 < 0.2, lugar: k % 0.4 < 0.2 ? "vientre" : "fuera", largo: 1 }))).some((f) => /vuelve a ser prenatal/.test(f))).toBe(true);
  });
});
