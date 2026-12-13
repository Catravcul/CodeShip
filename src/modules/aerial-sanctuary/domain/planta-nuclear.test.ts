import { describe, expect, it } from "vitest";
import { BARRAS_TRIGA, cherenkovUmbralMeV, cherenkovBrillo, curvaS, energiaS2, enLaPlanta, foucault, posicionesArranque, reactividad, estadoTriga } from "./planta-nuclear";

describe("T97 (D125): la física de la planta nuclear, pura (planta-nuclear.md)", () => {
  it("el péndulo de Foucault: su periodo T = 2π√(L/g) y su giro de 15,04°/h × sen(latitud), al revés que el reloj en el hemisferio sur", () => {
    const f = foucault(67, -60.47);
    // El del Panteón (67 m): 16,4 s.
    expect(f.periodoS).toBeCloseTo(16.42, 1);
    expect(f.gradosPorHora).toBeCloseTo(15.041 * Math.sin((60.47 * Math.PI) / 180), 3);
    expect(f.horasVuelta).toBeCloseTo(360 / f.gradosPorHora, 6);
    expect(f.sentido).toBe("antihorario");
    expect(foucault(67, 48.85).sentido).toBe("horario");
    // En el ecuador no gira.
    expect(foucault(30, 0).gradosPorHora).toBeCloseTo(0, 9);
  });

  it("el brillo de Cherenkov: un electrón en el agua (n = 1,33) da luz por encima de ~0,26 MeV; el brillo sube con la potencia", () => {
    expect(cherenkovUmbralMeV(1.33)).toBeCloseTo(0.264, 2);
    expect(cherenkovBrillo(0)).toBe(0);
    expect(cherenkovBrillo(1)).toBeCloseTo(1, 6);
    expect(cherenkovBrillo(0.5)).toBeGreaterThan(0.3);
    expect(cherenkovBrillo(0.5)).toBeLessThan(1);
  });

  it("las barras del TRIGA (Cold Sanctuary, atomic-plant.md): con todas dentro es subcrítico; sacadas en orden (transitoria, shim 1, shim 2, regulación) llega a crítico", () => {
    expect(BARRAS_TRIGA.map((b) => b.id)).toEqual(["transitoria", "shim-1", "shim-2", "regulacion"]);
    expect(curvaS(0)).toBe(0);
    expect(curvaS(1)).toBe(1);
    expect(curvaS(0.5)).toBeCloseTo(0.5, 6);
    // Todas dentro: 0,022 − 0,065 = −0,043 Δk/k.
    expect(reactividad({ transitoria: 0, "shim-1": 0, "shim-2": 0, regulacion: 0 })).toBeCloseTo(-0.043, 6);
    expect(estadoTriga(reactividad({ transitoria: 0, "shim-1": 0, "shim-2": 0, regulacion: 0 })).estado).toBe("subcritico");
    const pasos = posicionesArranque();
    // Cada paso saca una barra más (nunca dos a la vez), en el orden de arriba; el último, crítico.
    for (let i = 1; i < pasos.length; i++) {
      const sube = BARRAS_TRIGA.filter((b) => pasos[i]![b.id] > pasos[i - 1]![b.id]);
      expect(sube.length).toBeLessThanOrEqual(1);
    }
    expect(estadoTriga(reactividad(pasos.at(-1)!)).estado).not.toBe("subcritico");
    expect(estadoTriga(reactividad(pasos[2]!)).estado).toBe("subcritico");
  });

  it("D125: la energía del 2: el microrreactor da 5 MWe y la nave usa mucho menos (electrólisis, ósmosis, LED, la planta nuclear)", () => {
    const e = energiaS2({ electrolisisKwh: 24 * 30, osmosisKwh: 24, racks: 20 }, 5000);
    expect(e.daKw).toBe(5000);
    const suma = e.cargas.reduce((a, c) => a + c.kw, 0);
    expect(e.usaKw).toBeCloseTo(suma, 6);
    expect(e.cargas.find((c) => c.id === "electrolisis")!.kw).toBeCloseTo(30, 6);
    // CS §25: las salas de la planta, 2 × 46 × 30 m × 45 W/m² = 124 kW.
    expect(e.cargas.find((c) => c.id === "salas")!.kw).toBeCloseTo(124.2, 1);
    expect(e.sobraKw).toBeCloseTo(5000 - e.usaKw, 6);
    expect(e.parte).toBeGreaterThan(0);
    expect(e.parte).toBeLessThan(0.5);
  });

  it("el personal (Cold Sanctuary: Irosene y Lizmibet viven en el 2 y llevan la Planta Atómica, 5 h, y la Central, 4 h): solo en sus horas de tareas", () => {
    expect(enLaPlanta(10).map((p) => p.quien).sort()).toEqual(["irosene", "lizmibet"]);
    // Comida (11–12), entrenamiento (8–9, 14–15) y libre: nadie.
    expect(enLaPlanta(11.5)).toHaveLength(0);
    expect(enLaPlanta(14.5)).toHaveLength(0);
    expect(enLaPlanta(20)).toHaveLength(0);
    // Las horas de cada una suman las de CS: 5 y 4.
    const horas = (id: string) => [9.5, 10.5, 12.5, 13.5, 15.5].filter((h) => enLaPlanta(h).some((p) => p.quien === id)).length;
    expect(horas("irosene")).toBe(5);
    expect(horas("lizmibet")).toBe(4);
    for (const p of enLaPlanta(13.2)) expect(p.equipo).toBeTruthy();
  });
});
