import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JOINTS } from "@modules/body/domain/skeleton";
import { PERSONAS_MODELADAS } from "./persona-modelo";

/** The JSON chunk of a binary glTF. */
function jsonDeGlb(ruta: string): { nodes: { name: string }[]; skins: { joints: number[] }[] } {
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
});
