import { describe, expect, it } from "vitest";
import { apilar, cuotasDePisos, diferenciaMaxima, factorMinimo, orbitasAnidadas, radioPorLey } from "./tallas-sistema-solar";

describe("las tallas del sistema solar del 2 (D146, T110)", () => {
  const ley = { k: 0.5, anclaDiam: 1, anclaR: 60, minimo: 58 } as const;

  it("una sola ley para todos los cuerpos (el Sol también): el radio crece con el diámetro real a la potencia k, nunca por debajo del mínimo", () => {
    expect(radioPorLey(1, ley)).toBeCloseTo(60, 9);
    // Jupiter, 11,21 Earths across: 60 √11,21.
    expect(radioPorLey(11.21, ley)).toBeCloseTo(60 * Math.sqrt(11.21), 9);
    // The Sun, 109,2: √(109,2 / 11,21) = 3,12 times Jupiter (the real ratio is 9,7).
    expect(radioPorLey(109.2, ley) / radioPorLey(11.21, ley)).toBeCloseTo(Math.sqrt(109.2 / 11.21), 9);
    // Mercury (0,383) would be 37 m: it gets the minimum, the room its floors need.
    expect(radioPorLey(0.383, ley)).toBe(58);
    // Saturn's rings widen its bubble.
    expect(radioPorLey(9.45, ley, 1.45)).toBeCloseTo(60 * Math.sqrt(9.45) * 1.45, 9);
    // k = 1: the real proportions.
    expect(radioPorLey(109.2, { ...ley, k: 1 }) / radioPorLey(11.21, { ...ley, k: 1 })).toBeCloseTo(109.2 / 11.21, 9);
  });

  it("las órbitas anidadas: cada planeta en su vuelta, sin tocar la del vecino, y todo dentro de lo que se da", () => {
    const radios = [58, 58, 60, 58, 201, 267, 120, 118];
    const o = orbitasAnidadas(627, radios, 2925, 20);
    expect(o.cabe).toBe(true);
    expect(o.a.length).toBe(8);
    // The same gap between every two neighbouring rounds (and between the Sun and Mercury's).
    expect(o.a[0]! - radios[0]! - 627).toBeCloseTo(o.hueco, 9);
    for (let i = 1; i < 8; i++) expect(o.a[i]! - radios[i]! - (o.a[i - 1]! + radios[i - 1]!)).toBeCloseTo(o.hueco, 9);
    expect(o.hueco).toBeGreaterThanOrEqual(20);
    // The farthest skin exactly where it may go.
    expect(o.a[7]! + radios[7]!).toBeCloseTo(2925, 9);
    // Too little room: it says so and keeps the least gap (they still never touch).
    const poco = orbitasAnidadas(627, radios, 2000, 20);
    expect(poco.cabe).toBe(false);
    expect(poco.hueco).toBe(20);
  });

  it("el factor mínimo de la nave para que quepa el sistema con sus márgenes", () => {
    const radios = [58, 58, 60, 58, 201, 267, 120, 118];
    const f = factorMinimo(627, radios, 20, 150, 1025);
    const R = f * 1025;
    expect(orbitasAnidadas(627, radios, R - 150, 20).hueco).toBeCloseTo(20, 9);
    expect(orbitasAnidadas(627, radios, R - 150, 20).cabe).toBe(true);
  });

  it("D147: los pisos repartidos entre todos los cuerpos, ninguno vacío si hay pisos de sobra y una diferencia máxima de 1", () => {
    expect(cuotasDePisos(21, 9)).toEqual([3, 3, 3, 2, 2, 2, 2, 2, 2]);
    for (let n = 0; n < 40; n++)
      for (let k = 1; k < 12; k++) {
        const c = cuotasDePisos(n, k);
        expect(c.length).toBe(k);
        expect(c.reduce((a, b) => a + b, 0)).toBe(n);
        expect(diferenciaMaxima(c)).toBeLessThanOrEqual(1);
        if (n >= k) expect(Math.min(...c)).toBeGreaterThan(0);
        // The extra ones go to the first (the biggest, when they come by size).
        for (let i = 1; i < k; i++) expect(c[i]!).toBeLessThanOrEqual(c[i - 1]!);
      }
    expect(diferenciaMaxima([3, 1, 2])).toBe(2);
    expect(diferenciaMaxima([])).toBe(0);
  });

  it("los pisos de una esfera, uno sobre otro con su aire, centrados en su mitad", () => {
    expect(apilar(1, 24, 18)).toEqual([-9]);
    expect(apilar(2, 24, 18)).toEqual([-21, 3]);
    const t = apilar(3, 24, 18);
    expect(t).toEqual([-33, -9, 15]);
    // As much over as under its middle: the lowest floor and the top of the highest's things.
    expect(t[0]! + (t[2]! + 18)).toBe(0);
  });
});
