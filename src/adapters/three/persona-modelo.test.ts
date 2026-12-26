// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JOINTS } from "@modules/body/domain/skeleton";
import { PERSONAS_MODELADAS } from "./persona-modelo";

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
});
