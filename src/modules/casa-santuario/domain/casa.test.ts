import { describe, expect, it } from "vitest";
import { PEDIDO, PLANTAS, RESIDENTES, SUITE } from "../data/casa";
import { PASILLO, PLACA_RECT, SALA_COMUN, SUITES, alturaPlanta, dentro, siguientePlanta, solapan, suitesDe } from "./casa";

describe("la casa santuario (Berón 2026-12-17)", () => {
  it("tiene todo lo que pidió: campos, hospital, residencia, perros, gatos, yoga y gimnasio", () => {
    const salas = new Set(PLANTAS.flatMap((p) => p.salas));
    for (const s of PEDIDO) expect(salas.has(s), s).toBe(true);
  });

  it("cada planta tiene su papel propuesto en el macrocosmos y su fuente", () => {
    for (const p of PLANTAS) {
      expect(p.macro.etiqueta).toBe("propuesta");
      expect(p.fuente.length).toBeGreaterThan(10);
    }
  });

  it("el ascensor une todas las plantas, de la calle a la cubierta", () => {
    let id: (typeof PLANTAS)[number]["id"] | undefined = "ring";
    const vistas: string[] = [];
    while (id) {
      vistas.push(id);
      id = siguientePlanta(id, 1);
    }
    expect(vistas).toEqual(PLANTAS.map((p) => p.id));
    expect(siguientePlanta("ring", -1)).toBeUndefined();
    expect(siguientePlanta("calle", -1)).toBe("ring");
    // The restaurant's tall room (5 m) and nine floors of 4,2 m under the roof; the ring's hall 17 m under the street.
    expect(alturaPlanta("cubierta")).toBeCloseTo(5 + 2 * 5 + 7 * 4.2, 6);
    expect(alturaPlanta("ring")).toBe(-17);
    expect(PLANTAS.map((p) => p.n)).toEqual([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("la residencia: una suite por residente, dentro de la placa, sin solaparse y con su puerta al pasillo", () => {
    expect(SUITES).toHaveLength(15);
    expect(new Set(SUITES.map((s) => s.residente)).size).toBe(SUITES.length);
    expect(SUITES.map((s) => s.residente)).toEqual(RESIDENTES.slice(0, SUITES.length));
    expect(suitesDe("residencia-a")).toHaveLength(7);
    expect(suitesDe("residencia-b")).toHaveLength(8);
    for (const s of SUITES) {
      expect(s.x1 - s.x0).toBeCloseTo(SUITE.ancho.v, 6);
      expect((s.x1 - s.x0) * (s.z1 - s.z0)).toBeGreaterThan(70);
      expect(dentro(PLACA_RECT, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2)).toBe(true);
      expect(s.x1).toBeLessThanOrEqual(PLACA_RECT.x1 + 1e-9);
      expect(Math.abs(s.puerta.z)).toBeCloseTo(PASILLO.z1, 6);
      for (const t of suitesDe(s.planta)) if (t !== s) expect(solapan(s, t)).toBe(false);
    }
    for (const s of suitesDe("residencia-a")) expect(solapan(s, SALA_COMUN)).toBe(false);
  });
});
