import { describe, expect, it } from "vitest";
import { radioNunca, dentroDelTope, empujeBorde, nivelBorde, radial, radioTope, radioTorbellinos, torbellinosCerca, alcanceBorde, type LimiteNatural } from "./limite-escalonado";

/**
 * O7b (Berón 2026-12-16: «cada sanctuary debe tener su protección natural/artificial… van en escalada»; los sistemas,
 * compartidos entre niveles): el límite escalonado del fondo, común a todos: sin techo (de lado solo) y en forma de
 * cuadrado de esquinas redondas para las áreas cuadradas (la sabana).
 */
const base: LimiteNatural = { centro: { x: 100, z: -50 }, radioCalma: 1000, bandaAviso: 200, empujeAvisoMs: 0.5, bandaLateral: 400, techoCalma: Infinity, bandaTecho: 0, empujeTopeMs: 80, giro: 0.3, pasoTorbellino: 100, anchoTorbellino: 20 };

describe("O7b: el límite escalonado, común a todas las protecciones", () => {
  it("sin techo: a cualquier altura, solo de lado; nada de NaN", () => {
    for (const y of [-5000, 0, 1e6]) {
      expect(empujeBorde(base, 100, y, -50)).toEqual({ x: 0, y: 0, z: 0 });
      const e = empujeBorde(base, 100 + radioTorbellinos(base) + 100, y, -50);
      expect(e.y).toBe(0);
      expect(e.x).toBeLessThan(0);
      expect(Number.isFinite(e.x) && Number.isFinite(e.z)).toBe(true);
      expect(dentroDelTope(base, 0, y, 0).y).toBe(y);
    }
    expect(alcanceBorde(base, 3).techo).toBe(Infinity);
  });

  it("en escalada a cualquier altura: calma, aviso, empuja, devuelve", () => {
    const en = (d: number) => nivelBorde(base, 100 + d, 9000, -50);
    expect([en(900), en(1100), en(1250), en(1500)]).toEqual([0, 1, 2, 3]);
  });

  it("cuadrado de esquinas redondas (forma 6): las esquinas caben (más lejos que el círculo) y la corriente sigue la normal del lado", () => {
    const Q: LimiteNatural = { ...base, centro: { x: 0, z: 0 }, forma: 6 };
    // On the axes, as the circle.
    expect(radial(Q, 1000, 0).r).toBeCloseTo(1000, 6);
    // At 45°, the circle's 1000 m is well inside: the corner reaches out to ~1 000 / 2^(1/6) per axis.
    const d = 1000 / 2 ** (1 / 6);
    expect(radial(Q, d, d).r).toBeCloseTo(1000, 3);
    expect(Math.hypot(d, d)).toBeGreaterThan(1200);
    // Out on a side (x large, z small): pushed straight back along x.
    const e = empujeBorde(Q, 1300, 0, 200);
    expect(e.x).toBeLessThan(0);
    // Only the eddy's sideways drag (giro × the push) across it.
    expect(Math.abs(e.z)).toBeLessThan((Q.giro + 0.05) * Math.abs(e.x));
    // The top: inside its contour, wherever.
    for (const [x, z] of [[5000, 0], [3000, 3000], [-4000, 1000]] as const) {
      const q = dentroDelTope(Q, x, 0, z);
      expect(radial(Q, q.x, q.z).r).toBeCloseTo(radioNunca(Q), 3);
    }
    // Its columns stand on its contour.
    const cs = torbellinosCerca(Q, d * 1.25, d * 1.25, 400);
    expect(cs.length).toBeGreaterThan(0);
    for (const c of cs) expect([Q.radioCalma + 0.5 * Q.bandaAviso, radioTorbellinos(Q) + 0.1 * Q.bandaLateral, radioTorbellinos(Q) + 0.4 * Q.bandaLateral].some((R) => Math.abs(radial(Q, c.x, c.z).r - R) < 1e-6)).toBe(true);
  });
});
