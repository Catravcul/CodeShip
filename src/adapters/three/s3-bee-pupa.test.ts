import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { BEE_LIFE, BEE_TOTAL_DAYS, CELL } from "@modules/aerial-sanctuary/domain/abeja";
import type { PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { BeePupaView } from "./s3-bee-pupa";

/** Berón 2026-11-28: «empieza a crecer muchísimo con una forma rara saliendo de los límites del contenedor amarillo». */
describe("la abeja dibujada cabe en su celda en cada etapa", () => {
  const L = 40;
  const r = (CELL.width * L) / Math.sqrt(3);
  const cell = { x: 10, z: -20, top: 300, midY: 300 - (CELL.depth * L) / 2, r, h: CELL.depth * L, beeLength: L };
  const plan: PupaPlan = { x: 10, z: -20, gallery: { x0: 0, x1: 1, z0: 0, z1: 1 }, galleryY: 5, island: { x0: -1, x1: 2, z0: -1, z1: 2 }, cell };
  const view = new BeePupaView(plan);
  const M = new THREE.Matrix4();
  const c = new THREE.Vector3();

  it("ninguna caja (huevo, larva, prepupa, pupa, adulta) sale del tubo ni del fondo hasta que roe el opérculo", () => {
    for (let i = 0; i < 1000; i++) {
      const k = i / 1000;
      view.update(k, i * 0.37);
      expect(view.root.getObjectByName("pupa-abeja-abeja")).toBeDefined();
      const mesh = view.root.getObjectByName("pupa-abeja-abeja") as THREE.InstancedMesh;
      for (let j = 0; j < mesh.count; j++) {
        mesh.getMatrixAt(j, M);
        for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
          c.set(sx, sy, sz).applyMatrix4(M);
          // The cell hangs: its axis is world y down from its top; across, its inscribed circle (stricter than the hexagon).
          const across = Math.hypot(c.x - cell.x, c.z - cell.z) / L;
          const up = (cell.top - c.y) / L;
          const at = `día ${(k * BEE_TOTAL_DAYS).toFixed(2)}, caja ${j}`;
          expect(across, at).toBeLessThanOrEqual(CELL.width / 2 + 1e-6);
          expect(up, at).toBeGreaterThanOrEqual(-1e-6);
          expect(up, at).toBeLessThanOrEqual(CELL.depth + 1e-6);
        }
      }
    }
  });

  it("al nacer sale por abajo, baja volando hasta su posadero y la celda queda vacía", () => {
    const mesh = view.root.getObjectByName("pupa-abeja-abeja") as THREE.InstancedMesh;
    const lowest = () => {
      let y = Infinity;
      for (let j = 0; j < mesh.count; j++) {
        mesh.getMatrixAt(j, M);
        y = Math.min(y, c.setFromMatrixPosition(M).y);
      }
      return y;
    };
    view.update(BEE_LIFE.out, 0);
    expect(lowest()).toBeLessThan(cell.top - cell.h);
    view.update(BEE_LIFE.landed - 1e-4, 0);
    expect(lowest()).toBeLessThan(plan.galleryY + 0.3 * L);
    expect(lowest()).toBeGreaterThan(plan.galleryY - 0.05 * L);
    view.update(BEE_LIFE.landed + 0.01, 0);
    expect(mesh.count).toBe(0);
  });
});
