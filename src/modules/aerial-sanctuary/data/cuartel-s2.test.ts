import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { NAVE, SPECIAL_FLOOR } from "./montana";
import { burbujasSistemaSolar } from "./agua-nave";
import { NBL_AGUA_AREA, NBL_AGUA_MAQUINA, aguaDeCuartel } from "./cuartel-s2";

describe("El Cuartel de entrenamiento del santuario 2 (D119, T95)", () => {
  const L = buildLayout(1.5, "nave");

  it("el piso especial de la nave se llama Cuartel de entrenamiento y está en el Mapa con sus salas", () => {
    const a = L.areas.find((q) => q.id === SPECIAL_FLOOR.id)!;
    expect(a.label).toContain("Cuartel de entrenamiento");
    expect(L.hollow.entradas.find((e) => e.area === SPECIAL_FLOOR.id)?.label).toContain("Cuartel de entrenamiento");
    for (const r of ["nbl", "medico", "supervivencia", "centrifuga", "simulador-dragon", "simulador-lm", "robotica", "control", "trajes", "svmf", "gimnasio"]) expect(L.areas.some((q) => q.id === `entrenamiento:${r}`), r).toBe(true);
  });

  it("el puesto 6 es la flotabilidad neutra en el agua de la nave: su máquina en la NBL y su maqueta en el agua", () => {
    const m = L.machines.find((q) => q.id === NBL_AGUA_MAQUINA)!;
    expect(m.post).toBe(6);
    expect(m.area).toBe("entrenamiento:nbl");
    expect(L.graph.points.some((p) => p.id === m.point)).toBe(true);
    const area = L.areas.find((q) => q.id === NBL_AGUA_AREA)!;
    expect(area).toBeDefined();
    const nbl = L.areas.find((q) => q.id === "entrenamiento:nbl")!;
    const sf = L.areas.find((q) => q.id === SPECIAL_FLOOR.id)!;
    const w = aguaDeCuartel(nbl, sf.centre, burbujasSistemaSolar(0), { x: NAVE.x, y: NAVE.waistY, z: NAVE.z, r: NAVE.r })!;
    // In the water: out of every bubble of air, inside the ship's sphere.
    for (const p of [w.cerca, w.lejos]) {
      for (const b of burbujasSistemaSolar(0)) expect(Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z)).toBeGreaterThan(b.r);
      expect(Math.hypot(p.x - NAVE.x, p.y - NAVE.waistY, p.z - NAVE.z)).toBeLessThan(NAVE.r);
    }
  });

  it("en el 3 (sobre las nubes) no hay agua de la nave ni puesto 6", () => {
    const N = buildLayout(1.5, "nubes");
    expect(N.machines.some((q) => q.id === NBL_AGUA_MAQUINA)).toBe(false);
  });
});
