import { describe, expect, it } from "vitest";
import { aprender, arbolDeTurno, edad, etapa, sabeTodo, siguienteLeccion, tamano, tramoPulpo, vivo, type PulpoMiembro } from "./pulpo-miembro";

const L = [{ id: "a" }, { id: "b" }, { id: "c" }];
const bebe: PulpoMiembro = { n: 1, nacido: 10.5, lecciones: [] };

describe("el pulpo gigante, miembro del santuario (Berón 2026-11-29)", () => {
  it("tiene su ciclo de vida de pulpo: bebé, joven, adulto y mayor, y crece un tercio", () => {
    expect(edad(bebe, 11)).toBeCloseTo(0.5);
    expect(etapa(bebe, 12).label).toMatch(/Bebé/);
    expect(etapa(bebe, 10.5 + 100).label).toMatch(/Joven/);
    expect(etapa(bebe, 10.5 + 320).label).toMatch(/Adulto/);
    expect(tamano(bebe, 10.5)).toBe(1);
    expect(tamano(bebe, 10.5 + 400)).toBeCloseTo(4 / 3);
    expect(vivo(bebe, 10.5 + 600)).toBe(false);
  });
  it("aprende como un bebé, lección a lección y en orden", () => {
    expect(siguienteLeccion(bebe, L)?.id).toBe("a");
    expect(aprender(bebe, L, "b")).toBe(bebe);
    let p = aprender(bebe, L, "a");
    p = aprender(p, L, "b");
    expect(siguienteLeccion(p, L)?.id).toBe("c");
    expect(sabeTodo(aprender(p, L, "c"), L)).toBe(true);
  });
  it("mientras aprende, su día es de bebé; cuando sabe todo, su propia jornada", () => {
    expect(tramoPulpo(bebe, L, 10).que).toBe("aprender");
    const sabio = { ...bebe, lecciones: ["a", "b", "c"] };
    expect(tramoPulpo(sabio, L, 7).que).toBe("guardia");
    expect(tramoPulpo(sabio, L, 10).que).toBe("alimentar");
    expect(tramoPulpo(sabio, L, 14).que).toBe("revisar");
    expect(tramoPulpo(sabio, L, 22).que).toBe("dormir");
    // The four hours of checking shared among the trees.
    expect([13, 14, 15, 16.9].map((h) => arbolDeTurno(h, 4))).toEqual([0, 1, 2, 3]);
  });
});
