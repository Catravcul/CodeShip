import { describe, expect, it } from "vitest";
import { atmosferaDebajo, alturaDeLaPlataforma } from "./lanzamiento-alto";

describe("despegar desde lo alto (D116, T91)", () => {
  it("a 40 km queda abajo más del 99 % de la atmósfera (presión de la atmósfera estándar de 1976)", () => {
    expect(atmosferaDebajo(40000)).toBeGreaterThan(0.99);
    expect(atmosferaDebajo(40000)).toBeLessThan(1);
  });
  it("a la altura del Pegasus (11,9 km) queda abajo cerca del 80 %, y a la de un rockoon (21 km) más del 95 %", () => {
    expect(atmosferaDebajo(11887)).toBeGreaterThan(0.78);
    expect(atmosferaDebajo(11887)).toBeLessThan(0.82);
    expect(atmosferaDebajo(21336)).toBeGreaterThan(0.95);
    expect(atmosferaDebajo(0)).toBe(0);
  });
  it("la regla de Cold Sanctuary en el reino: la cubierta, 30 m sobre lo más alto (las aves vuelan muy por debajo)", () => {
    const h = alturaDeLaPlataforma([{ label: "un castillo", topM: 40037 }, { label: "un piso", topM: 40020 }], { birdBandM: 11300, marginM: 30 });
    expect(h.requiredM).toBe(40067);
    expect(h.why).toMatch(/un castillo/);
  });
  it("si algo nuevo sube más que la cubierta, la cubierta sube con ello", () => {
    const a = alturaDeLaPlataforma([{ label: "a", topM: 40037 }], { birdBandM: 11300, marginM: 30 });
    const b = alturaDeLaPlataforma([{ label: "a", topM: 40037 }, { label: "una torre nueva", topM: 40200 }], { birdBandM: 11300, marginM: 30 });
    expect(b.requiredM).toBeGreaterThan(a.requiredM);
  });
});
