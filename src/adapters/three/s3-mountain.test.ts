import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { HOLLOW, NAVE, ceilingAt } from "@modules/aerial-sanctuary/data/montana";
import { SKY_FROM_Y } from "@modules/aerial-sanctuary/data/muros-nave";
import { buildMountain } from "./s3-mountain";
import { skySurface } from "./s3-wall-art";

/** Berón 2026-12-07 13:15: «los paneles con respiraderos que conforman los espacios vacíos de la pirámide… se quitarán». */
describe("la nave: paneles solo bajo las pinturas; encima, un solo cielo hasta el vértice (montana-hueca.md)", () => {
  it("los muros de paneles acaban en la cornisa de las pinturas y el techo no tiene paneles", () => {
    const g = buildMountain(buildLayout(1));
    const box = new THREE.Box3();
    const walls = g.children.filter((o) => o.name.startsWith("nave-muro"));
    expect(walls.length).toBeGreaterThanOrEqual(4);
    for (const w of walls) expect(box.setFromObject(w).max.y, w.name).toBeLessThanOrEqual(SKY_FROM_Y + 1e-6);
    expect(g.getObjectByName("nave-techo-0")).toBeUndefined();
    // Nothing panelled over the sky's start (the columns' collars, if any, stay under the roof).
    for (const o of g.children.filter((c) => c.name.startsWith("columna-"))) expect(box.setFromObject(o).min.y, o.name).toBeLessThan(ceilingAt(o.position.x, o.position.z));
  });

  it("la superficie del cielo cubre los muros desde la cornisa y las cuatro caras hasta el vértice, en una sola malla con el mapa del cielo", () => {
    const geo = skySurface();
    const p = geo.getAttribute("position");
    const uv = geo.getAttribute("uv");
    let top = -Infinity;
    let low = Infinity;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      top = Math.max(top, y);
      low = Math.min(low, y);
      // On the hall's surface: the walls or the roof.
      const onWall = Math.abs(Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) - NAVE.half) < 1e-3 && y <= NAVE.wallTopY + 1e-6;
      expect(onWall || Math.abs(ceilingAt(x, z) - y) < 1e-3, `${x} ${y} ${z}`).toBe(true);
      expect(uv.getX(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getX(i)).toBeLessThanOrEqual(1);
      expect(uv.getY(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getY(i)).toBeLessThanOrEqual(1);
    }
    expect(top).toBeCloseTo(NAVE.apexY, 6);
    expect(low).toBeCloseTo(SKY_FROM_Y, 6);
    // Cheap: a few thousand triangles.
    expect(p.count / 3).toBeLessThan(10_000);
  });
});
