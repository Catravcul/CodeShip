import MEDIDAS from "./medidas.json";

/** The trees that hold an island of ours, in its own metres: [x, z, radius]; the thick one in the middle, back under the building. */
export const TRONCOS_ISLA: readonly (readonly [number, number, number])[] = [[0, -6, 5.5], ...Array.from({ length: 5 }, (_, i): readonly [number, number, number] => [Math.cos(i * 1.2566 + 0.5) * 52, Math.sin(i * 1.2566 + 0.5) * 39, 4.6])];
/** Those of a building's island at their feet, with its model's measures if it has one (tools/blender/rts_tierra.py). */
export const troncosDe = (id: string): readonly (readonly [number, number, number])[] => {
  const m = (MEDIDAS as unknown as Readonly<Record<string, { readonly troncos?: readonly (readonly [number, number, number])[] }>>)[id];
  return m?.troncos ?? TRONCOS_ISLA.map(([x, z, r]) => [x, z, r * 1.75]);
};
