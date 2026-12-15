import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { muestrearSuperficie } from "./eco-vision";

describe("Ecovisión sobre el cuerpo (H6)", () => {
  it("los puntos caen sobre la superficie de la malla (con su posición y su escala), no en una esfera en medio", () => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1), new THREE.MeshBasicMaterial());
    g.add(m);
    g.position.set(10, 0, 0);
    g.scale.setScalar(2);
    const pts: [number, number, number][] = [];
    muestrearSuperficie(g, 300, (x, y, z) => pts.push([x, y, z]));
    expect(pts.length).toBeGreaterThan(280);
    for (const [x, y, z] of pts) {
      const lx = (x - 10) / 2;
      const ly = y / 2;
      const lz = z / 2;
      // Dentro de la caja y en una de sus caras.
      expect(Math.abs(lx)).toBeLessThanOrEqual(1 + 1e-6);
      expect(Math.abs(ly)).toBeLessThanOrEqual(2 + 1e-6);
      expect(Math.abs(lz)).toBeLessThanOrEqual(0.5 + 1e-6);
      const cara = Math.abs(Math.abs(lx) - 1) < 1e-4 || Math.abs(Math.abs(ly) - 2) < 1e-4 || Math.abs(Math.abs(lz) - 0.5) < 1e-4;
      expect(cara).toBe(true);
    }
    // Repartidos por toda la altura (no amontonados en el centro).
    const ys = pts.map((p) => p[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(6);
  });
});
