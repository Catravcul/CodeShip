import { describe, expect, it } from "vitest";
import { aLoMenos, arcoK, arcosEn, LUZ_BASE, luzBoca } from "./boca";
import { destelloK } from "./rayos";
import { ARCOS_COLMILLOS as A, RAYOS_DRAGON as P } from "../data/rayos";

const N = 7;
const S = 12345;

describe("los arcos entre los colmillos (D159, T122)", () => {
  it("son deterministas y salen de vez en cuando, no siempre", () => {
    let on = 0;
    for (let t = 0; t < 120; t += 0.01) {
      const a = arcosEn(A, P, S, t, N);
      expect(arcosEn(A, P, S, t, N)).toEqual(a);
      if (a.length) on++;
    }
    expect(on / 12000).toBeGreaterThan(0.03);
    expect(on / 12000).toBeLessThan(0.35);
  });

  it("rebotan: cada salto va de una fila a la otra, a un colmillo vecino del mismo lado (o cruza en la punta)", () => {
    for (let k = 0; k < 200; k++) {
      const c = arcoK(A, S, k, N).cadena;
      expect(c.length - 1).toBeGreaterThanOrEqual(A.saltos[0]);
      expect(c.length - 1).toBeLessThanOrEqual(A.saltos[1]);
      for (let h = 1; h < c.length; h++) {
        const [p, q] = [c[h - 1]!, c[h]!];
        expect(q.fila).not.toBe(p.fila);
        expect(q.i).toBeGreaterThanOrEqual(0);
        expect(q.i).toBeLessThan(N);
        if (q.lado === p.lado) expect(Math.abs(q.i - p.i)).toBeLessThanOrEqual(1);
        else expect([p.i, q.i]).toEqual([N - 1, N - 1]);
      }
    }
  });

  it("son breves: cada arco acaba en su duración y, entre arco y arco, nada", () => {
    const a = arcoK(A, S, 5, N);
    expect(arcosEn(A, P, S, a.inicio + 0.001, N).some((x) => x.n === 5 && x.salto === 0)).toBe(true);
    expect(arcosEn(A, P, S, a.inicio + A.duracion + A.brilla + 0.01, N).some((x) => x.n === 5)).toBe(false);
    // Los saltos se encienden uno tras otro.
    const ult = a.cadena.length - 2;
    expect(arcosEn(A, P, S, a.inicio + 0.001, N).some((x) => x.n === 5 && x.salto === ult)).toBe(false);
  });

  it("tras cada destello del cuerpo salta siempre un arco (laten con los rayos de dentro)", () => {
    for (let k = 0; k < 20; k++) {
      const d = destelloK(P, S, k);
      expect(arcosEn(A, P, S, d.inicio + 0.002, N).some((x) => x.n === -1 - k)).toBe(true);
    }
  });
});

describe("la luz de dentro de la boca", () => {
  it("siempre luce algo, y late con los destellos del cuerpo y su rescoldo", () => {
    for (let t = 0; t < 30; t += 0.013) {
      const l = luzBoca(P, S, t);
      expect(l).toBeGreaterThan(LUZ_BASE - 0.2);
      expect(l).toBeLessThanOrEqual(1);
    }
    const d = destelloK(P, S, 3);
    const antes = luzBoca(P, S, d.inicio - 0.3);
    expect(antes).toBeLessThan(0.65);
    expect(luzBoca(P, S, d.inicio + 0.002)).toBeGreaterThan(0.9);
    const fin = d.inicio + d.golpes[d.golpes.length - 1]!;
    expect(luzBoca(P, S, fin + 0.1)).toBeGreaterThan(antes);
    expect(luzBoca(P, S, fin + 0.8)).toBeLessThan(0.65);
  });
});

describe("visible de lejos", () => {
  it("nunca mide menos de los píxeles pedidos", () => {
    expect(aLoMenos(2, 0.1, 4)).toBe(2);
    expect(aLoMenos(0.1, 0.1, 4)).toBeCloseTo(0.4);
  });
});
