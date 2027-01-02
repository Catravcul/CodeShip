import { describe, expect, it } from "vitest";
import { CajasVuelo, cruza, rodeoCajas, type Caja } from "./vuelo-cajas";
import { caminoDeVuelo } from "./vuelo-esferas";

/** A water trunk 30 m across from 0 to 300 m, and a floor hanging on its south face at 200 m (with a wall on it). */
const TRONCO: Caja = { x0: -15, x1: 15, y0: 0, y1: 300, z0: -15, z1: 15 };
const PISO: Caja = { x0: -30, x1: 30, y0: 199.5, y1: 200, z0: 15, z1: 75 };
const TECHO: Caja = { x0: -30, x1: 30, y0: 221.5, y1: 222, z0: 15, z1: 75 };
const libre = (w: readonly { x: number; y: number; z: number }[], K: CajasVuelo) => w.every((p, i) => !i || !K.choca(w[i - 1]!, p));

describe("volar rodeando lo sólido (T121, D158)", () => {
  it("un segmento cruza una caja solo si entra en ella (rozar una cara no cuenta)", () => {
    expect(cruza({ x: -50, y: 10, z: 0 }, { x: 50, y: 10, z: 0 }, TRONCO)).toBe(true);
    expect(cruza({ x: -50, y: 10, z: 15 }, { x: 50, y: 10, z: 15 }, TRONCO)).toBe(false);
    expect(cruza({ x: -50, y: 10, z: 16 }, { x: 50, y: 10, z: 16 }, TRONCO, 2)).toBe(true);
  });

  it("sin nada en medio, derecho", () => {
    const K = new CajasVuelo([TRONCO]);
    const a = { x: 100, y: 50, z: 0 };
    const b = { x: 200, y: 80, z: 0 };
    expect(rodeoCajas(a, b, K)).toEqual([a, b]);
  });

  it("de un lado al otro de un tronco, nunca lo atraviesa", () => {
    const K = new CajasVuelo([TRONCO]);
    const w = rodeoCajas({ x: -60, y: 150, z: 0 }, { x: 60, y: 150, z: 0 }, K)!;
    expect(w.length).toBeGreaterThan(2);
    expect(libre(w, K)).toBe(true);
  });

  it("desde un piso con techo encima sale primero al cielo abierto y no cruza ni el piso ni el tronco", () => {
    const K = new CajasVuelo([TRONCO, PISO, TECHO]);
    const a = { x: 0, y: 200, z: 40 };
    const b = { x: 0, y: 150, z: -80 };
    const w = rodeoCajas(a, b, K)!;
    expect(w[0]).toEqual(a);
    expect(w.at(-1)).toEqual(b);
    expect(libre(w, K)).toBe(true);
  });

  it("caminoDeVuelo con las cajas del recinto las rodea", () => {
    const K = new CajasVuelo([TRONCO]);
    const w = caminoDeVuelo({ x: -60, y: 150, z: 0 }, { x: 60, y: 150, z: 0 }, [], { c: { x: 0, y: 0, z: 0 }, r: 5000, minY: -100, cajas: K });
    expect(libre(w, K)).toBe(true);
  });
});
