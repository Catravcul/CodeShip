import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { jefesDe } from "@modules/jefes/data/jefes";
import { placeAt } from "../domain/walk";
import { sitiosJefesReino } from "./jefes-reino";
import { buildLayout } from "./layout";
import { LLEGADA, mundoDeZona, zonaDeArea } from "./reino-nubes";

const L = buildLayout(WORLD_SCALE, "nubes");
const suelo = (x: number, z: number) => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};
const zonas = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
const reino = mundoDeZona(L.world, "reino", (a) => zonas.get(a), suelo);
const llegada = L.graph.points.find((q) => q.id === LLEGADA.reino)!;
const sitios = sitiosJefesReino(llegada);

describe("los dos jefes finales en el mundo abierto del reino de las nubes", () => {
  it("son un hombre y una mujer, con un sitio cada uno", () => {
    expect(new Set(jefesDe("reino").map((j) => j.sexo))).toEqual(new Set(["hombre", "mujer"]));
    expect(sitios.length).toBe(jefesDe("reino").length);
  });
  it("cada uno, de pie en la cima, con 1,5 m libres alrededor y sitio delante para Doménica", () => {
    for (const s of sitios)
      for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [4.2 * Math.sin(s.yaw), 4.2 * Math.cos(s.yaw)]] as const) {
        const b = placeAt(reino, s.x + dx, s.y, s.z + dz);
        expect(b?.area).toBe("ciencias:cima");
        expect(b?.motion).toBe("gravedad");
        expect(b?.y).toBeCloseTo(s.y, 6);
      }
  });
  it("cerca de la llegada, mirándola, y con el paso libre entre los dos", () => {
    for (const s of sitios) {
      const d = Math.hypot(llegada.x - s.x, llegada.z - s.z);
      expect(d).toBeGreaterThan(5);
      expect(d).toBeLessThan(15);
      expect(s.x + Math.sin(s.yaw) * d).toBeCloseTo(llegada.x, 6);
      expect(s.z + Math.cos(s.yaw) * d).toBeCloseTo(llegada.z, 6);
    }
    expect(Math.hypot(sitios[0].x - sitios[1].x, sitios[0].z - sitios[1].z)).toBeGreaterThan(5);
  });
});
