import { describe, expect, it } from "vitest";
import { HOLLOW, NAVE, floorAt } from "@modules/aerial-sanctuary/data/montana";
import { lowerSurface, nadirUv } from "./s3-rombo";

describe("la mitad de abajo del rombo, dibujada (D17, T35)", () => {
  const g = lowerSurface();
  const p = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  it("cubre los muros de abajo y las caras hasta la punta, y nada más", () => {
    let low = Infinity;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const onWall = Math.abs(Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) - NAVE.half) < 1e-3 && y <= 1e-6 && y >= NAVE.wallFootY - 1e-6;
      expect(onWall || Math.abs(floorAt(x, z) - y) < 0.05, `${x} ${y} ${z}`).toBe(true);
      low = Math.min(low, y);
    }
    expect(low).toBeCloseTo(NAVE.nadirY, 1);
  });
  it("barata: pocos triángulos, y su lienzo entero en [0, 1]", () => {
    expect(p.count / 3).toBeLessThan(7000);
    for (let i = 0; i < uv.count; i++) {
      expect(uv.getX(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getX(i)).toBeLessThanOrEqual(1);
      expect(uv.getY(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getY(i)).toBeLessThanOrEqual(1);
    }
  });
  it("la punta de abajo en el centro del lienzo; el norte arriba y el este a la izquierda (se lee mirando abajo desde las compuertas)", () => {
    expect(nadirUv({ x: 0, y: 0 })).toEqual({ u: 0.5, v: 0.5 });
    expect(nadirUv({ x: 0, y: 0.5 }).v).toBeGreaterThan(0.5);
    expect(nadirUv({ x: 0.5, y: 0 }).u).toBeLessThan(0.5);
  });
});
