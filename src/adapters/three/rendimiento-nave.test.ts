import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { colossalTrees } from "@modules/aerial-sanctuary/data/montana";
import { buildGiantTrees, racemeFarGeometry, racemeGeometry, RACEME_NEAR_M } from "./s3-giant-trees";
import { bakeFigure, FarFigure, FIGURE_FAR_M } from "./figura-lejana";
import { depthOptions, initialResolution, RESOLUTION_RULE, stepResolution } from "./resolucion-dinamica";
import { CubeFigure } from "./interior/figure";

/** T17 (docs/design/rendimiento-nave.md): what the hall draws less of, and that it still draws all of it. */
const tris = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.attributes.position!.count) / 3;

describe("los racimos de las glicinias: enteros cerca, un bloque lejos", () => {
  it("un racimo cerca son sus tres bloques sin las dos tapas tapadas (32 triángulos); lejos, un bloque (12)", () => {
    expect(tris(racemeGeometry())).toBe(32);
    expect(tris(racemeFarGeometry())).toBe(12);
  });
  it("el bloque lejano ocupa lo mismo: de la rama a la punta y del ancho de arriba", () => {
    const n = racemeGeometry();
    const f = racemeFarGeometry();
    n.computeBoundingBox();
    f.computeBoundingBox();
    expect(f.boundingBox!.max.y).toBeCloseTo(n.boundingBox!.max.y, 5);
    expect(f.boundingBox!.min.y).toBeCloseTo(n.boundingBox!.min.y, 5);
    expect(f.boundingBox!.max.x).toBeLessThanOrEqual(n.boundingBox!.max.x + 1e-6);
    expect(f.boundingBox!.max.x).toBeGreaterThan(0.45);
  });
  it("cada racimo se dibuja una vez, cerca o lejos según la cámara, y ninguno se pierde", () => {
    const def = colossalTrees();
    const g = buildGiantTrees(def.map((t) => ({ def: { id: t.id, label: t.id }, x: 0, z: 0, top: 0 })));
    expect(g.lods.length).toBe(def.length);
    const t0 = def[0]!;
    const cam = new THREE.Vector3(t0.racemes[0]!.p.x + 30, t0.racemes[0]!.p.y, t0.racemes[0]!.p.z);
    g.update(cam);
    g.lods.forEach((l, i) => {
      expect(l.near.count + l.far.count).toBe(def[i]!.racemes.length);
      const m = new THREE.Matrix4();
      const p = new THREE.Vector3();
      for (let k = 0; k < l.near.count; k++) {
        l.near.getMatrixAt(k, m);
        expect(p.setFromMatrixPosition(m).distanceTo(cam)).toBeLessThan(RACEME_NEAR_M + 20);
      }
    });
    expect(g.lods[0]!.near.count).toBeGreaterThan(0);
    // Far off, every raceme is the simple block.
    g.update(new THREE.Vector3(1e5, 0, 1e5));
    for (const l of g.lods) expect(l.near.count).toBe(0);
  });
});

describe("presupuesto de los árboles colosales (que no vuelva a subir)", () => {
  it("vistos de lejos (madera, hojas y racimos simples), los siete caben en 550 000 triángulos (hoy ~490 000)", () => {
    const def = colossalTrees();
    const g = buildGiantTrees(def.map((t) => ({ def: { id: t.id, label: t.id }, x: 0, z: 0, top: 0 })));
    g.update(new THREE.Vector3(1e5, 0, 1e5));
    let n = 0;
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      n += tris(m.geometry) * ((m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1);
    });
    expect(n).toBeLessThan(550_000);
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
