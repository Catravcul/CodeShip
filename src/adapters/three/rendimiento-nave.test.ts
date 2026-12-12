import { ARBOLES_COLOSALES } from "@modules/aerial-sanctuary/data/arboles-colosales";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { colossalTrees, naveTowers } from "@modules/aerial-sanctuary/data/montana";
import { buildGiantTrees, woodOf } from "./s3-giant-trees";
import { bakeFigure, FarFigure, FIGURE_FAR_M } from "./figura-lejana";
import { depthOptions, initialResolution, RESOLUTION_RULE, stepResolution } from "./resolucion-dinamica";
import { CubeFigure } from "./interior/figure";

/** T17 (docs/design/rendimiento-nave.md): what the hall draws less of, and that it still draws all of it. */
const tris = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.attributes.position!.count) / 3;

describe.runIf(ARBOLES_COLOSALES.activos)("(sin árboles desde D56) presupuesto de los árboles colosales (T52, D44: cedros de la pared; no más que los siete cedros de T43–T46)", () => {
  it("todos los de la pared, enteros (madera, ramas, ramillas y raíces), y las raíces a flote, en menos de 58 600 triángulos y 6 llamadas de dibujo, una por cara (los siete cedros del lago: 58 600 y 7; antes, glicinias: 333 000–493 000 y 15–22)", () => {
    const def = colossalTrees();
    const g = buildGiantTrees(naveTowers().map((t) => ({ def: { id: t.id, label: t.id }, x: t.x, z: t.z, top: 0 })));
    let n = 0;
    let calls = 0;
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      calls++;
      n += tris(m.geometry) * ((m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1);
    });
    expect(def.length).toBeGreaterThan(15);
    expect(n).toBeLessThan(58_600);
    expect(calls).toBeLessThanOrEqual(6);
  });
  it("la madera, negra con reflejos plateados: arriba plata, a los lados la corteza oscura, debajo casi negro", () => {
    const geo = woodOf(colossalTrees()[0]!.wood);
    const n = geo.attributes.normal!;
    const c = geo.attributes.color!;
    const lum = (i: number) => 0.3 * c.getX(i) + 0.6 * c.getY(i) + 0.1 * c.getZ(i);
    let upL = 0;
    let sideL = 0;
    for (let i = 0; i < n.count; i++) {
      if (n.getY(i) > 0.95) upL = Math.max(upL, lum(i));
      if (Math.abs(n.getY(i)) < 0.05) sideL = Math.max(sideL, lum(i));
    }
    expect(upL).toBeGreaterThan(0.3);
    expect(sideL).toBeLessThan(0.05);
  });
});

describe("las personas lejanas en una sola llamada de dibujo", () => {
  it("la figura fundida tiene todas sus piezas a la vista, en su sitio", () => {
    const fig = new CubeFigure(0xc68642, 0x3355aa, 0x2b1b10, true);
    const rig = new THREE.Group();
    rig.add(fig.root);
    let verts = 0;
    let meshes = 0;
    fig.root.traverse((o) => {
      const m = o as THREE.Mesh;
      let shown = true;
      for (let p: THREE.Object3D | null = o; p && p !== rig; p = p.parent) if (!p.visible) shown = false;
      if (m.isMesh && shown && !(m.material as THREE.Material).transparent) {
        meshes++;
        verts += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position!.count;
      }
    });
    expect(meshes).toBeGreaterThan(8);
    const g = bakeFigure(fig.root, rig)!;
    expect(g.attributes.position!.count).toBe(verts);
    g.computeBoundingBox();
    const box = new THREE.Box3().setFromObject(fig.root);
    expect(g.boundingBox!.min.distanceTo(box.min)).toBeLessThan(0.05);
    expect(g.boundingBox!.max.distanceTo(box.max)).toBeLessThan(0.05);
  });
  it("cerca se ve la figura articulada; lejos, su doble fundido", () => {
    const fig = new CubeFigure(0xc68642, 0x3355aa, 0x2b1b10, false);
    const rig = new THREE.Group();
    rig.add(fig.root);
    const f = new FarFigure(fig.root, rig);
    const at = new THREE.Vector3();
    f.update(new THREE.Vector3(0, 1, FIGURE_FAR_M - 5), at);
    expect([fig.root.visible, f.far!.visible]).toEqual([true, false]);
    f.update(new THREE.Vector3(0, 1, FIGURE_FAR_M + 5), at);
    expect([fig.root.visible, f.far!.visible]).toEqual([false, true]);
  });
});

