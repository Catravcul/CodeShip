import { describe, expect, it } from "vitest";
import { LEVELS } from "./levels";
import { lugaresInicioSol } from "@modules/sol/application/mapa-sol";
import { lugaresInicioEspacio, lugarEspacio } from "@modules/tasks/application/lugares-espacio";

describe("el mapa del mundo de la entrada (Berón 2026-12-16)", () => {
  it("cada santuario tiene su sitio en la Tierra: el 1, el 3 y el 6 encima, el 2, el 4 y el 5 debajo", () => {
    for (const l of LEVELS) {
      expect(Math.abs(l.geo.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(l.geo.lon)).toBeLessThanOrEqual(180);
      expect(l.geo.donde.length).toBeGreaterThan(5);
    }
    const r = Object.fromEntries(LEVELS.map((l) => [l.id, l.geo.r]));
    expect(r.marino!).toBeLessThan(1);
    expect(r.subterraneo!).toBeLessThan(r.marino!);
    expect(r.nucleo!).toBeLessThan(r.subterraneo!);
    expect(r.aereo!).toBeGreaterThan(1);
    expect(r.espacio!).toBeGreaterThan(r.aereo!);
  });

  it("los lugares del 8 y del 6 son los de su Mapa, sin repetir, y el 6 sabe de qué vehículo es cada uno", () => {
    for (const ls of [lugaresInicioSol(), lugaresInicioEspacio()]) {
      expect(ls.length).toBeGreaterThan(3);
      expect(new Set(ls.map((l) => l.id)).size).toBe(ls.length);
    }
    for (const l of lugaresInicioEspacio()) expect(lugarEspacio(l.id)).toBeDefined();
  });
});
