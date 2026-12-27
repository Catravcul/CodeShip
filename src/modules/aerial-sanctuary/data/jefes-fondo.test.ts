import { describe, expect, it } from "vitest";
import { jefesDe } from "@modules/jefes/data/jefes";
import { colocarFijosHadal, colocarXenofioforos, llegadaFondo } from "../application/fondo-rico";
import { sueloFondo } from "../domain/terreno-fosa";
import { FOSA, MODULO_CEBO } from "./fondo-hadal";
import { luzJuntoAJefe, sitiosJefesFondo } from "./jefes-fondo";

const sitios = sitiosJefesFondo();
const lejos = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

describe("los dos jefes finales en el mundo abierto del fondo marino", () => {
  it("son un hombre y una mujer, con un sitio cada uno", () => {
    expect(new Set(jefesDe("fondo").map((j) => j.sexo))).toEqual(new Set(["hombre", "mujer"]));
    expect(sitios.length).toBe(jefesDe("fondo").length);
  });
  it("cada uno en suelo casi llano, fuera de la compuerta y sin nada encima", () => {
    for (const s of sitios) {
      const y = sueloFondo(s.x, s.z);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) expect(Math.abs(sueloFondo(s.x + dx, s.z + dz) - y)).toBeLessThan(0.35);
      expect(lejos(s, FOSA.compuerta)).toBeGreaterThan(FOSA.compuerta.r + 6);
      for (const q of [FOSA.carrona, MODULO_CEBO]) expect(lejos(s, q)).toBeGreaterThan(3);
      for (const q of [...colocarFijosHadal(), ...colocarXenofioforos()]) expect(lejos(s, q)).toBeGreaterThan(1.2);
    }
  });
  it("«Luz» se atenúa junto a ellos y es entera de lejos", () => {
    expect(luzJuntoAJefe(4, 0)).toBeLessThan(0.1);
    expect(luzJuntoAJefe(60, 0)).toBe(1);
    // Mirando a otro lado, entera.
    expect(luzJuntoAJefe(4, 1.5)).toBe(1);
  });
  it("cerca de donde sale Doménica, mirando hacia la compuerta, y con el paso libre entre los dos", () => {
    for (const s of sitios) {
      expect(lejos(s, llegadaFondo())).toBeLessThan(25);
      const d = lejos(s, FOSA.compuerta);
      expect(s.x + Math.sin(s.yaw) * d).toBeCloseTo(FOSA.compuerta.x, 6);
      expect(s.z + Math.cos(s.yaw) * d).toBeCloseTo(FOSA.compuerta.z, 6);
    }
    expect(lejos(sitios[0], sitios[1])).toBeGreaterThan(6);
  });
});
