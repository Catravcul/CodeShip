import { describe, expect, it } from "vitest";
import { ANACONDA, LARGO_ADULTA, LARGO_CRIA, TRAMOS, TRAMOS_COLA, contar, enroscada, esqueletoAnaconda, grosorEn, proporcionesAnaconda, tramoLargo } from "./anaconda";

describe("la anaconda en la librería de morfología (T27)", () => {
  it("cabeza con mandíbula, lengua, ojos y narinas arriba (real), y una cadena de vértebras con su cola", () => {
    const hs = ANACONDA.esqueleto;
    expect(ANACONDA.plan).toBe("serpiente");
    expect(contar(hs, "craneo")).toBe(1);
    expect(contar(hs, "mandibula")).toBe(1);
    expect(contar(hs, "ojo")).toBe(2);
    expect(contar(hs, "columna") + contar(hs, "cola")).toBe(TRAMOS);
    expect(contar(hs, "cola")).toBe(TRAMOS_COLA);
    // Each piece hangs from the one before: a chain from the head.
    for (let j = 1; j < TRAMOS; j++) expect(hs.find((h) => h.indice === j && (h.rol === "columna" || h.rol === "cola"))!.padre).toMatch(/^(columna|cola)-/);
    const ojo = hs.find((h) => h.id === "ojo-der")!;
    const cab = hs.find((h) => h.id === "craneo")!;
    expect(ojo.en[1]).toBeGreaterThan(cab.tam[1] * 0.4);
    // Every id once; every parent exists.
    const ids = new Set(hs.map((h) => h.id));
    expect(ids.size).toBe(hs.length);
    for (const h of hs) if (h.padre) expect(ids.has(h.padre), h.id).toBe(true);
    for (const c of Object.values(ANACONDA.paleta)) expect(c).toBeGreaterThanOrEqual(0);
    expect(new Set(Object.values(ANACONDA.paleta)).size).toBeGreaterThanOrEqual(3);
  });

  it("mide 1 L de punta a punta: la cabeza y sus tramos", () => {
    for (const largo of [LARGO_CRIA, 2, LARGO_ADULTA]) {
      const p = proporcionesAnaconda(largo);
      expect(p.cabeza + TRAMOS * tramoLargo(p)).toBeCloseTo(1, 9);
    }
  });

  it("la cría es más delgada que la adulta y de cabeza proporcionalmente mayor (real)", () => {
    const c = proporcionesAnaconda(LARGO_CRIA);
    const a = proporcionesAnaconda(LARGO_ADULTA);
    expect(c.grosor).toBeLessThan(a.grosor);
    expect(c.cabeza).toBeGreaterThan(a.cabeza);
    // The neck no wider than the head; the thickest in the middle; the tail tapering to a point.
    expect(grosorEn(0.045)).toBeLessThanOrEqual(grosorEn(0.03) + 1e-9);
    expect(grosorEn(0.5)).toBe(1);
    expect(grosorEn(1)).toBeLessThan(0.1);
    const hs = esqueletoAnaconda(c);
    expect(hs.find((h) => h.id === "columna-20")!.tam[0]).toBeGreaterThan(hs.find((h) => h.id === "cola-39")!.tam[0]);
  });

  it("se enrosca dentro de sus rangos (la cría en el huevo)", () => {
    const g = enroscada(3.5);
    const by = new Map(ANACONDA.esqueleto.map((h) => [h.id, h]));
    for (const [id, d] of Object.entries(g)) {
      const r = by.get(id)!.rango!;
      for (let k = 0; k < 3; k++) {
        expect(d[k]!, id).toBeGreaterThanOrEqual(r[0][k]!);
        expect(d[k]!, id).toBeLessThanOrEqual(r[1][k]!);
      }
    }
  });
});
