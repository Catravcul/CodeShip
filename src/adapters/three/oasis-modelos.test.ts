import { describe, expect, it } from "vitest";

/** The underground sanctuary's light models (tools/blender/rts_oasis.py), read as the war does: their meshes by name, their boxes and their triangles. */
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
const proporcion = ({ min, max }: Caja) => max[1]! / Math.max(max[0]! - min[0]!, max[2]! - min[2]!);

describe("los modelos de guerra del oasis", () => {
  // Berón 2026-12-28: «son de agarrarse a paredes y techos». The rock goes apart, so that it can be left out at the surface and in the sea.
  it.each(["maestro", "residencias", "entrenamiento", "ciencias", "convivencia", "alimentacion", "cultivo"])("oasis-%s: su tela, su roca aparte y su proporción", async (nombre) => {
    const id = `oasis-${nombre}`;
    const { cajas, triangulos } = await lee(id);
    expect(cajas.has(`${id}-tela`)).toBe(true);
    expect(cajas.has(`${id}-roca`)).toBe(true);
    const cuerpo = cajas.get(id)!;
    expect(proporcion(cuerpo)).toBeGreaterThanOrEqual(0.9);
    expect(proporcion(cuerpo)).toBeLessThanOrEqual(1.35);
    // y 0 is the ground: only the stones of its pool's shore are sunk in it, some 2 of its 100 m
    expect(cuerpo.min[1]!).toBeGreaterThanOrEqual(-2.5);
    // the rock is behind it, never before it
    expect(cajas.get(`${id}-roca`)!.max[2]!).toBeLessThan(cuerpo.max[2]!);
    expect(triangulos).toBeLessThan(50_000);
  });
  // «los colosales no se construyen»: they stand by themselves, with no rock and no banner.
  it.each(["oasis-comandante", "oasis-comandante-fuego"])("%s: de pie solo, sin roca ni tela", async (id) => {
    const { cajas, triangulos } = await lee(id);
    expect(cajas.has(`${id}-roca`)).toBe(false);
    expect(cajas.has(`${id}-tela`)).toBe(false);
    expect(proporcion(cajas.get(id)!)).toBeGreaterThanOrEqual(0.84);
    expect(proporcion(cajas.get(id)!)).toBeLessThanOrEqual(1.33);
    expect(triangulos).toBeLessThan(50_000);
  });
  it.each(["oasis-mini-agua", "oasis-mini-fuego", "oasis-minis", "oasis-minis-2", "oasis-minis-3"])("%s es ligero: se dibuja muchas veces", async (id) => {
    expect((await lee(id)).triangulos).toBeLessThan(5000);
  });
});
