import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { bakeFigure } from "./figura-lejana";

describe("una figura de lejos", () => {
  it("se funde en una malla aunque su cara tenga expresiones (morphs) y el cuerpo no", () => {
    const root = new THREE.Group();
    const cara = new THREE.BoxGeometry();
    cara.morphAttributes.position = [cara.attributes.position!.clone() as THREE.BufferAttribute];
    cara.morphTargetsRelative = true;
    root.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()), new THREE.Mesh(cara, new THREE.MeshBasicMaterial()));
    expect(bakeFigure(root)?.attributes.position!.count).toBe(72);
  });
});
