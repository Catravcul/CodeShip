import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { HOLLOW, NAVE, ceilingAt } from "@modules/aerial-sanctuary/data/montana";
import { SKY } from "@modules/aerial-sanctuary/data/cielo-nave";
import { gates } from "@modules/aerial-sanctuary/data/bioma-island";
import { gateAlongWall } from "@modules/aerial-sanctuary/data/montana";
import { buildMountain } from "./s3-mountain";
import { skySurface } from "./s3-wall-art";

/** D2 (Berón 2026-12-08): «La pirámide del santuario 3 es el espacio. Quita las paredes con respiraderos… El suelo de la
 * pirámide también es espacio, con estrellas y oscuridad». */
describe("la nave es el espacio: sin paneles; un cielo de la superficie del lago al vértice y otro en la mitad de abajo (montana-hueca.md, D17)", () => {
  it("ni muros de paneles ni fondo de arena", () => {
    const g = buildMountain(buildLayout(1));
    expect(g.children.filter((o) => o.name.startsWith("nave-muro"))).toEqual([]);
    expect(g.getObjectByName("nave-techo-0")).toBeUndefined();
    expect(g.getObjectByName("nave-fondo")).toBeUndefined();
    // No canvas in the tests: the skies (s3-wall-art.ts, s3-rombo.ts) build with a document only.
    // The columns' collars, if any, stay under the roof.
    const box = new THREE.Box3();
    for (const o of g.children.filter((c) => c.name.startsWith("columna-"))) expect(box.setFromObject(o).min.y, o.name).toBeLessThan(ceilingAt(o.position.x, o.position.z));
  });

  it("la superficie del cielo de arriba cubre los muros desde la superficie del lago, abiertos en las compuertas, y las cuatro caras hasta el vértice, en una sola malla", () => {
    const geo = skySurface();
    const p = geo.getAttribute("position");
    const uv = geo.getAttribute("uv");
    let top = -Infinity;
    let low = Infinity;
    const holes = gates().map((q) => gateAlongWall(q.x));
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      top = Math.max(top, y);
      low = Math.min(low, y);
      // On the hall's upper surface: the walls or the roof (no bed since D17: the lower half is s3-rombo.ts's).
      const onWall = Math.abs(Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) - NAVE.half) < 1e-3 && y <= NAVE.wallTopY + 1e-6;
      expect(onWall || Math.abs(ceilingAt(x, z) - y) < 1e-3, `${x} ${y} ${z}`).toBe(true);
      expect(uv.getX(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getX(i)).toBeLessThanOrEqual(1);
      expect(uv.getY(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getY(i)).toBeLessThanOrEqual(1);
    }
    expect(top).toBeCloseTo(NAVE.apexY, 6);
    expect(low).toBeCloseTo(SKY.fromY, 6);
    // Open where the gates' tunnels come through the south wall: no triangle of it in front of a gate, above the water.
    for (let i = 0; i < p.count; i += 3) {
      const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
      const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      if (Math.abs(cz - (HOLLOW.z - NAVE.half)) > 1e-3 || cy < 0 || cy > 10) continue;
      for (const ix of holes) expect(Math.abs(cx - ix), `${cx} ${cy}`).toBeGreaterThan(5);
    }
    // Cheap: a few thousand triangles.
    expect(p.count / 3).toBeLessThan(10_000);
  });
});
