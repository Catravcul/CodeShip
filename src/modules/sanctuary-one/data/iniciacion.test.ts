import { describe, expect, it } from "vitest";
import { INICIACION, PASOS_INICIACION } from "./iniciacion";
import { MOTIONS } from "./animaciones";
import { TOWERS } from "./site";
import { FLOOR_PLANS } from "./floors";
import { procedureReto } from "../application/challenges";
import { MICROCOSMOS } from "./simulacion";

describe("la iniciación del santuario 1 (Berón 2026-11-29, de Cold Sanctuary)", () => {
  it("el examen de llegada de Cold Sanctuary en retos de equipo, y al final la primera virtualización", () => {
    const ids = INICIACION.map((q) => q.id);
    expect(ids.at(-1)).toBe("ini-aristoteles");
    for (const k of ["ini-recepcion", "ini-biocontrol", "ini-constantes", "ini-auscultacion", "ini-frotis", "ini-ecg", "ini-vacuna", "ini-apto"]) expect(ids).toContain(k);
  });
  it("como en Cold Sanctuary: primer microcosmos, la Magnate a yoga, la República, la Magnate a la cocina, Aristóteles", () => {
    const order = ["ini-apto", "ini-virtualizacion", "ini-magnate-yoga", "ini-yoga", "ini-republica", "ini-magnate-cocina", "ini-cocina", "ini-aristoteles"];
    const ids = INICIACION.map((q) => q.id);
    expect(order.map((id) => ids.indexOf(id))).toEqual([...order.map((id) => ids.indexOf(id))].sort((a, b) => a - b));
    const micros = new Set(MICROCOSMOS.map((m) => m.id));
    for (const q of INICIACION.filter((x) => x.micro)) expect(micros.has(q.micro!), q.micro).toBe(true);
    for (const q of INICIACION.filter((x) => x.magnate)) expect(INICIACION[INICIACION.indexOf(q) + 1]!.furnish).toBe(q.magnate);
  });
  it("cada paso está en un piso que existe, junto a una cosa de ese piso", () => {
    const furnished = new Set(TOWERS.flatMap((t) => t.floors.map((f) => f.furnish)));
    for (const q of INICIACION) {
      expect(furnished.has(q.furnish), q.furnish).toBe(true);
      expect(FLOOR_PLANS.get(q.furnish)!.items.some((i) => i.model === q.model), `${q.id}: ${q.model}`).toBe(true);
    }
  });
  it("cada paso de cada reto tiene su animación para ella y para el médico, del catálogo, y su fuente", () => {
    for (const q of INICIACION.filter((x) => x.reto)) {
      const sr = q.reto!;
      const n = sr.procedure.steps.length;
      expect(PASOS_INICIACION[q.id]!.length, q.id).toBe(n);
      expect(sr.roles[0]!.steps!.length, q.id).toBe(n);
      for (const m of [...PASOS_INICIACION[q.id]!, ...sr.roles[0]!.steps!]) expect(Object.keys(MOTIONS), m).toContain(m);
      expect(sr.procedure.source).toMatch(/Cold Sanctuary/);
      expect(sr.procedure.wrong.length).toBeGreaterThanOrEqual(2);
      expect(procedureReto(sr.procedure).chore.exercises.length).toBe(n);
    }
  });
});
