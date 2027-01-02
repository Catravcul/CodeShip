import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { jefesDe } from "@modules/jefes/data/jefes";
import { corrosS23, pisaMundo } from "../application/gente";
import { JEFES_LLEGADA, sitiosJefesLlegada } from "./jefes-llegada";
import { buildLayout } from "./layout";

describe.each([["nave", "nave", "entrenamiento:piso-1"], ["isla", "nubes", "despegue"]] as const)("los dos jefes finales en el mundo abierto de la %s", (escena, pisos, corro) => {
  const L = buildLayout(WORLD_SCALE, pisos);
  const sitios = sitiosJefesLlegada(L, escena);
  const llegada = L.graph.points.find((p) => p.id === JEFES_LLEGADA[escena].punto)!;
  // (the same place its people gather at: its floor, or the ground)
  const aqui = corrosS23(L, escena).find((c) => c.id === corro)!;
  const pisa = pisaMundo(L.world);

  it("son un hombre y una mujer, con un sitio cada uno", () => {
    expect(new Set(jefesDe(escena).map((j) => j.sexo))).toEqual(new Set(["hombre", "mujer"]));
    expect(sitios.length).toBe(jefesDe(escena).length);
  });
  it("cada uno pisa suelo firme, con 1,5 m libres alrededor y sitio delante para Doménica", () => {
    for (const s of sitios)
      for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [4.2 * Math.sin(s.yaw), 4.2 * Math.cos(s.yaw)]] as const)
        expect(pisa(s.x + dx, s.z + dz, aqui), `${dx} ${dz}`).toBeDefined();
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
