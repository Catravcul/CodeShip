import { describe, expect, it } from "vitest";
import { ESCENARIOS, ESCENARIOS_ABIERTOS } from "@modules/levels/data/escenarios";
import { LEVELS } from "@modules/levels/data/levels";
import { PORTADAS } from "./loading-pictures";

/**
 * Berón 2026-12-16 21:07: el mapa del mundo muestra un punto por ESCENARIO y cada uno se carga solo. Cada portada de un
 * santuario (su escenario mientras carga) es un escenario del mapa y al revés: uno nuevo no entra sin las dos cosas.
 */
describe("los escenarios del mapa del mundo", () => {
  it("son las portadas de cada santuario, una a una", () => {
    for (const l of LEVELS) expect(ESCENARIOS.filter((e) => e.nivel === l.id).map((e) => e.id).sort()).toEqual(PORTADAS[l.id].map((p) => p.area).sort());
  });

  it("la selva cedió su sitio a earth medio: fuera del mapa del mundo, pero sigue en las guerras y en las partidas guardadas", () => {
    const abiertos = ESCENARIOS_ABIERTOS.map((e) => e.id);
    expect(ESCENARIOS.map((e) => e.id).filter((id) => !abiertos.includes(id))).toEqual(["selva"]);
    expect(abiertos).toContain("earth-medium");
  });

  it("cada uno tiene su sitio: los del 2 bajo el mar, el reino sobre la isla, la órbita más arriba", () => {
    expect(new Set(ESCENARIOS.map((e) => e.id)).size).toBe(ESCENARIOS.length);
    const r = Object.fromEntries(ESCENARIOS.map((e) => [e.id, e.geo.r]));
    for (const id of ["nave", "planta", "fondo"]) expect(r[id]!).toBeLessThan(1);
    expect(r.nave!).toBeLessThan(r.fondo!);
    expect(r.reino!).toBeGreaterThan(r.isla!);
    expect(r.espacio!).toBeGreaterThan(r.reino!);
  });
});
