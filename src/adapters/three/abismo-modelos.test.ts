import { describe, expect, it } from "vitest";

/** The sea bed's light models (tools/blender/rts_abismo.py, rts_abismo_ciudad.py), read as the war does: their meshes by name, their boxes and their triangles. */
interface Caja { readonly min: readonly number[]; readonly max: readonly number[] }
async function lee(id: string): Promise<{ readonly cajas: ReadonlyMap<string, Caja>; readonly triangulos: number }> {
  // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
  const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string): Uint8Array<ArrayBuffer> };
  const flujo = new Blob([readFileSync(`public/modelos/guerra/${id}.glb.gz`)]).stream().pipeThrough(new DecompressionStream("gzip"));
  const glb = await new Response(flujo).arrayBuffer();
  const largo = new DataView(glb).getUint32(12, true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(glb, 20, largo))) as {
    meshes: { name: string; primitives: { attributes: { POSITION: number }; indices: number }[] }[];
    accessors: { count: number; min: number[]; max: number[] }[];
  };
  return {
    cajas: new Map(j.meshes.map((m) => [m.name, j.accessors[m.primitives[0]!.attributes.POSITION]!])),
    triangulos: j.meshes.reduce((s, m) => s + j.accessors[m.primitives[0]!.indices]!.count / 3, 0),
  };
}

describe("los modelos de guerra del abismo", () => {
  // Taller than wide, as the war's common sizes ask (Berón 2026-12-27: «que no exista tanta diferencia notoria entre edificios ni el área que ocupan»).
  it.each([
    ["abismo-comandante", 0.9, 1.3],
    ["abismo-maestro", 0.9, 1.3],
    ["abismo-residencias", 1, 1.4],
    ["abismo-entrenamiento", 1, 1.4],
    ["abismo-ciencias", 1, 1.4],
    ["abismo-cultivo", 1, 1.4],
    ["abismo-convivencia", 1, 1.4],
    ["abismo-taller", 1, 1.4],
    ["abismo-ingenieria", 1, 1.4],
  ] as const)("%s: su cristal, su tela y su proporción", async (id, minimo, maximo) => {
    const { cajas, triangulos } = await lee(id);
    expect(cajas.has(`${id}-vidrio`)).toBe(true);
    // The Commander flies no banner; every building does, to take its side's colour.
    expect(cajas.has(`${id}-tela`)).toBe(id !== "abismo-comandante");
    const { min, max } = cajas.get(id)!;
    const proporcion = max[1]! / Math.max(max[0]! - min[0]!, max[2]! - min[2]!);
    expect(proporcion).toBeGreaterThanOrEqual(minimo);
    expect(proporcion).toBeLessThanOrEqual(maximo);
    expect(min[1]!).toBeGreaterThanOrEqual(-0.5);
    expect(triangulos).toBeLessThan(50_000);
  });
  it("el mini del Comandante es ligero: está en cada punto clave de su tierra", async () => {
    expect((await lee("abismo-mini")).triangulos).toBeLessThan(4000);
  });
});
