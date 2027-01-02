import { describe, expect, it } from "vitest";
import { SECCIONES, HISTERESIS_M, seccionAhora, seccionDe, ventana } from "./secciones";
import { FAUNA_SELVA, SELVA } from "../data/mamiraua";

describe("la selva por compartimentos", () => {
  it("seis secciones de puntos reales, cada una con su fuente y su fauna de la selva", () => {
    expect(SECCIONES.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(FAUNA_SELVA.map((f) => f.id));
    for (const s of SECCIONES) {
      expect(s.fuente.length, s.id).toBeGreaterThan(10);
      expect(s.fauna.length, s.id).toBeGreaterThan(1);
      for (const f of s.fauna) expect(ids.has(f), `${s.id}: ${f}`).toBe(true);
    }
    // Every species of the selva lives in some section.
    for (const f of FAUNA_SELVA) expect(SECCIONES.some((s) => s.fauna.includes(f.id)), f.id).toBe(true);
  });

  it("cada sección dibuja mucho menos que la selva entera, y su ventana contiene su punto", () => {
    const todo = (2 * SELVA.medio) ** 2;
    for (const s of SECCIONES) {
      const v = ventana(s);
      expect((v.x1 - v.x0) * (v.z1 - v.z0), s.id).toBeLessThan(todo * 0.6);
      expect(s.x >= v.x0 && s.x <= v.x1 && s.z >= v.z0 && s.z <= v.z1, s.id).toBe(true);
    }
  });

  it("pasar el límite cambia de sección, pero quedarse en la raya no parpadea", () => {
    const a = SECCIONES.find((s) => s.id === "lago")!;
    const b = SECCIONES.find((s) => s.id === "chavascal")!;
    const mx = (a.x + b.x) / 2;
    const mz = (a.z + b.z) / 2;
    expect(seccionAhora(a, mx, mz)).toBe(a);
    expect(seccionAhora(a, b.x, b.z)).toBe(b);
    expect(HISTERESIS_M).toBeGreaterThan(0);
    expect(seccionDe(b.x, b.z)).toBe(b);
  });
});
