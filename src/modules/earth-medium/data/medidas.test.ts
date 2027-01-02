// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import medidas from "./medidas.json";

interface Medida {
  readonly altoM: number;
  readonly bajoM: number;
  readonly gruesoM: number;
  readonly radioM: readonly number[];
  readonly troncos: readonly (readonly [number, number, number])[];
}
const FIGURAS = ["comandante", "mini"];
const islas = Object.entries(medidas as unknown as Record<string, Medida>).filter(([k]) => !FIGURAS.includes(k));

describe("earth medio: las islas-árbol, medidas al hacerlas (tools/blender/rts_tierra.py)", () => {
  it("son las diez, cada una con su modelo", () => {
    expect(islas.map(([k]) => k).sort()).toEqual(["alimentacion", "ciencias", "convivencia", "energia", "entrenamiento", "hidrica", "hospital", "maestro", "residencias", "taller"]);
    for (const k of Object.keys(medidas)) {
      const f = `public/modelos/tierra/tierra-${k}.glb.gz`;
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size, f).toBeLessThan(1.5 * 1024 * 1024);
    }
  });
  it("por debajo pasan los gigantes: 25 m libres de alto y 20 entre tronco y tronco", () => {
    for (const [k, m] of islas) {
      expect(m.bajoM - m.gruesoM, k).toBeGreaterThanOrEqual(25);
      m.troncos.forEach(([x, z, r], i) =>
        m.troncos.slice(i + 1).forEach(([x2, z2, r2]) => expect(Math.hypot(x - x2, z - z2) - r - r2, `${k}, tronco ${i}`).toBeGreaterThanOrEqual(20)),
      );
    }
  });
});
