import { describe, expect, it } from "vitest";
import { ABOMINACIONES, abominacion, abominacionDe } from "./abominaciones";
import { especiesDe } from "./quimeras";
import { SANTUARIOS_GUERRA } from "./santuarios-guerra";

describe("las abominaciones (Berón 2026-12-30)", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: tiene la suya, mezcla de su fauna y de su flora", (escenario) => {
    const a = abominacionDe(escenario)!;
    expect(a.id).toBe(`abominacion-${escenario}`);
    expect(abominacion(a.id)).toBe(a);
    const de = (reino: string) => a.mezcla.filter((m) => m.reino === reino);
    expect(de("fauna").length).toBeGreaterThanOrEqual(2);
    expect(de("flora").length).toBeGreaterThanOrEqual(2);
    const hay = especiesDe(escenario);
    for (const m of de("fauna")) expect(hay, m.especie).toContain(m.especie);
    for (const m of de("flora")) expect(m.nombre, m.especie).toBeTruthy();
  });
  it("sus ids no se repiten", () => expect(new Set(ABOMINACIONES.map((a) => a.id)).size).toBe(ABOMINACIONES.length));
});
