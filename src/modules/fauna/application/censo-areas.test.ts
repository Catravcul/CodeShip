import { describe, expect, it } from "vitest";
import { AREAS_FAUNA } from "./tallas-base";
import { CENSO_AREAS, K_MAX, K_MIN } from "./censo-areas";

/**
 * K10 (reglas.md §6.2, Berón 2026-12-16): UNA PRUEBA para todas las áreas con fauna de base, las de hoy y las futuras
 * (salen del registro de tallas): cada una tiene su censo, y sus animales son al menos K × personas.
 */
describe("K10: el mínimo de animales por persona, en cada área de fauna de base", () => {
  const areas = Object.values(AREAS_FAUNA).flatMap((a) => a ?? []).map((a) => a.id);

  it("cada área del registro de tallas tiene su censo, y no sobra ninguno", () => {
    for (const id of areas) expect(CENSO_AREAS[id], id).toBeDefined();
    for (const id of Object.keys(CENSO_AREAS)) expect(areas, id).toContain(id);
  });

  for (const id of areas) {
    const c = CENSO_AREAS[id];
    if (!c || typeof c !== "function") continue;
    it(`${id}: al menos K × personas, con K del ajuste (${K_MIN}–${K_MAX})`, () => {
      const { personas, k, animales } = c();
      expect(personas, id).toBeGreaterThan(0);
      expect(k, id).toBeGreaterThanOrEqual(K_MIN);
      expect(k, id).toBeLessThanOrEqual(K_MAX);
      expect(animales, id).toBeGreaterThanOrEqual(k * personas);
    });
  }

  it("las pendientes dicen por qué (y se le preguntan a Berón): hoy, solo la sabana", () => {
    const pend = Object.entries(CENSO_AREAS).filter(([, c]) => typeof c !== "function");
    expect(pend.map(([id]) => id)).toEqual(["s1:sabana"]);
    for (const [, c] of pend) expect((c as { pendiente: string }).pendiente.length).toBeGreaterThan(20);
  });
});
