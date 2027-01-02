import { describe, expect, it } from "vitest";
import { GRANJA_EN, MEDIDAS_GRANJA, RASGOS_GRANJA, SOLIDOS_GRANJA, enEscena, solidosGranja } from "./granja-ecologica";

describe("la granja ecológica (Berón 2026-12-18, su lámina)", () => {
  it("tiene las medidas de la lámina y sus cinco rasgos, cada uno con su sitio", () => {
    expect(MEDIDAS_GRANJA).toEqual({ ladoM: 20, altoM: 12 });
    expect(RASGOS_GRANJA.map((r) => r.id)).toEqual(["cultivos", "riego", "solar", "huerto-vertical", "reciclaje"]);
    for (const r of RASGOS_GRANJA) expect(r.donde.length).toBeGreaterThan(10);
  });

  it("su frente (el -y del plano) mira a la torre, al este de la plaza", () => {
    const centro = enEscena(0, 0, GRANJA_EN);
    const frente = enEscena(0, -10, GRANJA_EN);
    expect(centro.x).toBeCloseTo(GRANJA_EN.x);
    expect(centro.z).toBeCloseTo(GRANJA_EN.z);
    expect(frente.x - centro.x).toBeCloseTo(10);
    expect(frente.z - centro.z).toBeCloseTo(0);
  });

  it("sus sólidos quedan dentro de su parcela de 20 × 20 m, ya girados", () => {
    const { rects, circs } = solidosGranja();
    expect(rects).toHaveLength(SOLIDOS_GRANJA.rects.length);
    expect(circs).toHaveLength(SOLIDOS_GRANJA.circs.length);
    const m = MEDIDAS_GRANJA.ladoM / 2 + 0.6;
    for (const r of rects) {
      expect(r.x0).toBeLessThan(r.x1);
      expect(r.z0).toBeLessThan(r.z1);
      for (const v of [r.x0 - GRANJA_EN.x, r.x1 - GRANJA_EN.x, r.z0 - GRANJA_EN.z, r.z1 - GRANJA_EN.z]) expect(Math.abs(v)).toBeLessThanOrEqual(m);
    }
    // The terrace at the back (+y of the plan) ends up west of the farm's centre, away from the tower.
    expect(rects[0]!.x1).toBeCloseTo(GRANJA_EN.x - 2.4);
    expect(rects[0]!.x0).toBeCloseTo(GRANJA_EN.x - 9.7);
  });

  it("deja libre el camino de la puerta: del borde del frente a la escalera de la casa", () => {
    const { rects, circs } = solidosGranja();
    for (let by = -9.8; by < -3.6; by += 0.2) {
      const p = enEscena(-1.0, by, GRANJA_EN);
      for (const r of rects) expect(p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1, `y=${by.toFixed(1)}`).toBe(false);
      // The well in the plaza's middle is the one thing on the path's line: it is walked round.
      for (const c of circs) if (c.r > 0.7) expect(Math.hypot(p.x - c.x, p.z - c.z), `y=${by.toFixed(1)}`).toBeGreaterThan(c.r);
    }
  });
});
