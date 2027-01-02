import { describe, expect, it } from "vitest";
import { LLEGADA } from "../data/nubes-abierto";
import { ES, Troncos, adulta, plantado, type Porte } from "./plantado";
import { agua, habitatEn, hacia } from "./terreno";

describe("lo que crece en las nubes", () => {
  const ps = plantado();
  it("cada cosa está en tierra firme (los lotos, en la laguna) y el bosque es el sitio de los árboles", () => {
    for (const p of ps) {
      expect(hacia(p.x, p.z), p.porte).toBeLessThan(1);
      if (p.porte === "loto") expect(agua(p.x, p.z)).toBe(0);
      if (p.porte === "helecho" || p.porte === "torre" || p.porte === "pina" || p.porte === "brote") expect(agua(p.x, p.z), p.porte).toBeUndefined();
    }
    const gigantes = ps.filter((p) => p.porte === "helecho" && p.t > 22);
    expect(gigantes.length).toBeGreaterThan(150);
    expect(gigantes.every((p) => habitatEn(p.x, p.z) === "bosque")).toBe(true);
    for (const q of ["torre", "cola", "pina", "brote", "mata", "roca", "cristal", "loto"] as const) expect(ps.some((p) => p.porte === q), q).toBe(true);
    // Where the plate draws them: the horsetails by the water, the cones on the open ground, the rolled fronds in the forest.
    const en = (q: string, h: string): number => ps.filter((p) => p.porte === q && habitatEn(p.x, p.z) === h).length / ps.filter((p) => p.porte === q).length;
    expect(en("cola", "humedal")).toBeGreaterThan(0.4);
    expect(en("pina", "pradera")).toBeGreaterThan(0.5);
    expect(en("brote", "bosque")).toBeGreaterThan(0.85);
    // What a phone has to draw.
    expect(ps.length).toBeLessThan(7500);
  });
  it("las plantas del Carbonífero, al doble de su tamaño real (Berón 2027-01-01): las adultas llegan a él", () => {
    for (const q of Object.keys(ES) as Porte[]) expect(Math.max(...ps.filter((p) => p.porte === q).map((p) => p.t)), q).toBeGreaterThanOrEqual(adulta(q));
  });
  it("un tronco para el paso hasta donde se abre, y una roca, hasta lo alto; donde se llega no hay nada", () => {
    const t = new Troncos(ps);
    const a = ps.find((p) => p.porte === "helecho")!;
    expect(t.cima(a.x, a.z)! - a.y).toBeGreaterThanOrEqual(a.t * 0.6 - 1e-6);
    expect(t.cima(a.x, a.z)! - a.y).toBeLessThan(a.t + 5);
    expect(t.cima(LLEGADA.x, LLEGADA.z)).toBeUndefined();
  });
});
