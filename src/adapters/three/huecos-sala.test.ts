import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Hueco } from "@modules/lengai/domain/interior-edificio";
import { abrirHuecos } from "./huecos-sala";

/** A wall 5 m out to the east of a room (10 m wide, 4 m high), a pot before it, a floor, and a limb far out. */
function sala(): THREE.Group {
  const g = new THREE.Group();
  const de = (n: string, geo: THREE.BufferGeometry, x: number, y: number, z: number): void => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.name = n;
    m.position.set(x, y, z);
    g.add(m);
  };
  de("muro", new THREE.BoxGeometry(0.3, 4, 10), 5, 2, 0);
  de("maceta", new THREE.BoxGeometry(0.6, 0.8, 0.6), 4.4, 0.4, 0.5);
  de("silla", new THREE.BoxGeometry(0.6, 0.8, 0.6), 3.5, 0.4, 3);
  de("suelo", new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), 0, 0, 0);
  de("rama", new THREE.BoxGeometry(1, 1, 1), 20, 5, 0);
  return g;
}
const ESTE: Hueco = { desde: { x: 3.5, y: 0 }, dir: { x: 1, y: 0 }, muro: 1.3, fuera: 2 };
/** Whether something stands between inside and outside at that height, `z` to the side. */
const topa = (g: THREE.Object3D, y: number, z: number): boolean => {
  g.updateMatrixWorld(true);
  return new THREE.Raycaster(new THREE.Vector3(3.7, y, z), new THREE.Vector3(1, 0, 0), 0, 3).intersectObject(g, true).length > 0;
};

describe("los huecos de puerta en el modelo de una sala", () => {
  it("abre el muro en el hueco, a su ancho y su alto, y lo deja entero alrededor", () => {
    const g = sala();
    expect(topa(g, 1.5, 0)).toBe(true);
    abrirHuecos(g, [ESTE], 8);
    for (const z of [-1.2, 0, 1.2]) for (const y of [0.3, 1.5, 2.4]) expect(topa(g, y, z), `${y} ${z}`).toBe(false);
    for (const [y, z] of [[3, 0], [1.5, 1.6], [1.5, -1.6], [1.5, 4]] as const) expect(topa(g, y, z), `${y} ${z}`).toBe(true);
  });
  it("quita entero lo que estorba en el hueco, y no toca lo demás; lo que queda lejos de la sala se va", () => {
    const g = sala();
    abrirHuecos(g, [ESTE], 8);
    const n = (k: string): number => (g.getObjectByName(k) as THREE.Mesh).geometry.index!.count;
    expect([n("maceta"), n("silla"), n("suelo"), n("rama")]).toEqual([0, 36, 6, 0]);
  });
  it("abre dos puertas en la misma sala, también cuando se cruzan en un mismo muro", () => {
    const g = sala();
    abrirHuecos(g, [ESTE, { ...ESTE, desde: { x: 3.5, y: 3.4 } }], 8);
    expect(topa(g, 1.5, 0)).toBe(false);
    expect(topa(g, 1.5, -3.4)).toBe(false);
    expect(topa(g, 1.5, -1.7)).toBe(true);
  });
});
