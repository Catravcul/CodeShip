import { describe, expect, it } from "vitest";
import { CENSOS, GUARDIAS, protectores } from "./guardias";
import { CERCA_MAXIMA, MUEVE_MINIMO, revisaGuardia } from "../domain/guardia";
import { LEVELS } from "@modules/levels/data/levels";

/**
 * D166 (T124), Berón 2026-12-15: «todos los protectores hacen guardia». ONE TEST for every protector of «Personajes» of
 * every sanctuary (those to come too): it has its guard registered and, over one cycle, it moves for real, comes near all
 * it guards and goes through nothing.
 */
describe("D166: la guardia de todos los protectores", () => {
  it("cada nivel jugable tiene su censo de «Personajes» o dice que aún no lo tiene; todos los de hoy, con sus protectores", () => {
    for (const l of LEVELS) expect(l.id in CENSOS, l.id).toBe(true);
    const ids = protectores().map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(["protector:anaconda", "protector:kraken", "protector:ichthyotitan", "protector:dragon", "protector:quetzalcoatlus"]));
  });
  it("ningún protector sin su guardia registrada", () => {
    const sin = protectores().filter((p) => !GUARDIAS[p.id]).map((p) => p.id);
    expect(sin, "protectores de «Personajes» sin guardia en fauna/application/guardias.ts").toEqual([]);
  });
  for (const p of protectores()) {
    it(`${p.nombre}: en un ciclo se mueve de verdad, pasa cerca de todo lo que guarda y no atraviesa nada`, () => {
      const g = GUARDIAS[p.id]?.();
      expect(g, p.id).toBeDefined();
      if (!g) return;
      expect(g.protector).toBe(p.id);
      expect(g.guarda.length, "lo que guarda").toBeGreaterThan(0);
      expect(g.cerca).toBeLessThanOrEqual(CERCA_MAXIMA);
      const r = revisaGuardia(g);
      expect(r.recorre, "se mueve").toBeGreaterThan(MUEVE_MINIMO);
      for (const c of r.cercania) expect(c.d, `pasa cerca de ${c.id}`).toBeLessThan(g.cerca);
      expect(r.choques, "lo que atraviesa").toEqual([]);
    }, 120_000);
  }
});
