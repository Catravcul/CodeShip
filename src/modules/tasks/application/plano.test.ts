import { describe, expect, it } from "vitest";
import { patronDe, planoDe, planoDeNodo, planoGenerico } from "./plano";

/** H7 (Berón 2026-12-15): el plano de cada lugar del Mapa, de sus datos o de su categoría, nunca vacío. */
describe("planoDe", () => {
  it("cabe la huella entera en el cuadrado sin deformarla y pone cada cosa en su sitio", () => {
    const f = planoDe({ x0: 0, x1: 40, z0: 0, z1: 20 }, [{ x: 10, z: 5, w: 4, d: 2, tipo: "mueble" }]);
    const [suelo, mesa] = f;
    expect(suelo!.tipo).toBe("suelo");
    expect(suelo!.w / suelo!.h).toBeCloseTo(2);
    expect(suelo!.x).toBeGreaterThanOrEqual(0);
    expect(suelo!.x + suelo!.w).toBeLessThanOrEqual(1);
    // 1/4 a lo ancho, 1/4 a lo hondo de la huella.
    expect(mesa!.x + mesa!.w / 2).toBeCloseTo(suelo!.x + suelo!.w / 4);
    expect(mesa!.y + mesa!.h / 2).toBeCloseTo(suelo!.y + suelo!.h / 4);
    expect(mesa!.w / suelo!.w).toBeCloseTo(0.1);
  });
  it("una cosa fuera de la huella queda en su borde, y una diminuta se ve", () => {
    const [suelo, a, b] = planoDe({ x0: 0, x1: 100, z0: 0, z1: 100 }, [
      { x: 150, z: 50, w: 2, d: 2, tipo: "maquina" },
      { x: 50, z: 50, w: 0.1, d: 0.1, tipo: "columna" },
    ]);
    expect(a!.x + a!.w).toBeCloseTo(suelo!.x + suelo!.w);
    expect(b!.w).toBeGreaterThan(0.03);
  });
});

describe("planoDeNodo", () => {
  it("sin datos: el plano genérico de su categoría, con algo dentro", () => {
    for (const category of ["Autocuidado", "Estudio y ciencia", "Producción y talleres", "Lanzamiento y fábrica", "Criaturas", "Exterior", "Planta nuclear", "Fondo de la fosa", undefined]) {
      const p = planoDeNodo({ category, label: "Sitio", half: { x: 10, y: 2, z: 5 } });
      expect(p.generico).toBe(true);
      expect(p.formas.length).toBeGreaterThan(2);
      expect(p.formas[0]!.w / p.formas[0]!.h).toBeCloseTo(2);
    }
  });
  it("con huella pero sin cosas: la huella real y el patrón encima", () => {
    const p = planoDeNodo({ category: "Criaturas", label: "Nido", half: { x: 1, y: 1, z: 1 } }, { huella: { x0: 0, x1: 30, z0: 0, z1: 10, redonda: true }, cosas: [] });
    expect(p.generico).toBe(true);
    expect(p.formas[0]!.redonda).toBe(true);
    expect(p.formas[0]!.w / p.formas[0]!.h).toBeCloseTo(3);
  });
  it("con cosas: de sus datos", () => {
    const p = planoDeNodo({ label: "Sala", half: { x: 1, y: 1, z: 1 } }, { huella: { x0: 0, x1: 10, z0: 0, z1: 10 }, cosas: [{ x: 5, z: 5, w: 1, d: 1, tipo: "maquina" }] });
    expect(p.generico).toBe(false);
    expect(p.formas).toHaveLength(2);
  });
  it("el patrón sale de la categoría o del nombre", () => {
    expect(patronDe("Planta nuclear")).toBe("nuclear");
    expect(patronDe("Criaturas", "El dragón")).toBe("criatura");
    expect(patronDe("", "Piso 3 del molino")).toBe("piso");
    expect(planoGenerico("Exterior", "", 1)[0]!.redonda).toBe(true);
  });
});
