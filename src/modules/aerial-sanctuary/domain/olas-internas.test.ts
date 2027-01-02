import { describe, expect, it } from "vitest";
import { CAPAS_OLAS, OLAS_INTERNAS, alturaCapa } from "./olas-internas";
import { TECHO_FONDO_M } from "../application/nado-fondo";

/** J1 (T132, D170): las olas internas, capas de partículas que suben y bajan en el límite entre aguas de distinta densidad. */
describe("J1: las olas internas", () => {
  it("reales y con fuente; de abajo arriba, bajo el techo de la escena y sin cruzarse", () => {
    expect(OLAS_INTERNAS.reality).toBe("real");
    expect(OLAS_INTERNAS.source).toMatch(/van Haren 2020/);
    let techo = 0;
    for (const c of CAPAS_OLAS) {
      expect(c.source.length, c.id).toBeGreaterThan(20);
      expect(c.alturaM - c.amplitudM, c.id).toBeGreaterThan(techo);
      techo = c.alturaM + c.amplitudM;
    }
    expect(techo).toBeLessThan(TECHO_FONDO_M);
  });

  it("cada capa sube y baja su amplitud, y vuelve igual tras su periodo (de verdad, una o dos horas)", () => {
    for (const c of CAPAS_OLAS) {
      let lo = Infinity;
      let hi = -Infinity;
      for (let t = 0; t < c.periodoS; t += 0.5) {
        const y = alturaCapa(c, 30, -20, t);
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
        expect(Math.abs(y - c.alturaM)).toBeLessThanOrEqual(c.amplitudM + 1e-9);
      }
      expect(hi - lo, c.id).toBeGreaterThan(c.amplitudM);
      expect(alturaCapa(c, 30, -20, 7 + c.periodoS)).toBeCloseTo(alturaCapa(c, 30, -20, 7));
      const realMin = (c.periodoS * OLAS_INTERNAS.rapidez) / 60;
      expect(realMin).toBeGreaterThanOrEqual(30);
      expect(realMin).toBeLessThanOrEqual(180);
    }
  });

  it("es una ola que avanza: en un instante la capa no está a la misma altura en todas partes", () => {
    for (const c of CAPAS_OLAS) {
      const ys = [0, 50, 100, 150].map((x) => alturaCapa(c, x, 0, 3));
      expect(Math.max(...ys) - Math.min(...ys), c.id).toBeGreaterThan(c.amplitudM * 0.5);
    }
  });
});
