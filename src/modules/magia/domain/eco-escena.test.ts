import { describe, expect, it } from "vitest";
import { alturaEco, cajasDeEco, ECO_FORMAS_MAX, ECO_SOBRE_OJOS_M } from "./eco-escena";
import type { Mar } from "./elementales";

/** Un mar de prueba: tierra a 5 m para x > 0, el agua a 0 para x ≤ 0 (fondo a −30) y una nube-piso a 100 m en x > 50. */
const mar: Mar = {
  agua: (x) => (x <= 0 ? 0 : undefined),
  suelo: (x, _z, y = Infinity) => {
    let h = x <= 0 ? -30 : 5;
    if (x > 50 && y >= 100 - 0.3) h = Math.max(h, 100);
    return h;
  },
};

describe("alturaEco (el eco del suelo en cualquier escena)", () => {
  it("en tierra, el terreno; sobre el agua, su superficie; bajo el agua, el fondo", () => {
    expect(alturaEco(mar, 10, 0, 7)).toBe(5);
    expect(alturaEco(mar, -10, 0, 1.6)).toBe(0);
    expect(alturaEco(mar, -10, 0, -10)).toBe(-30);
  });
  it("en lo alto (una nube que se pisa, un piso), lo que tiene debajo; nunca un techo sobre su cabeza", () => {
    expect(alturaEco(mar, 60, 0, 101.6)).toBe(100);
    // Bajo la nube-piso, la tierra (la nube queda encima).
    expect(alturaEco(mar, 60, 0, 6.6)).toBe(5);
  });
  it("donde no hay nada debajo (el vacío bajo el reino), no hay eco", () => {
    const vacio: Mar = { agua: () => undefined, suelo: () => -Infinity };
    expect(alturaEco(vacio, 0, 0, 10)).toBeUndefined();
    const encima: Mar = { agua: () => undefined, suelo: () => 50 };
    expect(alturaEco(encima, 0, 0, 10)).toBeUndefined();
    expect(alturaEco(encima, 0, 0, 50 - ECO_SOBRE_OJOS_M)).toBe(50);
  });
});

describe("cajasDeEco (lo construido de alrededor, con tope)", () => {
  const caja = (x: number) => ({ x0: x, x1: x + 2, y0: 0, y1: 3, z0: -1, z1: 1 });
  it("solo las que tienen piel al alcance, de la más cercana a la más lejana", () => {
    const f = cajasDeEco([caja(80), caja(10), caja(500)], { x: 0, y: 1, z: 0 }, 100);
    expect(f.map((q) => (q.tipo === "caja" ? q.x0 : NaN))).toEqual([10, 80]);
  });
  it("como mucho ECO_FORMAS_MAX (cada rayo las prueba todas)", () => {
    const muchas = Array.from({ length: 1000 }, (_, i) => caja(i * 0.1));
    expect(cajasDeEco(muchas, { x: 0, y: 1, z: 0 }, 400)).toHaveLength(ECO_FORMAS_MAX);
  });
});
