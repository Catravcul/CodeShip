import { describe, expect, it } from "vitest";
import { ADULTO_M, advance, cerdoAt, ESCALA, GESTACION_DIAS, largoFeto, LIFE, nextIn, RECIEN_NACIDO_M, sacoSolid, SACO, STAGES } from "./cerdo";

describe("el cerdo gigante desde el embrión (T63, D67)", () => {
  it("su gestación real: 114 días, sus estadios en orden y el parto al final", () => {
    expect(GESTACION_DIAS).toBe(114);
    for (let i = 1; i < STAGES.length; i++) expect(STAGES[i]!.at).toBeGreaterThan(STAGES[i - 1]!.at);
    expect(STAGES.find((s) => s.at === 1)!.label).toMatch(/Parto/);
  });

  it("nada encoge: el feto crece cada día hasta el tamaño del recién nacido; antes del día 18 no hay cuerpo", () => {
    expect(largoFeto(10)).toBe(0);
    let prev = 0;
    for (let d = 18; d <= 114; d++) {
      const l = largoFeto(d);
      expect(l).toBeGreaterThanOrEqual(prev);
      prev = l;
    }
    expect(prev).toBe(1);
  });

  it("cabe en su bolsa: el recién nacido, enroscado, es más corto que la bolsa", () => {
    expect(RECIEN_NACIDO_M).toBeLessThan(SACO.largo);
    expect(ADULTO_M).toBeCloseTo(1.6 * ESCALA, 6);
  });

  it("cada cambio es continuo: ningún salto entre dos instantes cercanos", () => {
    for (let x = 0; x < LIFE.gone; x += 0.001) {
      const a = cerdoAt(x);
      const b = cerdoAt(x + 0.001);
      for (const key of ["largo", "blasto", "palido", "curl", "saco", "sale"] as const) expect(Math.abs(b[key] - a[key]), `${key} en ${x}`).toBeLessThan(0.12);
    }
  });

  it("la bolsa es sólida solo entera; el nido queda vacío una hora real y luego vuelve a empezar", () => {
    expect(sacoSolid(0.5)).toBe(true);
    expect(sacoSolid(1.005)).toBe(false);
    expect(nextIn(0.5, 3)).toBeUndefined();
    expect(nextIn(LIFE.gone, 3)).toBeCloseTo(3600, 0);
    let kk: number = LIFE.gone;
    for (let t = 0; t < 3601; t += 1) kk = advance(kk, 1, 3);
    expect(kk).toBeLessThan(0.01);
  });
});
