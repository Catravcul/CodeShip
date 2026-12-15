import { describe, expect, it } from "vitest";
import { LOBES, isGlacier, onLand } from "./site";
import { landscape } from "./paisaje";
import { buildS1Layout } from "./layout";
import { model } from "./catalog";

/** K6 (Berón 2026-12-15 22:47): the 1's polar area without the land island: a glacier tongue in its place. */
describe("K6: el área polar del 1, sin la isla", () => {
  const L = landscape();
  const glaciar = LOBES.filter((l) => l.r > 0 && isGlacier(l));
  const enGlaciar = (x: number, z: number) => glaciar.some((l) => Math.hypot(x - l.x, z - l.z) < l.r);

  it("no queda tierra: la isla es la lengua del glaciar y el Sur su hielo fijo", () => {
    expect(glaciar.length).toBe(8);
    expect(LOBES.some((l) => l.name.startsWith("Isla:"))).toBe(false);
    const ids = buildS1Layout(1).areas.map((a) => a.id);
    expect(ids).toContain("hielo:Glaciar");
    expect(ids).toContain("hielo:Sur");
    expect(ids.some((id) => id.startsWith("tierra:"))).toBe(false);
    expect(L.some((q) => /^tundra-|^abedul-/.test(q.model))).toBe(false);
  });

  it("tiene lo de un glaciar real: frente de seracs, grietas, morrena, nunatak y hielo azul sobre la lengua", () => {
    for (const id of ["serac", "grieta-glaciar", "morrena-central", "nunatak-glaciar", "hielo-azul"]) {
      const qs = L.filter((q) => q.model === id);
      expect(qs.length, id).toBeGreaterThan(0);
      for (const q of qs) expect(enGlaciar(q.x, q.z), `${id} ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(true);
    }
  });

  it("el frente mira al mar del medio (la polinia) y lo desprendido flota en el agua delante", () => {
    for (const q of L.filter((q) => q.model === "serac")) {
      const d = Math.hypot(q.x, q.z);
      // Just towards the middle of the sanctuary from a serac there is water.
      expect(onLand((q.x * (d - 12)) / d, (q.z * (d - 12)) / d), `${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(false);
    }
    const sueltos = L.filter((q) => q.model === "bergy-bit" || q.model === "growler");
    expect(sueltos.length).toBeGreaterThan(0);
    for (const q of sueltos) {
      expect(q.sea, q.model).toBe(true);
      expect(onLand(q.x, q.z), q.model).toBe(false);
    }
  });

  it("cada pieza del glaciar es real y lleva su fuente", () => {
    for (const id of ["serac", "grieta-glaciar", "morrena-central", "nunatak-glaciar", "hielo-azul", "bergy-bit", "growler"]) {
      expect(model(id).reality, id).toBe("real");
      expect(model(id).source.length, id).toBeGreaterThan(40);
    }
  });
});
