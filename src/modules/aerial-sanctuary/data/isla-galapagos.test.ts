import { describe, expect, it } from "vitest";
import { CONOS_TOBA, ESCALA_GALAPAGOS, ZONAS_GALAPAGOS, zonaGalapagos } from "./isla-galapagos";
import { MOUNTAIN, HUT_AT } from "./bioma-island";
import { heightAt } from "../domain/mountain";

describe("D75 (T67): la Isla de las alturas con aspecto de isla de Galápagos", () => {
  it("las zonas de vegetación de Santa Cruz, en orden y con fuente, a la escala de nuestra cumbre", () => {
    expect(ZONAS_GALAPAGOS.map((z) => z.id)).toEqual(["litoral", "arida", "transicion", "scalesia", "parda", "miconia", "pampa"]);
    for (let i = 1; i < ZONAS_GALAPAGOS.length; i++) expect(ZONAS_GALAPAGOS[i]!.desdeM).toBeGreaterThan(ZONAS_GALAPAGOS[i - 1]!.desdeM);
    expect(ESCALA_GALAPAGOS * 864).toBeCloseTo(520, 6);
  });

  it("de la costa a la cumbre: litoral, árida… pampa; en barlovento, el bosque más bajo que a sotavento", () => {
    expect(zonaGalapagos(2, 1).id).toBe("litoral");
    expect(zonaGalapagos(40, 1).id).toBe("arida");
    expect(zonaGalapagos(150, 1).id).toBe("scalesia");
    expect(zonaGalapagos(150, 0).id).toBe("transicion");
    expect(zonaGalapagos(515, 1).id).toBe("pampa");
    expect(zonaGalapagos(515, 0).id).not.toBe("litoral");
  });

  it("los conos de toba junto a la costa: su borde sobre el mar, su cráter hundido, lejos de la cabaña", () => {
    const M = MOUNTAIN.value;
    for (const c of CONOS_TOBA) {
      const rim = Math.max(...[0, 1, 2, 3].map((i) => heightAt(M, c.x + 0.35 * c.r * Math.cos(i * 1.57), c.z + 0.35 * c.r * Math.sin(i * 1.57))));
      expect(rim).toBeGreaterThan(c.h * 0.8);
      expect(heightAt(M, c.x, c.z)).toBeLessThan(rim - 5);
      expect(Math.hypot(c.x - HUT_AT.x, c.z - HUT_AT.z)).toBeGreaterThan(c.r + 100);
    }
  });
});
