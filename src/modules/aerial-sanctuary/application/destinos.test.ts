import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "../data/layout";
import { inHallScene } from "../data/montana";
import { destinosTeletransporte, mapaDelNivel } from "./ligado-s23";

describe("A3: el teletransporte solo lleva a sitios con actividad (Berón 2026-12-14 21:44)", () => {
  for (const [nivel, layout] of [[3, "nubes"], [2, "nave"]] as const) {
    it(`el ${nivel}: menos destinos que sitios, y todo piso entre ellos`, () => {
      const L = buildLayout(WORLD_SCALE, layout);
      const mapa = mapaDelNivel(L, nivel, inHallScene);
      const d = destinosTeletransporte(L, nivel, inHallScene);
      expect(d.size).toBeGreaterThan(0);
      expect(d.size).toBeLessThan(mapa.length);
      for (const a of mapa) if (/:piso-\d+$/.test(a.id)) expect(d.has(a.id), a.id).toBe(true);
    });
  }
  it("el 2: la planta nuclear y el fondo siguen siendo destinos (excepción para probar)", () => {
    const L = buildLayout(WORLD_SCALE, "nave");
    const d = [...destinosTeletransporte(L, 2, inHallScene)];
    expect(d.some((id) => id.startsWith("fondo-hadal"))).toBe(true);
    expect(d.some((id) => id.startsWith("planta"))).toBe(true);
  });
});
