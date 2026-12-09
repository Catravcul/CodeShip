import { describe, expect, it } from "vitest";
import { aprender, arbolDeTurno, DIA_BEBE, edad, enGlobo, ENVOLTURA, ENVOLTURA_CHORRO, etapa, hondo, inclinacion, JORNADA_PULPO, meta, rutaGlobo, sabeTodo, siguienteLeccion, tramoPulpo, vivo, type PulpoMiembro } from "./pulpo-miembro";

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

describe("el pulpo entra, sale y duerme en el globo, entero bajo el agua (T27, D5; T39, D25 y D27)", () => {
  const g = { x: 30, z: 20, r: 280, abajo: -305 };
  it("solo va al globo a dormir (D27), no a una guarida", () => {
    for (const t of [...DIA_BEBE, ...JORNADA_PULPO].filter((q) => q.que === "dormir")) expect(t.label).toMatch(/en el globo/);
    for (const t of [...DIA_BEBE, ...JORNADA_PULPO].filter((q) => q.que !== "dormir")) expect(t.label).not.toMatch(/en el globo/);
  });
  it("sabe si está dentro del globo (por encima del mar y cerca de su eje; los troncos quedan fuera)", () => {
    expect(enGlobo({ x: 30, y: 300, z: 20 }, g)).toBe(true);
    expect(enGlobo({ x: 30, y: -5, z: 20 }, g)).toBe(false);
    expect(enGlobo({ x: 360, y: 50, z: 0 }, g)).toBe(false);
  });
  it("entra y sale por el eje de la boquilla, en vertical, desde lo hondo bajo ella (donde puede girar sin asomar)", () => {
    const cama = { x: 30, y: 580, z: 20 };
    const fuera = { x: -200, y: -233, z: 50 };
    const entra = rutaGlobo(fuera, cama, g);
    expect(entra).toEqual([{ x: 30, y: -305, z: 20 }, cama]);
    const sale = rutaGlobo(cama, fuera, g);
    expect(sale).toEqual([{ x: 30, y: -305, z: 20 }, fuera]);
    // Already on the axis under the nozzle (at the bottom, or on its way up): straight up.
    expect(rutaGlobo({ x: 30, y: -300, z: 20 }, cama, g)).toEqual([cama]);
    // Outside to outside, or inside to inside: straight there.
    expect(rutaGlobo(fuera, { x: 100, y: -233, z: 0 }, g)).toEqual([{ x: 100, y: -233, z: 0 }]);
  });
  it("lo hondo es lo bastante hondo: su manto (y su grosor) nunca asoma al girar allí", () => {
    const ml = 160;
    expect(-0.25 - hondo(ml, -0.25)).toBeGreaterThan((ENVOLTURA_CHORRO.delante + ENVOLTURA_CHORRO.r) * ml);
  });
  it("nada con el manto por delante pero nunca cabeza abajo: los brazos, detrás, nunca quedan por encima de la boca", () => {
    expect(inclinacion(0, 10, 0)).toBe(0);
    // Sinking it goes upright too (arms first, gathered): it never turns over in the globe's narrow column.
    expect(inclinacion(0, -10, 0)).toBe(0);
    expect(inclinacion(10, 0, 0)).toBeCloseTo(Math.PI / 2);
    expect(inclinacion(10, -3, 0)).toBeCloseTo(Math.PI / 2);
    expect(inclinacion(10, 3, 0)).toBeLessThan(Math.PI / 2);
    // Already head down (the newborn diving out of the nozzle, mantle first), straight down it goes on so; it turns deep.
    expect(inclinacion(0, -10, 0, Math.PI)).toBe(Math.PI);
    expect(inclinacion(0, 10, 0, Math.PI)).toBe(0);
    expect(inclinacion(10, 0, 0, Math.PI)).toBeCloseTo(Math.PI / 2);
    for (let a = 0; a < Math.PI * 2; a += 0.1) {
      const p = inclinacion(Math.cos(a), Math.sin(a), 0.3);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(Math.PI / 2 + 1e-9);
    }
  });
  it("su cuerpo, de pie, cabe en una columna de 0,5 mantos de radio a chorro, y dormido enroscado en una bola de ~0,7 mantos de radio bajo la boca (T40)", () => {
    const ancho = (y: number) => Math.max(...ENVOLTURA.filter((b) => y >= b.desde && y <= b.hasta).map((b) => b.r));
    expect(ancho(0.5)).toBeLessThanOrEqual(0.5);
    expect(ancho(1.3)).toBeLessThanOrEqual(0.5);
    expect(ancho(-0.5)).toBeGreaterThan(0.7);
    expect(ancho(-0.5)).toBeLessThan(0.9);
    // Rolling up from the tips, its arms stay near the axis low down (the nozzle), wider only near its mouth.
    expect(ancho(-2.5)).toBeLessThan(0.55);
    expect(Math.min(...ENVOLTURA.map((b) => b.desde))).toBeLessThanOrEqual(-ENVOLTURA_CHORRO.detras);
    expect(Math.max(...ENVOLTURA.map((b) => b.hasta))).toBeGreaterThanOrEqual(ENVOLTURA_CHORRO.delante);
  });
  it("espera bajo la boquilla mientras el globo no está libre (la anaconda saca la cabeza, D27)", () => {
    const cama = { x: 30, y: 580, z: 20 };
    const ruta = rutaGlobo({ x: -200, y: -233, z: 50 }, cama, g);
    expect(meta(ruta, g, true)).toEqual(ruta[0]);
    expect(meta(ruta.slice(1), g, true)).toEqual(cama);
    expect(meta(ruta.slice(1), g, false)).toEqual({ x: 30, y: -305, z: 20 });
    // Leaving, it never waits.
    expect(meta(rutaGlobo(cama, { x: -200, y: -233, z: 50 }, g), g, false)).toEqual({ x: 30, y: -305, z: 20 });
  });
});
