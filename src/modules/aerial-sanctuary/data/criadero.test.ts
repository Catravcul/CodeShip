import { describe, expect, it } from "vitest";
import { ATTRACTANTS, CRIADERO } from "./criadero";
import { INSECT_SCALE, airBiome, type AnimalSpec } from "./bioma";
import { model } from "@modules/sanctuary-one/data/catalog";

describe("el criadero: el piso de cría del santuario 1 adaptado a los insectos gigantes (Berón 2026-11-28)", () => {
  it("cada pieza del santuario 1 tiene su pareja en el catálogo compartido, y los gigantes que llegan van ×400", () => {
    for (const [from, to] of Object.entries(CRIADERO.swaps)) {
      expect(model(from), from).toBeDefined();
      expect(model(to), to).toBeDefined();
    }
    const spec = (id: string) => airBiome(4).species.find((s) => s.id === id) as AnimalSpec;
    for (const to of Object.values(CRIADERO.swaps)) {
      const s = spec(to);
      if (!s) continue;
      const d = model(to);
      expect(d.size.z, to).toBeCloseTo(s.size.z * INSECT_SCALE.value, 1);
      expect(d.size.x, to).toBeCloseTo(s.size.x * INSECT_SCALE.value, 1);
    }
  });

  it("cada insecto de la nave tiene lo que lo atrae (néctar, miel, fruta…), con fuente", () => {
    for (const s of airBiome(4).species) if (s.kind === "animal") expect(ATTRACTANTS.value[s.id], s.id).toMatch(/\w/);
    expect(ATTRACTANTS.reality).toBe("real");
    expect(ATTRACTANTS.source).toMatch(/wikipedia/i);
  });
});
