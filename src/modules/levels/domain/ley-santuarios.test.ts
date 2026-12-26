import { describe, expect, it } from "vitest";
import { ESCENARIOS } from "../data/escenarios";
import { LEY_ESCENARIOS } from "../data/ley-santuarios";
import { FALTA, falta, informe, nuevasFaltas, type LeyEscenario } from "./ley-santuarios";

const completo: LeyEscenario = {
  escenario: "x", santuario: 1, guardian: "dragón", catastrofe: "tormenta", jefeFinal: "jefe",
  insignias: [{ id: "i", especie: "a", explotada: "sí" }], especies: ["a", "b"],
  maestros: [{ especie: "a", id: "ma" }, { especie: "b", id: "mb" }], faltaConocida: [],
};

describe("la ley de los santuarios (Berón 2026-12-26)", () => {
  it("dragón, catástrofe, insignia, jefe final y un maestro por especie", () => {
    expect(falta(completo)).toEqual([]);
    expect(falta({ ...completo, guardian: undefined, maestros: [{ especie: "a", id: "ma" }] })).toEqual([FALTA.guardian, FALTA.maestro("b")]);
    expect(falta({ ...completo, especies: undefined })).toEqual([FALTA.especies]);
    expect(informe([completo])).toBe("x (S1): cumple la ley");
  });
  it("cada escenario de la ley existe y cada insignia dice cómo la explotan los humanos", () => {
    for (const e of LEY_ESCENARIOS) {
      expect(ESCENARIOS.some((s) => s.id === e.escenario), e.escenario).toBe(true);
      for (const i of e.insignias) expect(i.explotada.length, i.id).toBeGreaterThan(10);
    }
  });
  it("ningún escenario pierde lo que ya tenía: solo falta lo que se sabe que falta (pendientes LS)", () => {
    for (const e of LEY_ESCENARIOS) expect(nuevasFaltas(e), e.escenario).toEqual([]);
  });
});
