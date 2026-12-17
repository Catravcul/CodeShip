import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { bergGeometry, floeGeometry, islandGeometry, mountainsGeometry } from "./s1-hielo";
import { ICEBERGS_GLACIARES, MONTES } from "@modules/sanctuary-one/data/hielo-glaciar";
import { VARADO, tabularBerg } from "@modules/sanctuary-one/data/iceberg";

const box = (g: THREE.BufferGeometry) => {
  g.computeBoundingBox();
  return g.boundingBox!;
};
const finite = (g: THREE.BufferGeometry) => Array.from(g.getAttribute("position").array as Float32Array).every(Number.isFinite);

describe("el hielo esculpido (s1-hielo)", () => {
  it("cada iceberg de glaciar: sin NaN, de su altura y su largo, con colores por cara", () => {
    for (const b of ICEBERGS_GLACIARES) {
      const g = bergGeometry(b);
      expect(finite(g), b.id).toBe(true);
      const bb = box(g);
      expect(bb.max.y, b.id).toBeGreaterThan(b.height * 0.7);
      expect(bb.max.y, b.id).toBeLessThan(b.height * 1.25);
      expect(bb.max.x - bb.min.x + (bb.max.z - bb.min.z), b.id).toBeGreaterThan(b.length * 0.8);
      expect(g.getAttribute("color").count).toBe(g.getAttribute("position").count);
    }
  });

  it("la isla de hielo varada: sus paredes esculpidas no salen de sus sólidos (se anda por sus cubiertas)", () => {
    const g = islandGeometry(VARADO);
    expect(finite(g)).toBe(true);
    const bb = box(g);
    const xs = tabularBerg(VARADO).blocks;
    const x1 = Math.max(...xs.map((b) => b.x1));
    // Over the water: at most the noise's half metre beyond its walls (under it, the submerged shelf).
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) expect(p.getX(i)).toBeLessThan(x1 + 1);
    expect(bb.max.y).toBeLessThanOrEqual(VARADO.freeboard + 0.5);
  });

  it("los témpanos con sus bordes rotos y los montes del fiordo, sin NaN", () => {
    for (const id of ["banquisa-anual", "banquisa-plurianual", "banquisa-placa"]) expect(finite(floeGeometry(id)!), id).toBe(true);
    const m = mountainsGeometry();
    expect(finite(m)).toBe(true);
    expect(box(m).max.y).toBeLessThanOrEqual(MONTES.pico[1] + 1);
  });
});
