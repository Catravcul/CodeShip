import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { BEE_LIFE, BEE_TOTAL_DAYS, CELL } from "@modules/aerial-sanctuary/domain/abeja";
import { PANAL, celdaDePanal, panalPlan, suenoEnPanal, type PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { poseEnPosadero } from "@modules/fauna/domain/posadero";
import { BeePupaView, cellFrame } from "./s3-bee-pupa";

const P = panalPlan();
const plan: PupaPlan = { x: P.x, z: P.z, gallery: { x0: P.x - 20, x1: P.x + 20, z0: P.z - 20, z1: P.z + 20 }, galleryY: 0.18, island: { x0: P.x - 40, x1: P.x + 40, z0: P.z - 40, z1: P.z + 40 }, cell: celdaDePanal(P), panal: P };
const L = plan.cell.beeLength;
const M = new THREE.Matrix4();
const c = new THREE.Vector3();

/** Berón 2026-11-28: «empieza a crecer muchísimo con una forma rara saliendo de los límites del contenedor amarillo». */
describe("la abeja dibujada cabe en su celda del panal en cada etapa (T25: la celda es la del centro de la cara sur, tumbada y subida 13°)", () => {
  const view = new BeePupaView(plan);
  const inv = view.cell.clone().invert();

  it("ninguna caja (huevo, larva, prepupa, pupa, adulta) sale del tubo ni del fondo hasta que roe el opérculo", () => {
    const mesh = view.root.getObjectByName("pupa-abeja-abeja") as THREE.InstancedMesh;
    for (let i = 0; i < 1000; i++) {
      const k = i / 1000;
      view.update(k, i * 0.37);
      for (let j = 0; j < mesh.count; j++) {
        mesh.getMatrixAt(j, M);
        for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
          // In the cell's own frame (its tilt undone): across, its inscribed circle (stricter than the hexagon); along, base to mouth.
          c.set(sx, sy, sz).applyMatrix4(M).applyMatrix4(inv);
          const at = `día ${(k * BEE_TOTAL_DAYS).toFixed(2)}, caja ${j}`;
          // D128 (T99): ~10 times smaller than before, the matrices' float rounding weighs more in her lengths.
          expect(Math.hypot(c.x, c.y) / L, at).toBeLessThanOrEqual(CELL.width / 2 + 1e-4);
          expect(c.z / L, at).toBeGreaterThanOrEqual(-1e-4);
          expect(c.z / L, at).toBeLessThanOrEqual(CELL.depth + 1e-4);
        }
      }
    }
  });

  it("al nacer sale por la boca de su celda (al sur), vuela alrededor del panal hasta donde acaba su vuelo y la celda queda vacía", () => {
    const mesh = view.root.getObjectByName("pupa-abeja-abeja") as THREE.InstancedMesh;
    const middle = () => {
      const m = new THREE.Vector3();
      for (let j = 0; j < mesh.count; j++) {
        mesh.getMatrixAt(j, M);
        m.add(c.setFromMatrixPosition(M));
      }
      return m.divideScalar(mesh.count);
    };
    view.update(BEE_LIFE.out, 0);
    // Out of the mouth: south of the comb's south face.
    expect(middle().z).toBeLessThan(P.caja.z0);
    // With no trunk given, her way ends on her comb's face (where she sleeps); her middle there.
    view.update(BEE_LIFE.landed - 1e-4, 0);
    const fin = poseEnPosadero(suenoEnPanal(P, 1));
    expect(middle().distanceTo(new THREE.Vector3(fin.x, fin.y, fin.z))).toBeLessThan(0.3 * L);
    view.update(BEE_LIFE.landed + 0.01, 0);
    expect(mesh.count).toBe(0);
  });
});

describe("el panal dibujado: barato y real (T25, D3)", () => {
  const view = new BeePupaView(plan);
  const walls = view.root.getObjectByName("panal-paredes") as THREE.InstancedMesh;
  const rims = view.root.getObjectByName("panal-bordes") as THREE.InstancedMesh;
  const keep = view.root.getObjectByName("panal-contenido") as THREE.InstancedMesh;

  it("cada celda es una instancia de una sola malla de cera semitransparente (sin escribir profundidad, una cara), con su borde opaco; lo que guardan, otra; cinco llamadas de dibujo en total", () => {
    expect(walls.count).toBe(P.celdas.length);
    expect(rims.count).toBe(P.celdas.length);
    const wax = walls.material as THREE.MeshStandardMaterial;
    expect(wax.transparent).toBe(true);
    expect(wax.opacity).toBeLessThan(0.5);
    expect(wax.depthWrite).toBe(false);
    expect(wax.side).toBe(THREE.FrontSide);
    expect((rims.material as THREE.Material).transparent).toBe(false);
    // Honey (filled and capped) and pollen; nothing in the brood cell nor in the cleaned ones; every base opaque but the
    // brood cell's and the one behind it (to see the bee through them from either face).
    const honey = P.celdas.filter((q) => q.contenido === "miel").length;
    const pollen = P.celdas.filter((q) => q.contenido === "polen").length;
    expect(keep.count).toBe(2 * honey + pollen + P.celdas.length - 2);
    let draws = 0;
    view.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh || (o as THREE.LineSegments).isLineSegments) draws++;
    });
    expect(draws).toBeLessThanOrEqual(5);
    let tris = 0;
    view.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const n = (m.geometry.index?.count ?? m.geometry.attributes.position!.count) / 3;
      tris += n * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : 1);
    });
    expect(tris).toBeLessThan(5000);
  });

  it("cada celda va de su base en el septo a su boca en la cara, subida por su inclinación (sus bases y bocas, en los planos verticales del panal)", () => {
    const lift = P.h * Math.tan(P.tilt);
    P.celdas.forEach((q, i) => {
      walls.getMatrixAt(i, M);
      const base = new THREE.Vector3(0, 0, 0).applyMatrix4(M);
      const mouth = new THREE.Vector3(0, 0, 1).applyMatrix4(M);
      expect(base.x).toBeCloseTo(q.x, 2);
      expect(base.y).toBeCloseTo(q.y - lift / 2, 2);
      expect(base.z).toBeCloseTo(P.z + (q.cara * PANAL.septo) / 2, 2);
      expect(mouth.y - base.y).toBeCloseTo(lift, 2);
      expect(mouth.z).toBeCloseTo(q.cara < 0 ? P.caja.z0 : P.caja.z1, 2);
      // Its corner up: two vertical walls (a corner of the unit hexagon at (0, 1)).
      const top = new THREE.Vector3(0, 1, 0).applyMatrix4(M);
      expect(top.x).toBeCloseTo(q.x, 2);
      expect(top.y - base.y).toBeCloseTo(P.r, 2);
      // The same frame as the brood cell's for the brood cell.
      if (q.contenido === "cria") expect(cellFrame(P, q).elements.every((e, k) => Math.abs(e - view.cell.elements[k]!) < 1e-9)).toBe(true);
    });
  });
});
