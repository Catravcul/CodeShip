import { describe, expect, it } from "vitest";
import { SANTUARIOS_GUERRA } from "./santuarios-guerra";
import { TITANES, titan, titanDe } from "./titanes";

describe("los titanes (Berón 2026-12-31)", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: tiene el suyo, de un mundo real con sus fuentes, con su modelo", async (escenario) => {
    const t = titanDe(escenario)!;
    expect(t.id).toBe(`titan-${escenario}`);
    expect(titan(t.id)).toBe(t);
    expect(t.rasgos.length).toBeGreaterThanOrEqual(2);
    for (const r of t.rasgos) expect(r.fuente, r.rasgo).toMatch(/https:\/\//);
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    expect(existsSync(`public/modelos/guerra/${t.id}.glb.gz`)).toBe(true);
  });
  it("ni su id ni su mundo se repiten", () => {
    expect(new Set(TITANES.map((t) => t.id)).size).toBe(TITANES.length);
    expect(new Set(TITANES.map((t) => t.astro)).size).toBe(TITANES.length);
  });
});
