import { describe, expect, it } from "vitest";
import { nivel } from "../data/ejercito";
import { QUIMERA, QUIMERAS, especiesDe, quimeraDe } from "../data/quimeras";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";

describe("las quimeras (Berón 2026-12-28)", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: tiene la suya, mezcla de sus propios animales, con su modelo", async (escenario) => {
    const q = quimeraDe(escenario)!;
    expect(q.mezcla.length).toBeGreaterThanOrEqual(3);
    const hay = especiesDe(escenario);
    for (const m of q.mezcla) expect(hay, `${q.id}: ${m.especie}`).toContain(m.especie);
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    expect(existsSync(`public/modelos/guerra/${q.id}.glb.gz`)).toBe(true);
  });
  it("sus ids no se repiten", () => expect(new Set(QUIMERAS.map((q) => q.id)).size).toBe(QUIMERAS.length));
  it("es de nivel 3, como una insignia", () => {
    expect(QUIMERA.nivel).toBe(3);
    expect(QUIMERA.energia).toBe(nivel(3).energia);
  });
});
