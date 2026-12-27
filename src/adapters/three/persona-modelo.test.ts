// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { forwardKinematics, JOINTS, restBody } from "@modules/body/domain/skeleton";
import * as THREE from "three";
import type { Figura, Figuras } from "./figura";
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

  it("un uniforme toma la figura real de quien lo lleva, altura por altura: cintura, cadera y glúteos", () => {
    const y = [0.9, 1.0, 1.1];
    const fila = (v: number) => [v, v, v];
    const maniqui: Figura = { entrepierna: 0.5, y, y1: y, w: fila(0.2), f: fila(0.1), b: fila(0.1), px: fila(0.1), pw: fila(0.1), pf: fila(0.1), pb: fila(0.1), brazo: [0.9, 1.1], ax: fila(0.3), aw: fila(0.05), az: fila(0), ad: fila(0.05) };
    const suya: Figura = { ...maniqui, y1: [0.9, 1.05, 1.1], w: [0.2, 0.15, 0.1], b: [0.12, 0.1, 0.05], ax: fila(0.2), aw: fila(0.04), az: fila(-0.01) };
    const talle = { hombro: 0.14, tronco: 0.75, brazo: 1, abre: 0, cabeza: 1 };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([0.2, 0.9, -0.1, 0.2, 1.0, 0.1, 0.2, 1.1, -0.1], 3));
    geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4));
    geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
    const p = estrechar(geo, ["Hips"], talle, { de: maniqui, a: suya }).getAttribute("position");
    expect([p.getX(0), p.getY(0), p.getZ(0)].map((v) => +v.toFixed(4))).toEqual([0.2, 0.9, -0.12]);   // the buttocks stand out behind
    expect([p.getX(1), p.getY(1), p.getZ(1)].map((v) => +v.toFixed(4))).toEqual([0.15, 1.05, 0.1]);   // the hip, higher; the front as it was
    expect([p.getX(2), p.getY(2), p.getZ(2)].map((v) => +v.toFixed(4))).toEqual([0.1, 1.1, -0.05]);   // the waist, half as wide
  });

  it("la manga de un uniforme va adonde cuelga su brazo y toma su grosor, sin regla por persona", () => {
    const fila = (v: number) => [v, v, v];
    const maniqui: Figura = { entrepierna: 0.5, y: [0.9, 1.0, 1.1], y1: [0.9, 1.0, 1.1], w: fila(0.2), f: fila(0.1), b: fila(0.1), px: fila(0.1), pw: fila(0.1), pf: fila(0.1), pb: fila(0.1), brazo: [0.9, 1.1], ax: fila(0.3), aw: fila(0.05), az: fila(0), ad: fila(0.05) };
    const suya: Figura = { ...maniqui, ax: fila(0.2), aw: fila(0.04), az: fila(-0.01), ad: fila(0.03) };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([0.35, 1.0, 0.05, -0.35, 1.0, 0.05], 3));
    geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0], 4));
    geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0], 4));
    const p = estrechar(geo, ["ForearmLeft"], undefined, { de: maniqui, a: suya }).getAttribute("position");
    expect([p.getX(0), p.getY(0), p.getZ(0)].map((v) => +v.toFixed(4))).toEqual([0.24, 1, 0.02]);
    expect([p.getX(1), p.getY(1), p.getZ(1)].map((v) => +v.toFixed(4))).toEqual([-0.24, 1, 0.02]);
    expect(estrechar(geo, ["ForearmLeft"])).toBe(geo);                                                // nothing to fit
  });

  it("cada persona con modelo tiene su figura medida, y cada cuerpo base su maniquí (tools/blender/figura.py)", () => {
    const F = JSON.parse(readFileSync("public/modelos/uniformes/figuras.json", "utf8")) as Figuras;
    const todas: [string, Figura | undefined][] = [["maniquí hombre", F.maniquies.hombre], ["maniquí mujer", F.maniquies.mujer], ...PERSONAS_MODELADAS.map((id): [string, Figura | undefined] => [id, F.personas[id]])];
    for (const [id, f] of todas) {
      expect(f, id).toBeDefined();
      for (const k of ["y1", "w", "f", "b", "px", "pw", "pf", "pb", "ax", "aw", "az", "ad"] as const) expect(f![k].length, `${id} ${k}`).toBe(f!.y.length);
      expect(Math.min(...f!.w, ...f!.f, ...f!.b, ...f!.pw, ...f!.aw, ...f!.ad), id).toBeGreaterThan(0);
      expect(f!.brazo[1] - f!.brazo[0], id).toBeGreaterThan(0.4);
    }
  });

  it("los hombros del juego son los de su ficha de Blender", () => {
    const py: string = readFileSync("tools/blender/persona_realista.py", "utf8");
    const fichas = [...py.matchAll(/^ {4}"(\w+)": dict\(base=[^\n]*\n\s+talle=dict\(brazo=\(([\d.]+), ([\d.]+), ([\d.]+)\), cabeza=\(([\d.]+), [\d.]+\), grosor=\(([\d.]+), ([\d.]+)\)/gm)]
      .map((m) => [m[1], +(+m[2]! * +m[6]!).toFixed(3), +(+m[3]! * +m[7]!).toFixed(3), +m[4]!, +m[5]!]);    // (the arms hang `grosor` further out and are that much thicker)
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
