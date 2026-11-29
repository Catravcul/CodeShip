import { describe, expect, it } from "vitest";
import { LECCIONES, PASOS_LECCIONES } from "./pulpo-lecciones";
import { MOTIONS, PROCEDURE_STEPS } from "./animaciones";
import { procedureReto } from "../application/challenges";

describe("lo que se le enseña al pulpo gigante (Berón 2026-11-29)", () => {
  it("como a un bebé: hablar, luego dibujar, luego su entrenamiento especial, en ese orden", () => {
    const areas = LECCIONES.map((l) => l.area);
    expect(areas.indexOf("dibujar")).toBeGreaterThan(areas.lastIndexOf("hablar"));
    expect(areas.indexOf("entrenar")).toBeGreaterThan(areas.lastIndexOf("dibujar"));
    expect(new Set(LECCIONES.map((l) => l.id)).size).toBe(LECCIONES.length);
  });
  it("cada lección es un reto con su fuente, sus errores y la animación de ella en cada paso", () => {
    for (const l of LECCIONES) {
      expect(l.procedure.source.length, l.id).toBeGreaterThan(20);
      expect(l.procedure.wrong.length).toBeGreaterThanOrEqual(2);
      expect(PROCEDURE_STEPS[l.id]).toEqual(PASOS_LECCIONES[l.id]);
      for (const m of PASOS_LECCIONES[l.id]!) expect(Object.keys(MOTIONS)).toContain(m);
      expect(procedureReto(l.procedure).chore.exercises.length).toBe(l.procedure.steps.length);
    }
  });
});
