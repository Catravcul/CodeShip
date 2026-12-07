import { describe, expect, it } from "vitest";
import { LECCIONES_ABEJA } from "./abeja-lecciones";
import { JORNADA_ABEJA } from "../domain/abeja-miembro";

describe("lo que se le enseña a la abeja (como al pulpo: hablar, dibujar y su entrenamiento)", () => {
  it("en orden: hablar, dibujar y entrenar; cada lección con su fuente y sin repetir", () => {
    const areas = LECCIONES_ABEJA.map((l) => l.area);
    expect(areas.indexOf("dibujar")).toBeGreaterThan(areas.lastIndexOf("hablar"));
    expect(areas.indexOf("entrenar")).toBeGreaterThan(areas.lastIndexOf("dibujar"));
    expect(new Set(LECCIONES_ABEJA.map((l) => l.id)).size).toBe(LECCIONES_ABEJA.length);
    for (const l of LECCIONES_ABEJA) {
      expect(l.procedure.id).toBe(l.id);
      expect(l.procedure.source.length, l.id).toBeGreaterThan(20);
      expect(l.procedure.steps.length, l.id).toBeGreaterThanOrEqual(3);
    }
  });

  it("su entrenamiento son las tareas de su jornada: polinizar, cargar, vigilar y bailar", () => {
    const entrena = LECCIONES_ABEJA.filter((l) => l.area === "entrenar").map((l) => l.id);
    for (const t of ["polinizar", "cargar", "vigilar"]) {
      expect(JORNADA_ABEJA.some((q) => q.que === t)).toBe(true);
      expect(entrena).toContain(`abe-${t}`);
    }
    expect(entrena).toContain("abe-danza");
  });
});
