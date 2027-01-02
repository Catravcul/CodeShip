import { describe, expect, it } from "vitest";
import { FABRICA, FLUJO_FABRICA, MAQUINAS_FABRICA, MATERIAS, PISOS_FABRICA, POR_QUE_EN_EL_REINO, RETOS_FABRICA } from "./fabrica-reino";
import { PISOS_TORRE } from "./recepcion-s6";
import { FLOOR_PLANS } from "@modules/sanctuary-one/data/floors";
import { retoWord } from "@modules/chores/domain/palabra";
import { procedureReto } from "@modules/sanctuary-one/application/challenges";
import { compoundForChore } from "./retos-trazos";

describe("la fábrica del reino (T123, D160)", () => {
  it("sus cuatro pisos son parte del lanzacohetes (en las columnas de la torre de la Starship), amueblados", () => {
    const enTorre = PISOS_TORRE.flat().map((f) => f.furnish);
    for (const p of Object.values(PISOS_FABRICA)) {
      expect(enTorre, p.furnish).toContain(p.furnish);
      expect(FLOOR_PLANS.has(p.furnish), p.furnish).toBe(true);
    }
  });
  it("de dónde le llega cada materia: el metal del 6, el agua y la energía de la isla, lo demás de proveedores", () => {
    expect(MATERIAS.some((m) => m.de === "santuario 6" && /hierro-níquel/i.test(m.que))).toBe(true);
    expect(MATERIAS.some((m) => m.de === "isla del 3")).toBe(true);
    expect(POR_QUE_EN_EL_REINO.length).toBeGreaterThanOrEqual(2);
    expect(FLUJO_FABRICA.some((f) => f.sentido === "bajada")).toBe(true);
    expect(FABRICA.anilloM.value).toBe(9);
    for (const f of Object.values(FABRICA)) expect(f.source.length).toBeGreaterThan(20);
  });
  it("cada máquina tiene su reto, con su palabra propia y su compuesto trazado", () => {
    const words = MAQUINAS_FABRICA.map((m) => {
      const q = RETOS_FABRICA[m.id]!;
      expect(q, m.id).toBeDefined();
      expect(compoundForChore(q.id), m.id).toBeDefined();
      return retoWord({ ...procedureReto(q).chore, ...procedureReto(q) });
    });
    expect(new Set(words).size).toBe(words.length);
    for (const w of words) expect(w).not.toBe("Reto");
  });
});
