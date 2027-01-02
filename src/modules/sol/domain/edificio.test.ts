import { describe, expect, it } from "vitest";
import { apartarDeArcos, arcosDe, betaPlasma, distanciaArcos, puntoArco, seSostiene, type Edificio } from "./edificio";

const base: Edificio = { id: "e", nombre: "E", uso: "u", centro: { x: 0, z: 0 }, forma: "cupula", radio: 50, altura: 100, arcos: 4, plasma: { densidadM3: 1e16, temperaturaK: 8000, campoG: 10 } };

describe("edificios de plasma (D167): arcos de campo magnético como las protuberancias", () => {
  it("una protuberancia real (10¹⁶ m⁻³, 8 000 K, 10 G) tiene beta muy por debajo de 1: el campo la sostiene", () => {
    const b = betaPlasma(base.plasma);
    expect(b).toBeGreaterThan(1e-3);
    expect(b).toBeLessThan(1e-2);
    expect(seSostiene(base.plasma)).toBe(true);
  });
  it("con poco campo y plasma denso y caliente, se cae (beta > 1)", () => {
    expect(seSostiene({ densidadM3: 1e20, temperaturaK: 1e5, campoG: 1 })).toBe(false);
  });
  it("cada arco nace de un polo y vuelve por el otro, y sube hasta su altura", () => {
    for (const forma of ["cupula", "nave", "torre"] as const) {
      const as = arcosDe({ ...base, forma, arcos: 5 });
      expect(as.length).toBe(5);
      for (const a of as) {
        expect(a.a.polo * a.b.polo).toBe(-1);
        expect(puntoArco(a, 0).y).toBeCloseTo(0);
        expect(puntoArco(a, 1).y).toBeCloseTo(0);
        expect(puntoArco(a, 0.5).y).toBeCloseTo(a.altura);
        expect(a.altura).toBeLessThanOrEqual(base.altura + 1e-9);
      }
    }
  });
  it("nadie atraviesa un arco: un punto dentro del tubo sale a su borde; uno lejos no se mueve", () => {
    const as = arcosDe(base);
    const cima = puntoArco(as[0]!, 0.5);
    const fuera = apartarDeArcos({ ...cima }, as, 3);
    expect(distanciaArcos(fuera, as)).toBeGreaterThanOrEqual(3 - 1e-6 - 0.5);
    const lejos = { x: 500, y: 20, z: 500 };
    expect(apartarDeArcos(lejos, as, 3)).toEqual(lejos);
    // Anywhere along a loop (between its samples too) it comes out of the plasma: alone, to the body's radius; where the
    // dome's loops cross, at least out of every tube.
    for (let s = 0.01; s < 1; s += 0.037) {
      const p = puntoArco(as[1]!, s);
      expect(distanciaArcos(apartarDeArcos(p, [as[1]!], 3), [as[1]!])).toBeGreaterThan(2.5);
      expect(distanciaArcos(apartarDeArcos(p, as, 3), as)).toBeGreaterThan(0);
    }
  });
});
