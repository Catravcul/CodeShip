import { describe, expect, it } from "vitest";
import { LLEGADA } from "../data/nubes-abierto";
import { Troncos, plantado } from "./plantado";
import { agua, habitatEn, hacia } from "./terreno";

describe("lo que crece en las nubes", () => {
  const ps = plantado();
  it("cada cosa está en tierra firme (los lotos, en la laguna) y el bosque es el sitio de los árboles", () => {
    for (const p of ps) {
      expect(hacia(p.x, p.z), p.porte).toBeLessThan(1);
      if (p.porte === "loto") expect(agua(p.x, p.z)).toBe(0);
      if (p.porte === "copa" || p.porte === "redonda" || p.porte === "flor") expect(agua(p.x, p.z), p.porte).toBeUndefined();
    }
    const gigantes = ps.filter((p) => p.porte === "copa" && p.t > 30);
    expect(gigantes.length).toBeGreaterThan(150);
    expect(gigantes.every((p) => habitatEn(p.x, p.z) === "bosque")).toBe(true);
    for (const q of ["flor", "mata", "roca", "cristal", "loto"] as const) expect(ps.some((p) => p.porte === q), q).toBe(true);
    // What a phone has to draw.
    expect(ps.length).toBeLessThan(5500);
  });
  it("un tronco para el paso hasta donde se abre, y una roca, hasta lo alto; donde se llega no hay nada", () => {
    const t = new Troncos(ps);
    const a = ps.find((p) => p.porte === "copa")!;
    expect(t.cima(a.x, a.z)! - a.y).toBeGreaterThanOrEqual(a.t * 0.6 - 1e-6);
    expect(t.cima(a.x, a.z)! - a.y).toBeLessThan(a.t + 5);
    expect(t.cima(LLEGADA.x, LLEGADA.z)).toBeUndefined();
  });
});
