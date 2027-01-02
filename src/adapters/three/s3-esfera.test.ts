import { describe, expect, it } from "vitest";
import { HOLLOW, NAVE } from "@modules/aerial-sanctuary/data/montana";
import { ESFERA } from "@modules/aerial-sanctuary/data/esfera";
import { SPHERE_MESH_OUT_M, lowerSurface, nadirUv } from "./s3-esfera";

describe("la mitad de abajo de la esfera, dibujada (D36)", () => {
  const g = lowerSurface();
  const p = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  it("es la mitad de abajo de la esfera, del lago a su fondo, sus puntos un poco fuera (la malla la envuelve)", () => {
    let low = Infinity;
    let high = -Infinity;
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i) - HOLLOW.x, p.getY(i) - NAVE.waistY, p.getZ(i) - HOLLOW.z);
      expect(r).toBeCloseTo(ESFERA.r + SPHERE_MESH_OUT_M, 2);
      low = Math.min(low, p.getY(i));
      high = Math.max(high, p.getY(i));
    }
    expect(low).toBeCloseTo(NAVE.nadirY - SPHERE_MESH_OUT_M, 1);
    expect(high).toBeCloseTo(NAVE.waistY, 6);
    // Each facet stays outside the sphere: what is painted just inside it (≥ 0,6 m) is in front of it.
    for (let i = 0; i < p.count; i += 3) {
      const c = [0, 1, 2].map((k) => [p.getX(i + k) - HOLLOW.x, p.getY(i + k), p.getZ(i + k) - HOLLOW.z] as const);
      const m = c.reduce((a, q) => [a[0] + q[0] / 3, a[1] + q[1] / 3, a[2] + q[2] / 3], [0, 0, 0]);
      expect(Math.hypot(...m)).toBeGreaterThan(ESFERA.r);
    }
    // (Its sag grows with the sphere: under 2 m in the ship of 1 025 m, ×3 since D146.)
    expect(SPHERE_MESH_OUT_M).toBeLessThan((2 * ESFERA.r) / 1025);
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
  it("el fondo en el centro del lienzo; el norte arriba y el este a la izquierda (se lee mirando abajo desde las compuertas)", () => {
    expect(nadirUv({ x: 0, y: 0 })).toEqual({ u: 0.5, v: 0.5 });
    expect(nadirUv({ x: 0, y: 0.5 }).v).toBeGreaterThan(0.5);
    expect(nadirUv({ x: 0.5, y: 0 }).u).toBeLessThan(0.5);
  });
});
