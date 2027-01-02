import { describe, expect, it } from "vitest";
import { LARGO_PROTECTOR, aLaPar, escalaProtector } from "./protector";
import { ADULTA, tamanoAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ESCALA_EMBLEMA } from "./emblema";

describe("D134: los protectores, de un tamaño parecido entre sí, a la par con la anaconda del 1", () => {
  it("la medida es la anaconda adulta a la escala de los emblemas: ~3,6 km de cabeza a cola", () => {
    expect(LARGO_PROTECTOR).toBeCloseTo(ADULTA.largo * ESCALA_EMBLEMA, 6);
    expect(LARGO_PROTECTOR).toBeGreaterThan(3500);
    expect(LARGO_PROTECTOR).toBeLessThan(3650);
    expect(aLaPar(tamanoAnaconda(ESCALA_EMBLEMA).largo)).toBe(true);
  });

  it("la escala de un protector lo hace tan largo como ella, sea cual sea su largo real", () => {
    for (const real of [0.5, 4.2, 11, 30]) expect(real * escalaProtector(real)).toBeCloseTo(LARGO_PROTECTOR, 6);
    expect(escalaProtector(11)).toBeCloseTo(LARGO_PROTECTOR / 11, 9);
  });

  it("lo que mide la décima parte o el doble no está a la par (el dragón de drones, 135 m; el kraken de T101, 378 m)", () => {
    expect(aLaPar(135)).toBe(false);
    expect(aLaPar(378)).toBe(false);
    expect(aLaPar(2 * LARGO_PROTECTOR)).toBe(false);
    expect(aLaPar(LARGO_PROTECTOR * 1.1)).toBe(true);
  });
});
