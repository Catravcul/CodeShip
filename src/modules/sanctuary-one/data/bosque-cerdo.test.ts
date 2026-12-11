import { describe, expect, it } from "vitest";
import { ARBOLEDA, BARRO, CUNA, GALLINA_M, NIDO, PUNTOS, ROBLES } from "./bosque-cerdo";
import { onLand, TOWERS } from "./site";
import { ADULTO_M, SACO } from "../domain/cerdo";
import { GLOBE } from "./globo";

describe("el robledal del cerdo (T63, D67): su hábitat de tierra", () => {
  it("el nido está en tierra, lejos del globo y de los troncos, y cabe el cerdo adulto tumbado", () => {
    expect(onLand(NIDO.x, NIDO.z)).toBe(true);
    // El globo de agua (ahora solo de la anaconda) flota en alto: ni el nido ni la copa de un roble lo tocan.
    const fuera = (x: number, y: number, z: number) => Math.hypot(x - GLOBE.x, y - GLOBE.centroY, z - GLOBE.z) > GLOBE.radio + 20;
    expect(fuera(NIDO.x, ADULTO_M, NIDO.z)).toBe(true);
    for (const r of ROBLES) expect(fuera(r.x, r.alto, r.z)).toBe(true);
    for (const t of TOWERS) expect(Math.hypot(NIDO.x - t.x, NIDO.z - t.z), t.id).toBeGreaterThan(NIDO.r + 20);
    expect(2 * NIDO.r).toBeGreaterThan(ADULTO_M);
    expect(NIDO.r).toBeGreaterThan(SACO.largo);
  });

  it("cada roble está en tierra, fuera del nido, sin cruzarse con otro, y su rama baja más alta que una gallina", () => {
    for (const r of ROBLES) {
      expect(onLand(r.x, r.z)).toBe(true);
      expect(Math.hypot(r.x - NIDO.x, r.z - NIDO.z)).toBeGreaterThan(NIDO.r + 5);
      expect(r.rama).toBeGreaterThan(GALLINA_M);
      for (const q of ROBLES) if (q !== r) expect(Math.hypot(r.x - q.x, r.z - q.z)).toBeGreaterThan(r.copa);
      for (const t of TOWERS) expect(Math.hypot(r.x - t.x, r.z - t.z)).toBeGreaterThan(30);
      expect(Math.hypot(r.x - ARBOLEDA.x, r.z - ARBOLEDA.z), "en la arboleda de abedules").toBeGreaterThan(ARBOLEDA.r);
    }
  });

  it("la bolsa del embrión queda lejos de los abedules (la cámara de su nacimiento gira alrededor)", () => {
    expect(ROBLES.length).toBeGreaterThanOrEqual(5);
    expect(Math.hypot(CUNA.x - ARBOLEDA.x, CUNA.z - ARBOLEDA.z)).toBeGreaterThan(ARBOLEDA.r + 30);
  });

  it("los sitios de su jornada están en tierra; ningún cerdo duerme sobre la bolsa; el barro y el juego, entre los robles", () => {
    for (const p of [PUNTOS.nido, PUNTOS.huertos, PUNTOS.barro, PUNTOS.juego, ...PUNTOS.camas, ...PUNTOS.bosque, ...PUNTOS.guardia]) expect(onLand(p.x, p.z), `${p.x},${p.z}`).toBe(true);
    // Tumbado de lado, un adulto ocupa ±0,3 de su largo hacia los lados: su cama queda lejos de la bolsa.
    for (const c of PUNTOS.camas) {
      expect(Math.abs(c.z - CUNA.z), `${c.z}`).toBeGreaterThan(SACO.ancho / 2 + ADULTO_M * 0.3);
      expect(Math.hypot(c.x - NIDO.x, c.z - NIDO.z)).toBeLessThan(NIDO.r - 5);
      expect(Math.hypot(c.x - ARBOLEDA.x, c.z - ARBOLEDA.z)).toBeGreaterThan(ARBOLEDA.r);
    }
    for (const r of ROBLES) {
      expect(Math.hypot(r.x - BARRO.x, r.z - BARRO.z)).toBeGreaterThan(BARRO.r + 5);
      expect(Math.hypot(r.x - PUNTOS.juego.x, r.z - PUNTOS.juego.z)).toBeGreaterThan(10);
    }
  });
});
