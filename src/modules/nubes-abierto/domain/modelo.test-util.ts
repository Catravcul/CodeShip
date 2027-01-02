// @ts-expect-error: node's fs, for tests only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: the same, zlib
import { gunzipSync } from "node:zlib";

/** The corners of some meshes of a model of ours (plain floats, 16 or 32-bit indices), three to a triangle. */
export function corners(modelo: string, mallas: readonly string[], carpeta = "nubes"): Float32Array {
  const b = gunzipSync(readFileSync(`public/modelos/${carpeta}/${modelo}.glb.gz`)) as Uint8Array;
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const n = d.getUint32(12, true);
  interface Gltf {
    meshes: { name: string; primitives: { attributes: { POSITION: number }; indices: number }[] }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
  }
  const g = JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + n))) as Gltf;
  const en = (a: number): { o: number; paso: number; tipo: number; n: number } => {
    const q = g.accessors[a]!;
    const v = g.bufferViews[q.bufferView]!;
    return { o: 28 + n + (v.byteOffset ?? 0) + (q.byteOffset ?? 0), paso: v.byteStride ?? 12, tipo: q.componentType, n: q.count };
  };
  const out: number[] = [];
  for (const m of g.meshes) {
    if (!mallas.includes(m.name)) continue;
    for (const p of m.primitives) {
      const [v, x] = [en(p.attributes.POSITION), en(p.indices)];
      for (let k = 0; k < x.n; k++) {
        const i = x.tipo === 5125 ? d.getUint32(x.o + k * 4, true) : d.getUint16(x.o + k * 2, true);
        for (let c = 0; c < 3; c++) out.push(d.getFloat32(v.o + i * v.paso + c * 4, true));
      }
    }
  }
  return Float32Array.from(out);
}
