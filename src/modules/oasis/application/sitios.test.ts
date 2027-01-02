import { describe, expect, it } from "vitest";
import { COLOSALES } from "../data/oasis";
import { suelo } from "../domain/caverna";
import { puestoJefe, seco, sitiosOasis } from "./sitios";

describe("los sitios del oasis (Berón 2026-12-28)", () => {
  it("cada sitio, una vez, está dentro de la caverna o en su pared", () => {
    const s = sitiosOasis();
    expect(new Set(s.map((q) => q.id)).size).toBe(s.length);
    for (const q of s.filter((w) => w.cat !== "Edificios")) expect(suelo(q.x, q.z), q.id).toBeDefined();
  });
  it("el hombre está ante el colosal de agua y la mujer ante el de fuego, en seco y fuera de debajo de ellos", () => {
    for (const c of COLOSALES) {
      const p = puestoJefe(c.id);
      expect(seco(p.x, p.z), c.id).toBe(true);
      const d = Math.hypot(p.x - c.x, p.z - c.z);
      expect(d, c.id).toBeGreaterThan(c.alto * 0.45);
      expect(d, c.id).toBeLessThan(c.alto * 1.3);
    }
  });
});
