import { describe, expect, it } from "vitest";
import { huellaDeSuCaja, patronDe, planoDe, planoDeNodo, planoEnCaja, planoGenerico } from "./plano";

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

/** A6 (Berón 2026-12-15): los planos también en el mapa grande, sobre la lista, cada uno en la planta de su sitio. */
describe("planoEnCaja", () => {
  const n = { centre: { x: 10, y: 3, z: -4 }, half: { x: 6, y: 1, z: 2 } };
  it("el suelo ocupa la planta de la caja, en su suelo, y lo de dentro queda dentro", () => {
    const f = planoEnCaja({ ...n, category: "Estudio y ciencia", label: "Aula" });
    const [suelo, ...resto] = f;
    expect(suelo!.tipo).toBe("suelo");
    expect(suelo!.y).toBe(2);
    const xs = suelo!.puntos.map((q) => q.x);
    const zs = suelo!.puntos.map((q) => q.z);
    expect(Math.min(...xs)).toBeCloseTo(4);
    expect(Math.max(...xs)).toBeCloseTo(16);
    expect(Math.min(...zs)).toBeCloseTo(-6);
    expect(Math.max(...zs)).toBeCloseTo(-2);
    expect(resto.length).toBeGreaterThan(2);
    for (const r of resto)
      for (const q of r.puntos) {
        expect(q.x).toBeGreaterThanOrEqual(4 - 1e-9);
        expect(q.x).toBeLessThanOrEqual(16 + 1e-9);
        expect(q.z).toBeGreaterThanOrEqual(-6 - 1e-9);
        expect(q.z).toBeLessThanOrEqual(-2 + 1e-9);
      }
  });
  it("una cosa de sus datos va en su sitio de la caja; lo redondo, como contorno", () => {
    const huella = { x0: 4, x1: 16, z0: -6, z1: -2 };
    const agua = planoEnCaja({ ...n, label: "Sala" }, { huella, cosas: [{ x: 7, z: -5, w: 2, d: 1, tipo: "agua", redonda: true }] })[1]!;
    expect(agua.puntos.length).toBe(16);
    const cx = agua.puntos.reduce((s, q) => s + q.x, 0) / 16;
    const cz = agua.puntos.reduce((s, q) => s + q.z, 0) / 16;
    expect(cx).toBeCloseTo(7);
    expect(cz).toBeCloseTo(-5);
  });
  it("un rincón con el plano de su sala (o de su cuenca) lleva el genérico a la medida de su caja, nunca la sala encogida", () => {
    for (const half of [{ x: 0.5, y: 0.5, z: 0.5 }, { x: 3, y: 1, z: 3 }]) {
      const m = { centre: { x: 0, y: 0, z: 0 }, half, label: "Máquina", category: "Producción y talleres" };
      const huella = { x0: -5, x1: 5, z0: -5, z1: 5 };
      const f = planoEnCaja(m, { huella, cosas: [{ x: 0, z: 0, w: 1, d: 1, tipo: "marca" }] });
      expect(f.some((q) => q.tipo === "marca")).toBe(false);
      expect(Math.max(...f[0]!.puntos.map((q) => q.x))).toBeCloseTo(half.x);
    }
  });
  it("la huella de su caja se reconoce aunque esté en otro marco (la planta nuclear)", () => {
    expect(huellaDeSuCaja({ half: { x: 10, y: 1, z: 5 } }, { x0: 500, x1: 520, z0: -3, z1: 7.5 })).toBe(true);
    expect(huellaDeSuCaja({ half: { x: 3, y: 1, z: 3 } }, { x0: 0, x1: 10, z0: 0, z1: 10 })).toBe(false);
});
});
