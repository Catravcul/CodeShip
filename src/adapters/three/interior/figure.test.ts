import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { asanaById } from "@modules/body/data/asanas";
import { CubeFigure, personFigure } from "./figure";

const meshes = (f: CubeFigure) => {
  let n = 0;
  f.root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) n++;
  });
  return n;
};
/** World-space centres of every box, rounded (to compare looks). */
const boxes = (f: CubeFigure) => {
  f.root.updateMatrixWorld(true);
  const out: string[] = [];
  f.root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) out.push(o.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(3)).join(","));
  });
  return out.sort();
};

describe("CubeFigure on Cold Sanctuary's skeleton (docs/design/esqueleto.md)", () => {
  it("stands as tall as the cube figure did, soles on the floor, in a few draw calls (sculpted parts, 2026-11-28)", () => {
    const f = new CubeFigure(0xe8b48f, 0x2f7f8f, 0xb9a3d9, true);
    expect(meshes(f)).toBeLessThanOrEqual(22);
    f.root.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(f.root);
    expect(bb.min.y).toBeCloseTo(0, 2);
    expect(bb.max.y).toBeGreaterThan(1.78);
    expect(bb.max.y).toBeLessThan(1.84);
  });

  it("dresses anyone as themself: Nevaeh's bolero, corset and boots come off under an outfit and back after", () => {
    const f = personFigure("Nevaeh");
    const seen = () => {
      let n = 0;
      f.root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && o.visible) n++;
      });
      return n;
    };
    const own = seen();
    f.wear({ label: "Bata", top: 0xffffff, pants: 0xffffff, shoes: 0xffffff });
    expect(seen()).toBeLessThan(own);
    f.wear(undefined);
    expect(seen()).toBe(own);
  });

  it("an asana drives every joint, rests on the floor and reports palms and soles", () => {
    const f = new CubeFigure();
    f.asana(asanaById("uttanasana-flexion-adelante")!, 1);
    for (let i = 0; i < 90; i++) f.update(1 / 60);
    expect(f.asanaArrived).toBe(true);
    const c = f.contacts()!;
    expect(c.HandLeft).toBeLessThan(0.035);
    expect(c.FootRight).toBeLessThan(0.035);
    expect(f.breath).toMatch(/inhala|exhala/);
    // The hand the step visuals use follows the skeleton.
    f.root.updateMatrixWorld(true);
    expect(f.handWorld(0, new THREE.Vector3()).y).toBeLessThan(0.1);
  });

  it("gestures take over again after yoga, with the extra joints back at rest", () => {
    const fresh = boxes(new CubeFigure());
    const f = new CubeFigure();
    f.asana(asanaById("bhujangasana-cobra")!, 0.5);
    for (let i = 0; i < 60; i++) f.update(1 / 60);
    f.pose("stand");
    for (let i = 0; i < 600; i++) f.update(1 / 60, 10);
    expect(f.currentAsana).toBeUndefined();
    expect(f.contacts()).toBeUndefined();
    expect(boxes(f)).toEqual(fresh);
  });

  const lleva = (f: CubeFigure, hace: (i: number) => void) => {
    for (let i = 0; i < 90; i++) hace(i), f.update(0.05, 10);
  };
  const FINALES = ["ForearmLeft", "ForearmRight", "ShinLeft", "ShinRight", "ShoulderLeft", "ShoulderRight", "ThighLeft", "ThighRight"] as const;

  it("swims in deep water laid along her way at her middle, upright straight up", () => {
    const f = new CubeFigure(0xe8b48f, 0x2f7f8f, 0xb9a3d9, true);
    lleva(f, (i) => f.bucea(i * 0.1, true, { climb: 0 }));
    expect(f.root.rotation.x).toBeCloseTo(Math.PI / 2, 2);
    expect(f.root.position.y).toBeCloseTo(0.9, 2);
    lleva(f, (i) => f.bucea(i * 0.1, true, { climb: Math.PI / 2, superhero: true }));
    expect(f.root.rotation.x).toBeCloseTo(0, 2);
  });

  it("flies without moving a limb (Berón 2026-12-30: «el vuelo no será nadando»): only leaning where it goes", () => {
    const f = new CubeFigure();
    for (const [rumbo, rapido] of [[{ adelante: 0, lado: 0 }, false], [{ adelante: 1, lado: 0 }, true], [{ adelante: 0, lado: 1 }, false]] as const) {
      let i0 = 0;
      lleva(f, () => f.fly((i0 += 0.05), rumbo, rapido));
      const antes = FINALES.map((j) => f.articulaciones[j].quaternion.clone());
      let mueve = 0;
      for (let k = 0; k < 120; k++) {
        f.fly((i0 += 0.05), rumbo, rapido);
        f.update(0.05, 10);
        FINALES.forEach((j, n) => (mueve = Math.max(mueve, f.articulaciones[j].quaternion.angleTo(antes[n]!))));
      }
      expect(mueve).toBeLessThan(0.1);
      // Leaning, never lying as one who swims.
      expect(f.root.rotation.x).toBeLessThan(Math.PI / 3);
      expect(f.root.rotation.x > 0.2).toBe(rumbo.adelante > 0);
      expect(f.root.rotation.z > 0.1).toBe(rumbo.lado > 0);
    }
    f.pose("stand");
    lleva(f, () => undefined);
    expect(f.root.rotation.z).toBeCloseTo(0, 3);
  });
});
