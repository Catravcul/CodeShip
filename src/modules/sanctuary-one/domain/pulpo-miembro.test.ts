import { describe, expect, it } from "vitest";
import { aprender, arbolDeTurno, DIA_BEBE, edad, enGlobo, etapa, JORNADA_PULPO, rutaGlobo, sabeTodo, siguienteLeccion, tramoPulpo, vivo, type PulpoMiembro } from "./pulpo-miembro";

const L = [{ id: "a" }, { id: "b" }, { id: "c" }];
const bebe: PulpoMiembro = { n: 1, nacido: 10.5, lecciones: [] };

describe("el pulpo gigante, miembro del santuario (Berón 2026-11-29)", () => {
  it("tiene su ciclo de vida de pulpo: bebé, joven, adulto y mayor, y crece un tercio", () => {
    expect(edad(bebe, 11)).toBeCloseTo(0.5);
    expect(etapa(bebe, 12).label).toMatch(/Bebé/);
    expect(etapa(bebe, 10.5 + 100).label).toMatch(/Joven/);
    expect(etapa(bebe, 10.5 + 320).label).toMatch(/Adulto/);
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

describe("el pulpo entra, sale y duerme en el globo (T27, Berón 2026-12-08, D5)", () => {
  const g = { x: 30, z: 20, neckTop: 64, r: 280 };
  it("duerme en el globo, no en una guarida", () => {
    for (const t of [...DIA_BEBE, ...JORNADA_PULPO].filter((q) => q.que === "dormir")) expect(t.label).toMatch(/en el globo/);
  });
  it("sabe si está dentro del globo (por encima del mar y cerca de su eje; los troncos quedan fuera)", () => {
    expect(enGlobo({ x: 30, y: 300, z: 20 }, g)).toBe(true);
    expect(enGlobo({ x: 30, y: -5, z: 20 }, g)).toBe(false);
    expect(enGlobo({ x: 360, y: 50, z: 0 }, g)).toBe(false);
  });
  it("para entrar o salir pasa por la boquilla: baja al mar bajo ella y sube por su eje (o al revés)", () => {
    const dentro = { x: 30, y: 400, z: 20 };
    const fuera = { x: -200, y: -4, z: 50 };
    const entra = rutaGlobo(fuera, dentro, g, -6);
    expect(entra[0]).toMatchObject({ x: 30, z: 20 });
    expect(entra[0]!.y).toBeLessThan(0);
    expect(entra[1]).toMatchObject({ x: 30, y: g.neckTop, z: 20 });
    expect(entra[entra.length - 1]).toEqual(dentro);
    const sale = rutaGlobo(dentro, fuera, g, -6);
    expect(sale[0]).toMatchObject({ x: 30, y: g.neckTop, z: 20 });
    expect(sale[1]!.y).toBeLessThan(0);
    expect(sale[sale.length - 1]).toEqual(fuera);
    // Outside to outside, or inside to inside: straight there.
    expect(rutaGlobo(fuera, { x: 100, y: -4, z: 0 }, g, -6)).toEqual([{ x: 100, y: -4, z: 0 }]);
  });
});
