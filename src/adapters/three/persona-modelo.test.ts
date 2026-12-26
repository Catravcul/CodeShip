// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { forwardKinematics, JOINTS, restBody } from "@modules/body/domain/skeleton";
import * as THREE from "three";
import { articulacionesDe, estrechar, PERSONAS_MODELADAS, TALLE } from "./persona-modelo";

/** The JSON chunk of a binary glTF. */
function jsonDeGlb(ruta: string): { nodes: { name: string; mesh?: number }[]; skins: { joints: number[] }[] } {
  const b = readFileSync(ruta);
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
}

describe("los modelos de Blender de las personas", () => {
  // Con un hueso de más, el juego descarta el modelo sin avisar y se queda con la figura esculpida
  // (Blender añade «neutral_bone» si algún punto de la malla no tiene peso).
  it.each(PERSONAS_MODELADAS)("%s usa solo las articulaciones del juego", (id) => {
    const g = jsonDeGlb(`public/modelos/personas/${id}.glb`);
    expect(g.skins.length).toBeGreaterThan(0);
    const huesos = new Set(g.skins.flatMap((s) => s.joints.map((j) => g.nodes[j]!.name)));
    expect([...huesos].filter((h) => !(JOINTS as readonly string[]).includes(h))).toEqual([]);
  });

  // With a uniform on, uniforme-modelo.ts keeps by name what belongs to the head.
  it.each(["kushal", "nevaeh", "domenica"] as const)("%s guarda sus pendientes con el uniforme puesto", (id) => {
    const partes = jsonDeGlb(`public/modelos/personas/${id}.glb`).nodes.filter((n) => n.mesh !== undefined).map((n) => n.name);
    expect(partes).toContain("pendientes");
  });

  it("un uniforme se estrecha a su talle: el tronco se encoge y el brazo se acerca entero", () => {
    const talle = { hombro: 0.14, tronco: 0.75, brazo: 0.5, abre: 0.1, cabeza: 0.9 };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([0.2, 1.1, 0.1, 0.22, 1.42, 0, -0.26, 1.42, 0, 0.1, 1.69, 0], 3));
    geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute([0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0], 4));
    geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
    const p = estrechar(geo, ["Chest", "ShoulderLeft", "ShoulderRight", "Head"], talle).getAttribute("position");
    expect(p.getX(0)).toBeCloseTo(0.15);
    expect(p.getZ(0)).toBeCloseTo(0.075);
    expect(p.getX(1)).toBeCloseTo(0.14);
    expect(p.getX(2)).toBeCloseTo(-0.16);
    expect(p.getX(3)).toBeCloseTo(0.09);
    expect(p.getY(3)).toBeCloseTo(1.67);
    expect(geo.getAttribute("position").getX(0)).toBeCloseTo(0.2);
  });

  it("un uniforme se abulta por detrás sobre los glúteos de quien los tiene marcados, y no por delante", () => {
    const talle = { hombro: 0.14, tronco: 1, brazo: 1, abre: 0, cabeza: 1, gluteo: 0.03 };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([0.08, 0.94, -0.1, 0.08, 0.94, 0.1, 0.08, 1.3, -0.1], 3));
    geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4));
    geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
    const p = estrechar(geo, ["Hips"], talle).getAttribute("position");
    expect(p.getZ(0)).toBeCloseTo(-0.13);
    expect(p.getZ(1)).toBeCloseTo(0.1);
    expect(p.getZ(2)).toBeCloseTo(-0.1, 4);
  });

  it("los hombros del juego son los de su ficha de Blender", () => {
    const py: string = readFileSync("tools/blender/persona_realista.py", "utf8");
    const fichas = [...py.matchAll(/^ {4}"(\w+)": dict\(base=[^\n]*\n\s+talle=dict\(brazo=\(([\d.]+), ([\d.]+), ([\d.]+)\), cabeza=\(([\d.]+)/gm)].map((m) => [m[1], +m[2]!, +m[3]!, +m[4]!, +m[5]!]);
    expect(fichas.length).toBeGreaterThan(0);
    expect(fichas.sort()).toEqual(Object.entries(TALLE).map(([id, t]) => [id, t.hombro, t.brazo, t.abre, t.cabeza]).sort());
  });

  it("las asanas se resuelven desde los hombros de cada uno", () => {
    const spec = { joints: articulacionesDe("nevaeh") };
    const mundo = forwardKinematics(spec, restBody(spec));
    expect(mundo.HandLeft.p.x).toBeCloseTo(TALLE.nevaeh!.hombro);
    expect(mundo.HandRight.p.x).toBeCloseTo(-TALLE.nevaeh!.hombro);
  });
});