describe("la resolución dinámica: nítida salvo que menos píxeles paguen (T32, D11)", () => {
  const at = (ratio: number) => ({ ...initialResolution(), ratio });
  it("baja un paso solo si pasa de 45 ms (menos de 22 fps), nunca por debajo de 1,5", () => {
    expect(RESOLUTION_RULE.slowMs).toBe(45);
    expect(RESOLUTION_RULE.min).toBe(1.5);
    expect(stepResolution(at(2), 50, 2, 10).ratio).toBe(1.75);
    expect(stepResolution(at(1.5), 80, 2, 10).ratio).toBe(1.5);
  });
  it("a 40 ms (25 fps) ya no baja: se queda nítida", () => {
    expect(stepResolution(at(2), 40, 2, 10).ratio).toBe(2);
  });
  it("si bajar no gana un 10 %, vuelve a la nitidez y no lo intenta en un minuto (la lentitud no eran los píxeles)", () => {
    const down = stepResolution(at(2), 50, 2, 10);
    expect(down.trial).toEqual({ from: 2, meanMs: 50 });
    const back = stepResolution(down, 47, 2, 12);
    expect(back.ratio).toBe(2);
    expect(back.noPayUntil).toBe(12 + RESOLUTION_RULE.holdS);
    expect(stepResolution(back, 50, 2, 30).ratio).toBe(2);
    expect(stepResolution(back, 50, 2, 80).ratio).toBe(1.75);
  });
  it("si bajar gana, se queda, y puede bajar otro paso si sigue lenta", () => {
    const down = stepResolution(at(2), 60, 2, 10);
    const kept = stepResolution(down, 50, 2, 12);
    expect([kept.ratio, kept.trial]).toEqual([1.75, undefined]);
    expect(stepResolution(kept, 50, 2, 14).ratio).toBe(1.5);
  });
  it("sube tras seis segundos por debajo de 30 ms, y no a la que fue lenta hace menos de un minuto", () => {
    let s = at(1.5);
    for (const t of [10, 12]) s = stepResolution(s, 25, 2, t);
    expect(s.ratio).toBe(1.5);
    expect(stepResolution(s, 25, 2, 14).ratio).toBe(1.75);
    const slow = { ...s, tooSlow: new Map([[1.75, 0]]) };
    expect(stepResolution(slow, 25, 2, 30).ratio).toBe(1.5);
    expect(stepResolution(slow, 25, 2, 90).ratio).toBe(1.75);
  });
  it("entre medias se queda como está", () => {
    expect(stepResolution({ ...at(2), goodS: 20 }, 35, 2, 10).ratio).toBe(2);
  });
});

describe("la profundidad: invertida donde se pueda (sin escribir la profundidad en cada píxel)", () => {
  it("por defecto pide la invertida y, si el navegador no la tiene, la logarítmica de siempre", () => {
    expect(depthOptions(null)).toEqual({ reversedDepthBuffer: true, logarithmicDepthBuffer: true });
  });
  it("para comparar: solo la logarítmica (antes de T32) o ninguna", () => {
    expect(depthOptions("log")).toEqual({ reversedDepthBuffer: false, logarithmicDepthBuffer: true });
    expect(depthOptions("normal")).toEqual({ reversedDepthBuffer: false, logarithmicDepthBuffer: false });
  });
});
