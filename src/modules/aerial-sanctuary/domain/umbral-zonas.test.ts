import { describe, expect, it } from "vitest";
import type { Floor, Solid, WalkWorld } from "./walk";
import { UMBRAL_ZONAS, corteColumnas, cumbre, fondoReino, llegadaEnVuelo, puertaZona, sueloMasBajo, techoMasAlto, umbralBajada, umbralSubida } from "./umbral-zonas";

const piso = (id: string, area: string, y: number, x = 0): Floor => ({ id, area, y, x0: x - 10, x1: x + 10, z0: -10, z1: 10 });
const caja = (y0: number, y1: number, x = 0): Solid => ({ x0: x - 1, x1: x + 1, z0: -1, z1: 1, y0, y1 });
const CORTE = 280;
const reino: WalkWorld = {
  floors: [piso("vacio", "reino:vacio", -4000), piso("p1", "ciencias:piso-1", 400), piso("c", "parque:casquete", 330), piso("t", "ciencias:tronco", 281)],
  waters: [{ id: "ciencias-tronco", area: "ciencias:tronco", x0: -2, x1: 2, z0: -2, z1: 2, yBottom: 280, yTop: 466 }],
  solids: [caja(280, 466), caja(350, 360)],
};

describe("D156 (T118): entre reino e isla, volando y sin perder el mando", () => {
  it("el reino: su suelo más bajo es el de cualquier piso, cubierta o casquete; ni el vacío ni las columnas cuentan", () => {
    expect(corteColumnas(reino)).toBe(CORTE);
    expect(sueloMasBajo(reino)).toBe(330);
    expect(umbralBajada(reino, CORTE)).toBe(330 - UMBRAL_ZONAS.margenM);
    expect(fondoReino(300)).toBe(300 - UMBRAL_ZONAS.fondoM);
  });
  it("un piso nuevo más bajo baja el umbral solo", () => {
    const otro = { ...reino, floors: [...reino.floors, piso("nuevo", "nuevo:piso", 310)] };
    expect(umbralBajada(otro, CORTE)).toBe(310 - UMBRAL_ZONAS.margenM);
    const conCaja = { ...reino, solids: [...reino.solids, caja(305, 320)] };
    expect(umbralBajada(conCaja, CORTE)).toBe(305 - UMBRAL_ZONAS.margenM);
  });
  it("la isla: sobre techos, máquinas, sitios del Mapa y la cumbre; lo que llega a la capa de nubes no cuenta", () => {
    const isla: WalkWorld = { floors: [piso("r", "bioma:repisa", 263)], waters: [], solids: [caja(0, 1603), caja(1000, 1027), caja(0, 240)] };
    expect(techoMasAlto(isla, { capa: 1200, cumbre: 526, puntos: [{ y: 234 }] })).toBe(1027);
    expect(umbralSubida(isla, { capa: 1200, cumbre: 526, puntos: [] })).toBe(1027 + UMBRAL_ZONAS.margenM);
    expect(techoMasAlto({ floors: [], waters: [], solids: [] }, { capa: 1200, cumbre: 526, puntos: [{ y: 600 }, { y: 1300 }] })).toBe(600);
  });
  it("la cumbre, la altura más alta del suelo alrededor de su punto", () => {
    const g = { id: "m", x0: -100, x1: 100, z0: -100, z1: 100, heightAt: (x: number, z: number) => 500 - Math.hypot(x, z), walkable: () => true, areaAt: () => "m" };
    expect(cumbre({ floors: [], waters: [], solids: [], grounds: [g] }, { x: 4, z: 0 })).toBeCloseTo(500, 5);
  });
  it("la puerta se ofrece bajo el umbral del reino y sobre el de la isla, y deja de ofrecerse al volver", () => {
    expect(puertaZona("reino", 299, 300)).toBe("isla");
    expect(puertaZona("reino", 301, 300)).toBeUndefined();
    expect(puertaZona("isla", 1060, 1057)).toBe("reino");
    expect(puertaZona("isla", 1000, 1057)).toBeUndefined();
  });
  it("al llegar, en vuelo dentro del umbral (no se ofrece volver enseguida) y en un sitio libre cerca de donde salió", () => {
    const r = llegadaEnVuelo("reino", { x: 0, z: 0 }, 300, () => true);
    expect(r).toEqual({ x: 0, y: 300 + UMBRAL_ZONAS.llegadaM, z: 0 });
    expect(puertaZona("reino", r.y, 300)).toBeUndefined();
    const i = llegadaEnVuelo("isla", { x: 0, z: 0 }, 1057, (p) => Math.hypot(p.x, p.z) > 30);
    expect(puertaZona("isla", i.y, 1057)).toBeUndefined();
    expect(Math.hypot(i.x, i.z)).toBeGreaterThan(30);
    expect(Math.hypot(i.x, i.z)).toBeLessThanOrEqual(40.001);
  });
});
