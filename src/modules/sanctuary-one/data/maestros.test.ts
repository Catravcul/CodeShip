import { describe, expect, it } from "vitest";
import { MAESTROS_S1, giganteM, pradoDe, GIGANTE_MAX_M, GIGANTE_MIN_M } from "./maestros";
import { WORK_FLOORS, TRAINING_FLOORS, maestroPlaces } from "./jornada";
import { onLand } from "./site";
import { buildS1Layout } from "./layout";
import { morfologia } from "@modules/fauna/data/morfologia";
import { conductasDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { hechizoQueEnsena } from "@modules/magia/data/hechizos";

describe("D81: los maestros del santuario 1, uno de cada especie explotada", () => {
  it("uno por especie, de la carne, la piel y los experimentos; la gallina es una de ellos y el cerdo (emblema) no", () => {
    const ids = MAESTROS_S1.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(12);
    expect(ids).toContain("gallina");
    expect(ids).toContain("vaca");
    expect(ids).toContain("conejo");
    expect(ids).toContain("rata");
    expect(ids).not.toContain("cerdo");
    for (const uso of ["carne", "piel", "experimentos"] as const) expect(MAESTROS_S1.filter((m) => m.usos.includes(uso)).length, uso).toBeGreaterThanOrEqual(3);
  });

  it("cada uno con su cuerpo en la librería, su catálogo de conductas y lo real con su fuente", () => {
    for (const m of MAESTROS_S1) {
      expect(morfologia(m.id), m.id).toBeDefined();
      expect(conductasDe(m.id).length, m.id).toBeGreaterThanOrEqual(5);
      expect(m.explotacion.fuente.length, m.id).toBeGreaterThan(20);
      expect(m.explotacion.reality).toBe("real");
    }
  });

  it("cada uno enseña su hechizo (una opción de Rastrear, Impulso o Cuidar), distinto de los demás", () => {
    for (const m of MAESTROS_S1) expect(hechizoQueEnsena(m.id)?.id, m.id).toBe(m.hechizo);
    expect(new Set(MAESTROS_S1.map((m) => m.hechizo)).size).toBe(MAESTROS_S1.length);
  });

  it("hace la jornada del 1: su piso de tareas y de entreno existen; come en el restaurante; duerme en su prado", () => {
    const L = buildS1Layout();
    const plans = maestroPlaces(L, MAESTROS_S1, pradoDe);
    MAESTROS_S1.forEach((m, i) => {
      expect(WORK_FLOORS as readonly string[], m.id).toContain(m.trabajo);
      expect(TRAINING_FLOORS as readonly string[], m.id).toContain(m.entreno);
      const p = plans[i]!;
      expect(L.areas.find((a) => a.id === p.tareas.area)?.furnish, m.id).toBe(m.trabajo);
      expect(L.areas.find((a) => a.id === p.comida.area)?.furnish, m.id).toBe("restaurante");
      expect(p.dormir.area.startsWith("tierra:"), m.id).toBe(true);
    });
  });

  it("gigantes (×40, de 4 a 24 m) en su prado de la isla de tierra, en tierra y sin pisarse", () => {
    const ps = MAESTROS_S1.map((m, i) => ({ m, p: pradoDe(i), L: giganteM(m.id) }));
    for (const { m, p, L } of ps) {
      expect(L, m.id).toBeGreaterThanOrEqual(GIGANTE_MIN_M);
      expect(L, m.id).toBeLessThanOrEqual(GIGANTE_MAX_M);
      expect(onLand(p.x, p.z), m.id).toBe(true);
    }
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i]!, b = ps[j]!;
        expect(Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z), `${a.m.id}–${b.m.id}`).toBeGreaterThan((a.L + b.L) * 0.35);
      }
  });
});
