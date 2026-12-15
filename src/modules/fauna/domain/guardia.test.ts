import { describe, expect, it } from "vitest";
import { revisaGuardia, type Guardia } from "./guardia";

/** A guard going round a circle of radius 1000 in 100 s, a ball of 50 m; a post at the middle, a rock on its way. */
const ronda = (roca: boolean): Guardia => ({
  protector: "protector:prueba",
  donde: "el poste",
  cicloS: 100,
  cuerpo: (t) => [{ x: 1000 * Math.cos((2 * Math.PI * t) / 100), y: 0, z: 1000 * Math.sin((2 * Math.PI * t) / 100), r: 50 }],
  guarda: [{ id: "poste", c: { x: 0, y: 0, z: 0 }, r: 10 }],
  cerca: 1000,
  choca: (b) => (roca && Math.hypot(b.x + 1000, b.z) < 80 + b.r ? "roca" : undefined),
});

describe("D166: la revisión de una guardia", () => {
  it("cuánto recorre, lo cerca que pasa de lo que guarda y lo que atraviesa", () => {
    const r = revisaGuardia(ronda(false));
    expect(r.recorre).toBeCloseTo(2000, -1);
    expect(r.cercania.map((q) => q.id)).toEqual(["poste"]);
    expect(r.cercania[0]!.d).toBeCloseTo(1000 - 50 - 10, 6);
    expect(r.choques).toEqual([]);
    const c = revisaGuardia(ronda(true));
    expect(c.choques.length).toBeGreaterThan(0);
    expect(c.choques[0]!.que).toBe("roca");
  });
});
