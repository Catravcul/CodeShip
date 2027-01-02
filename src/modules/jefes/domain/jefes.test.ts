import { describe, expect, it } from "vitest";
import { JEFES, jefesDe } from "../data/jefes";
import { CALMA_S, CAMBIO_S, EN_PAZ, altoEn, formaDe, pasoForma, type EstadoForma } from "./forma";
import { PUESTOS, dondeEspiritu } from "./espiritus";

const correr = (e: EstadoForma, s: number, necesaria: boolean): EstadoForma => {
  for (let t = 0; t < s; t += 0.05) e = pasoForma(e, 0.05, necesaria);
  return e;
};

describe("las dos formas de un jefe final", () => {
  it("en paz es humano, y sigue siéndolo", () => {
    expect(formaDe(correr(EN_PAZ, 60, false))).toBe("humana");
  });
  it("se libera cuando hace falta y vuelve a su forma humana cuando la calma dura", () => {
    const libre = correr(EN_PAZ, CAMBIO_S + 0.1, true);
    expect(libre.mezcla).toBe(1);
    expect(formaDe(correr(libre, CALMA_S - 0.5, false))).toBe("liberada");
    expect(correr(libre, CALMA_S + CAMBIO_S + 0.2, false).mezcla).toBe(0);
  });
  it("una amenaza a mitad de la vuelta lo libera otra vez, sin saltos", () => {
    const volviendo = correr(correr(EN_PAZ, CAMBIO_S + 0.1, true), CALMA_S + CAMBIO_S / 2, false);
    expect(volviendo.mezcla).toBeGreaterThan(0.2);
    expect(volviendo.mezcla).toBeLessThan(0.8);
    expect(pasoForma(volviendo, 0.05, true).mezcla - volviendo.mezcla).toBeCloseTo(0.05 / CAMBIO_S);
  });
  it("sin calma (calma 0: la muestra de su forma liberada en el Polo) vuelve a hombre en cuanto deja de hacer falta", () => {
    let e = correr(EN_PAZ, CAMBIO_S + 0.1, true);
    expect(pasoForma(EN_PAZ, 0.05, true, 0).mezcla).toBeGreaterThan(0);
    for (let t = 0; t < CAMBIO_S + 0.1; t += 0.05) e = pasoForma(e, 0.05, false, 0);
    expect(e.mezcla).toBe(0);
  });
  it("crece de la talla humana a la liberada", () => {
    const alto = { humana: 1.92, liberada: 3.2 };
    expect(altoEn(EN_PAZ, alto)).toBe(1.92);
    expect(altoEn({ mezcla: 1, calma: 0 }, alto)).toBeCloseTo(3.2);
  });
});

describe("los dos jefes finales del Polo", () => {
  it("son un hombre y una mujer, cada uno con sus espíritus en las dos formas", () => {
    const polo = jefesDe("polo-dragon");
    expect(polo.map((j) => j.sexo).sort()).toEqual(["hombre", "mujer"]);
    for (const j of polo) {
      expect(j.espiritus.humana.length).toBeGreaterThan(0);
      expect(j.espiritus.liberada.length).toBeGreaterThan(0);
      expect(j.alto.liberada).toBeGreaterThan(j.alto.humana);
    }
  });
});

describe("los espíritus alrededor", () => {
  it("nunca tapan la cara ni el pecho: no pasan por delante", () => {
    for (const [i, p] of PUESTOS.entries())
      for (let t = 0; t < 60; t += 0.5) {
        const e = dondeEspiritu(p, i, t, 1.92);
        expect(e.z > 0.3 && Math.abs(e.x) < 0.35, `${i} a ${t}s`).toBe(false);
        expect(e.y).toBeGreaterThan(0.2);
        expect(e.y).toBeLessThan(1.92);
      }
  });
  it("hay sitio para los de cada jefe", () => {
    for (const j of JEFES) for (const l of Object.values(j.espiritus)) expect(l.length, j.id).toBeLessThanOrEqual(PUESTOS.length);
  });
});

describe("los jefes finales", () => {
  it("todos se llaman Wendigo, sin repetir nombre: fuera del Polo, con el de su santuario (Berón 2026-12-27)", () => {
    for (const j of JEFES) expect(j.nombre, j.id).toMatch(j.sexo === "mujer" ? /^La Wendigo\b/ : /^El Wendigo\b/);
    expect(new Set(JEFES.map((j) => j.nombre)).size).toBe(JEFES.length);
    expect(jefesDe("sabana").map((j) => j.nombre)).toEqual(["La Wendigo de la Sabana", "El Wendigo de la Sabana"]);
  });
  it("como mucho un hombre y una mujer por santuario, sin repetir ids, y la forma liberada es la mayor", () => {
    expect(new Set(JEFES.map((j) => j.id)).size).toBe(JEFES.length);
    for (const e of new Set(JEFES.map((j) => j.escenario))) expect(new Set(jefesDe(e).map((j) => j.sexo)).size).toBe(jefesDe(e).length);
    for (const j of JEFES) expect(j.alto.liberada).toBeGreaterThan(j.alto.humana);
  });
});
