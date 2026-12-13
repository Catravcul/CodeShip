import { describe, expect, it } from "vitest";
import { CICLO_LIMULO, ETAPAS_LIMULO, FACTOR_MUDA, FIN_LIMULO, LIMULO, REPASO_LIMULO_S, adultoLimulo, avanzaLimulo, etapasEnCuna, limuloEn, repasoLimulo } from "./limulo";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";

const R = 80;

describe("D130 (T101): el emblema del 2, el cangrejo herradura, con sus fases reales a la escala común", () => {
  it("sus etapas: huevo, embrión, larva «trilobites» y 17 mudas hasta el adulto de 60 cm, cada una ~33 % más grande", () => {
    expect(ETAPAS_LIMULO.map((e) => e.fase).slice(0, 3)).toEqual(["huevo", "embrion", "larva"]);
    expect(ETAPAS_LIMULO.filter((e) => e.fase === "juvenil")).toHaveLength(LIMULO.mudas);
    expect(ETAPAS_LIMULO[0]!.real).toBeGreaterThanOrEqual(0.0015);
    expect(ETAPAS_LIMULO[0]!.real).toBeLessThanOrEqual(0.003);
    expect(ETAPAS_LIMULO[ETAPAS_LIMULO.length - 1]!.real).toBeCloseTo(LIMULO.adulta, 9);
    expect(FACTOR_MUDA - 1).toBeGreaterThan(0.3);
    expect(FACTOR_MUDA - 1).toBeLessThan(0.4);
    for (let i = 1; i < ETAPAS_LIMULO.length; i++) expect(ETAPAS_LIMULO[i]!.real).toBeGreaterThan(ETAPAS_LIMULO[i - 1]!.real);
    for (const e of ETAPAS_LIMULO) expect(e.fuente.length).toBeGreaterThan(20);
    expect(LIMULO.source).toMatch(/ASMFC/);
    expect(LIMULO.muerenMin).toBe(0.1);
    expect(LIMULO.muerenMax).toBe(0.3);
  });

  it("en el agujero negro vive las etapas que caben en su sitio limpio; la siguiente ya no cabe y sale", () => {
    const E = etapasEnCuna(R);
    expect(E.length).toBeGreaterThan(10);
    for (const e of E) expect(e.real * ESCALA_EMBLEMA).toBeLessThanOrEqual(0.9 * 2 * R);
    const sig = ETAPAS_LIMULO[E.length]!;
    expect(sig.real * ESCALA_EMBLEMA).toBeGreaterThan(0.9 * 2 * R);
    expect(adultoLimulo()).toBeCloseTo(0.6 * ESCALA_EMBLEMA, 6);
  });

  it("su reloj: cada etapa a partes iguales, luego sale nadando y el sitio queda vacío hasta otro huevo", () => {
    const n = etapasEnCuna(R).length;
    expect(limuloEn(0, R).etapa?.id).toBe("huevo");
    expect(limuloEn(1.5 / n, R).etapa?.id).toBe("embrion");
    expect(limuloEn(0.999, R).i).toBe(n - 1);
    expect(limuloEn(1 + CICLO_LIMULO.sale / 2, R).sale).toBeCloseTo(0.5, 6);
    expect(limuloEn(1 + CICLO_LIMULO.sale + 0.01, R).vacia).toBe(true);
    expect(limuloEn(0.2, R).largo).toBeCloseTo(limuloEn(0.2, R).real * ESCALA_EMBLEMA, 9);
    // A whole cycle in its minutes comes back to the start.
    expect(avanzaLimulo(0, 60 * CICLO_LIMULO.minutos * 0.999)).toBeGreaterThan(FIN_LIMULO * 0.99);
    expect(avanzaLimulo(FIN_LIMULO - 1e-6, 1)).toBeLessThan(0.01);
  });

  it("D104 como el cerdo: el repaso de la cinemática pasa por cada fase", () => {
    const n = etapasEnCuna(R).length;
    expect(repasoLimulo(0, R).etapa.id).toBe("huevo");
    expect(repasoLimulo(REPASO_LIMULO_S * 2 + 0.1, R).etapa.id).toBe("larva");
    expect(repasoLimulo(n * REPASO_LIMULO_S - 0.1, R).fin).toBe(false);
    expect(repasoLimulo(n * REPASO_LIMULO_S, R).fin).toBe(true);
  });
});
