import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { aHueso, tramoDe } from "./uniforme-bestia";

describe("un uniforme sobre una bestia (uniforme-bestia.ts)", () => {
  it("mide el cuerpo de la bestia en su hueso: su centro y su grosor, sin las púas", () => {
    const hueso = new THREE.Group();
    // a limb 0,2 wide and 0,1 deep hanging 1 m down from its joint, off to one side; and a long thin spike
    const miembro = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 0.1, 6, 12, 6));
    miembro.position.set(0.05, -0.5, 0);
    const pua = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.8));
    pua.position.set(0.05, -0.5, 0.4);
    hueso.add(miembro, pua, new THREE.Group());
    const t = tramoDe(hueso, 0, -1);
    expect(t.cx).toBeCloseTo(0.05, 2);
    expect(t.ancho).toBeGreaterThan(0.05);
    expect(t.ancho).toBeLessThanOrEqual(0.1001);
    expect(t.fondo).toBeLessThanOrEqual(0.0501);                          // (the spike comes through the garment)
    expect(tramoDe(hueso, 0, -1, true).cx).toBe(0);
  });

  it("lleva cada tramo de la prenda al hueso de la bestia: su largo y su grosor, con holgura", () => {
    const hueso = new THREE.Group();
    const persona = { arriba: 0.89, abajo: 0.45, cx: 0.1, ancho: 0.08, cz: 0, fondo: 0.09 };          // a thigh
    const bestia = { hueso, arriba: 0, abajo: -0.78, cx: 0.02, ancho: 0.16, cz: -0.01, fondo: 0.18 };
    const m = aHueso(persona, bestia);
    const p = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(m);
    expect(p(0.1, 0.89, 0).y).toBeCloseTo(0);                             // the hip's joint
    expect(p(0.1, 0.45, 0).y).toBeCloseTo(-0.78);                         // the knee's
    expect(p(0.1, 0.6, 0).x).toBeCloseTo(0.02);                           // the limb's middle, at the beast's
    expect(p(0.18, 0.6, 0).x - 0.02).toBeGreaterThan(0.16);               // its skin: outside the beast's
    expect(p(0.18, 0.6, 0).x - 0.02).toBeLessThan(0.16 * 1.2);
    expect(p(0.1, 0.6, 0.09).z + 0.01).toBeGreaterThan(0.18);
  });
});
