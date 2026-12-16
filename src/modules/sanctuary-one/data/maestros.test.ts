import { describe, expect, it } from "vitest";
import { PLANES_S1, miembrosCuadran } from "@modules/fauna/data/morfologia/plan-humano";
import { MAESTROS_S1, giganteM, pradoDe, GIGANTE_MAX_M, GIGANTE_MIN_M, NUM_PRADOS } from "./maestros";
import { WORK_FLOORS, TRAINING_FLOORS, cerdoPlaces, maestroPlaces, staffPlaces } from "./jornada";
import { isCoast, lobeAt, onLand } from "./site";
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

  it("hace la jornada del 1: su piso de tareas y de entreno existen; come en el restaurante; su tiempo libre, en su prado", () => {
    const L = buildS1Layout();
    const plans = maestroPlaces(L, MAESTROS_S1, pradoDe);
    MAESTROS_S1.forEach((m, i) => {
      expect(WORK_FLOORS as readonly string[], m.id).toContain(m.trabajo);
      expect(TRAINING_FLOORS as readonly string[], m.id).toContain(m.entreno);
      const p = plans[i]!;
      expect(L.areas.find((a) => a.id === p.tareas.area)?.furnish, m.id).toBe(m.trabajo);
      expect(L.areas.find((a) => a.id === p.comida.area)?.furnish, m.id).toBe("restaurante");
      expect(p.libre.area, m.id).toBe("hielo:Costa");
    });
  });

  it("T77 (D98): duerme en su cama, en una litera de un aposento libre de la Residencia, tumbado, y no en su prado", () => {
    const L = buildS1Layout();
    const plans = maestroPlaces(L, MAESTROS_S1, pradoDe);
    const home = L.areas.find((a) => a.furnish === "residencia-cima")!;
    const libres = L.instances.filter((q) => q.area === home.id && q.model.startsWith("res-habitacion") && q.name?.startsWith("Aposento libre"));
    const camas = [...plans.map((p) => p.dormir), ...[1, 2, 3, 4, 5].map((n) => cerdoPlaces(L, n).dormir), ...[...staffPlaces(L).values()].map((p) => p.dormir)];
    MAESTROS_S1.forEach((m, i) => {
      const d = plans[i]!.dormir;
      expect(d.area, m.id).toBe(home.id);
      expect(d.pose, m.id).toBe("supine");
      // En la litera (3,6 × 2,1 m en el marco del aposento: x −2,6, z 2,3), sobre el colchón de abajo.
      const en = libres.some((it) => {
        const dx = d.x - it.x, dz = d.z - it.z, c = Math.cos(it.rot), s = Math.sin(it.rot);
        return Math.abs(dx * c - dz * s + 2.6) <= 1.8 && Math.abs(dx * s + dz * c - 2.3) <= 1.05 && Math.abs(d.y - (it.y + 0.85)) < 0.01;
      });
      expect(en, m.id).toBe(true);
    });
    // Nadie comparte plaza: los maestros, los cerdos en su forma humana y la gente.
    for (let i = 0; i < camas.length; i++)
      for (let j = i + 1; j < camas.length; j++) expect(Math.hypot(camas[i]!.x - camas[j]!.x, camas[i]!.z - camas[j]!.z, camas[i]!.y - camas[j]!.y), `${i}–${j}`).toBeGreaterThan(0.8);
  });

  it("gigantes (×40, de 4 a 24 m) en su sitio de la costa libre de hielo (K8), en su tierra y sin pisarse", () => {
    const ps = MAESTROS_S1.map((m, i) => ({ m, p: pradoDe(i), L: giganteM(m.id) }));
    for (const { m, p, L } of ps) {
      expect(L, m.id).toBeGreaterThanOrEqual(GIGANTE_MIN_M);
      expect(L, m.id).toBeLessThanOrEqual(GIGANTE_MAX_M);
      expect(onLand(p.x, p.z), m.id).toBe(true);
      expect(isCoast(lobeAt(p.x, p.z)!), m.id).toBe(true);
      // K8: the whole giant stands on the coast, not half on the glacier or in the sea.
      for (let k = 0; k < 8; k++) {
        const x = p.x + Math.cos((k * Math.PI) / 4) * (L / 2), z = p.z + Math.sin((k * Math.PI) / 4) * (L / 2);
        const l = lobeAt(x, z);
        expect(!!l && isCoast(l), `${m.id} borde ${k}`).toBe(true);
      }
    }
    expect(NUM_PRADOS()).toBeGreaterThanOrEqual(MAESTROS_S1.length);
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i]!, b = ps[j]!;
        expect(Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z), `${a.m.id}–${b.m.id}`).toBeGreaterThan((a.L + b.L) * 0.35);
      }
  });
});

describe("H9: el plan de forma humana de cada maestro del 1", () => {
  it("cada uno tiene su plan (brazos de sus patas delanteras o alas, piernas de las traseras) y sus miembros cuadran", () => {
    for (const m of MAESTROS_S1) {
      const p = PLANES_S1.find((x) => x.id === m.id);
      expect(p, m.id).toBeDefined();
      expect(miembrosCuadran(p!), m.id).toBe(true);
    }
  });
});
