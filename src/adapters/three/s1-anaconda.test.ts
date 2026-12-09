import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { GLOBE, GLOBE_CELL } from "@modules/sanctuary-one/data/globo";
import { LOBES, WATER_Y, lobeRadius } from "@modules/sanctuary-one/data/site";
import { LOMO } from "@modules/sanctuary-one/domain/anaconda";
import { AnacondaVista } from "./s1-anaconda";

/**
 * T40 (Berón 2026-12-09, D28–D30): the anaconda in the scene, her real figure: her head level in the globe (never up),
 * never in it with an egg there, asleep with her head on the island's shore, her body under the water but for the top of
 * her back, which is floor.
 */
const wet = (v: THREE.Vector3): boolean =>
  v.y <= WATER_Y || GLOBE.layers.some((l) => l.y0 <= v.y && l.y1 > v.y && l.cells.has(`${Math.floor(v.x / GLOBE_CELL)},${Math.floor(v.z / GLOBE_CELL)}`));

function vertices(root: THREE.Object3D): THREE.Vector3[] {
  root.updateMatrixWorld(true);
  const out: THREE.Vector3[] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible) return;
    const p = o.geometry.attributes["position"] as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i += 2) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
  });
  return out;
}
const corre = (a: AnacondaVista, hora: number, seg: number, huevo = false, hasta?: (a: AnacondaVista) => boolean) => {
  for (let s = 0; s < seg; s += 0.1) {
    a.update(0.1, s, hora, [], huevo);
    if (hasta?.(a)) return;
  }
};

describe("la anaconda en la escena (T40)", () => {
  it("de día asoma la cabeza en el globo, a nivel y al frente: nada de ella fuera del agua salvo su lomo", { timeout: 120000 }, () => {
    const root = new THREE.Group();
    const a = new AnacondaVista(root);
    // On her way in, once in the sphere her head never points up (she raises her neck, her head level; only in the
    // narrow nozzle does it tilt to fit), and nothing of her leaves the water.
    for (let s = 0; s < 400 && a.estado !== "asomada"; s += 0.1) {
      a.update(0.1, s, 12, [], false);
      if (a.estado !== "entra" || Math.round(s * 10) % 20 !== 0) continue;
      const z = new THREE.Vector3(0, 0, 1).applyQuaternion(a.figura.root.quaternion);
      if (a.figura.root.position.y > GLOBE.neckTop + 160) expect(Math.abs(z.y), String(s)).toBeLessThan(0.31);
      const fuera = vertices(root).filter((v) => !wet(v) && v.y > WATER_Y + 6);
      expect(fuera.slice(0, 2).map((v) => v.toArray().map(Math.round)), String(s)).toEqual([]);
    }
    expect(a.estado).toBe("asomada");
    corre(a, 12, 3);
    const cabeza = a.figura.root;
    const z = new THREE.Vector3(0, 0, 1).applyQuaternion(cabeza.quaternion);
    // Level (never looking up): her head's axis within ~10° of the horizontal.
    expect(Math.abs(z.y)).toBeLessThan(0.18);
    expect(Math.abs(cabeza.position.y - GLOBE.centroY)).toBeLessThan(40);
    const fuera = vertices(root).filter((v) => !wet(v) && v.y > WATER_Y + LOMO + 0.05);
    expect(fuera.slice(0, 2).map((v) => v.toArray().map(Math.round))).toEqual([]);
  });

  it("con un huevo de pulpo en el globo no mete la cabeza (D28: uno debe salir para que entre el otro)", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    for (let s = 0; s < 300; s += 0.1) {
      a.update(0.1, s, 12, [], true);
      expect(a.libre).toBe(true);
    }
  });

  it("de noche duerme con la cabeza apoyada en la orilla de la isla", { timeout: 120000 }, () => {
    const a = new AnacondaVista(new THREE.Group());
    corre(a, 23, 400, false, (q) => q.estado === "dormida");
    expect(a.estado).toBe("dormida");
    const c = a.cabeza;
    expect(LOBES.some((l, i) => l.r > 0 && l.name.startsWith("Isla:") && Math.hypot(c.x - l.x, c.z - l.z) < lobeRadius(l, i, c.x, c.z))).toBe(true);
    // Her chin on the ground (the land's top, 0 m).
    a.figura.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(a.figura.root.getObjectByName("craneo")!.children[0]!);
    expect(box.min.y).toBeGreaterThan(-3);
    expect(box.min.y).toBeLessThan(8);
  });

  it("su cuerpo, bajo el agua salvo el lomo; y el lomo es suelo que se pisa", () => {
    const root = new THREE.Group();
    const a = new AnacondaVista(root);
    corre(a, 19, 5);
    expect(a.estado).toBe("anillo");
    // Her body (the tube) under the water but for the top of her back; her head too, but for her eyes and nostrils on
    // top of it (real: to breathe and watch with the body under water).
    const vs = vertices(root.getObjectByName("anaconda-cuerpo")!);
    expect(Math.max(...vs.map((v) => v.y))).toBeLessThan(WATER_Y + LOMO + 0.2);
    const cab = new THREE.Box3().setFromPoints(vertices(a.figura.root));
    expect(cab.max.y).toBeGreaterThan(WATER_Y + LOMO);
    expect(cab.max.y - WATER_Y).toBeLessThan(0.2 * (cab.max.y - cab.min.y));
    const p = a.lomoAhora[600]!;
    const pisos = a.pisos(p.x, p.z);
    expect(pisos.length).toBeGreaterThan(5);
    for (const f of pisos) expect(f.y).toBeCloseTo(WATER_Y + LOMO, 3);
    // Standing on her back, she is carried with it as she swims.
    const antes = { x: p.x, z: p.z };
    a.update(0.1, 5.1, 19, []);
    const d = a.lleva(antes.x, antes.z);
    expect(Math.hypot(d.x, d.z)).toBeGreaterThan(1);
  });
});
