import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { LIFE } from "@modules/sanctuary-one/domain/pulpo";
import { HuevoPulpo, NACE, puntosDe } from "./s1-pulpo-huevo";

/** How far out of the chorion each block of the octopus (and the yolk) gets: max of (x/B)² + (y/A)² + (z/B)² (≤ 1 inside). */
function fuera(h: HuevoPulpo): { peor: number; quien: string } {
  h.g.updateMatrixWorld(true);
  const inv = h.g.matrixWorld.clone().invert();
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  let peor = 0;
  let quien = "";
  const mallas: THREE.Mesh[] = [];
  h.whole.traverse((o) => {
    if (o instanceof THREE.Mesh && o.visible && o.scale.x > 1e-4) {
      let vis = true;
      for (let q: THREE.Object3D | null = o; q && q !== h.g; q = q.parent) vis &&= q.visible;
      if (vis) mallas.push(o);
    }
  });
  for (const o of mallas) {
    m.multiplyMatrices(inv, o.matrixWorld);
    const pts = o.geometry.type === "SphereGeometry" && (o.geometry as THREE.SphereGeometry).parameters.radius === 1 ? puntosDe(o).map((p) => p.clone().multiplyScalar(2)) : puntosDe(o);
    for (const p of pts) {
      v.copy(p).applyMatrix4(m);
      const e = (v.x / h.B) ** 2 + (v.y / h.A) ** 2 + (v.z / h.B) ** 2;
      if (e > peor) {
        peor = e;
        quien = o.name || String(o.userData.hueso ?? "vitelo");
      }
    }
  }
  return { peor, quien };
}

describe("el pulpo en su huevo (T12: «cuando realiza el volteo vertical sobresale del huevo»)", () => {
  it("cabe siempre dentro del corion: creciendo, al darse la vuelta y a punto de nacer", () => {
    const h = new HuevoPulpo({ x: 0, y: 188, z: 0 });
    for (let k = 0; k < 1; k += 0.004)
      for (const t of [0, 0.7, 1.9]) {
        h.update(k, t);
        const f = fuera(h);
        expect(f.peor, `k ${k.toFixed(3)} t ${t}: ${f.quien}`).toBeLessThanOrEqual(1);
      }
  });

  it("nace el manto primero por el extremo libre (abajo) y queda entero fuera, bajo el huevo", () => {
    const h = new HuevoPulpo({ x: 0, y: 188, z: 0 });
    h.update(0.99, 0);
    const antes = h.mouth().y;
    h.update(LIFE.out, 0);
    h.g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(h.fig.root);
    expect(box.max.y).toBeLessThan(188 - h.A);
    expect(h.mouth().y).toBeLessThan(antes);
  });

  it("acaba donde empieza el pulpo del mar: la boca en NACE, bajo la boquilla", () => {
    const h = new HuevoPulpo();
    h.update(LIFE.gone - 1e-6, 0);
    const m = h.mouth();
    expect(m.x).toBeCloseTo(NACE.x, 3);
    expect(m.y).toBeCloseTo(NACE.y, 1);
    expect(m.z).toBeCloseTo(NACE.z, 3);
    h.update(LIFE.gone, 0);
    expect(h.whole.visible).toBe(false);
  });
});
