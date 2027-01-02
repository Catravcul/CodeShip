import { describe, expect, it } from "vitest";
import { CICLO_LIMULO, ETAPAS_LIMULO, FACTOR_MUDA, FIN_LIMULO, LIMULO, NACIDAS_LIMULO, PRENATALES_LIMULO, REPASO_LIMULO_S, adultoLimulo, avanzaLimulo, etapasEnCuna, limuloEn, repasoLimulo, vientreLimulo } from "./limulo";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faltasVientre } from "@modules/fauna/domain/vientre";

const R = 80;

describe("D130 (T101), D145 (T111): el emblema del 2, el cangrejo herradura, con sus fases reales a la escala común", () => {
  it("sus etapas: 7 prenatales (los 21 estadios de Sekiguchi), la larva «trilobites» y 17 mudas hasta el adulto de 60 cm", () => {
    expect(PRENATALES_LIMULO.map((e) => e.id)).toEqual(["huevo", "segmentacion", "disco", "banda", "corion", "capsula", "eclosion"]);
    expect(PRENATALES_LIMULO.map((e) => e.estadios)).toEqual(["1", "2–6", "7–9", "10–16", "17–18", "19–20", "21"]);
    expect(NACIDAS_LIMULO[0]!.fase).toBe("larva");
    expect(ETAPAS_LIMULO.filter((e) => e.fase === "juvenil")).toHaveLength(LIMULO.mudas);
    // The egg ~2 mm (1,5–3), the same size to stage 18, swelling in 19–20 (Vasquez 2015); the larva 3–4 mm.
    const h = ETAPAS_LIMULO[0]!.real;
    expect(h).toBeGreaterThanOrEqual(0.0015);
    expect(h).toBeLessThanOrEqual(0.003);
    expect(PRENATALES_LIMULO.slice(0, 4).every((e) => e.real === h)).toBe(true);
    expect(PRENATALES_LIMULO[5]!.real / h).toBeGreaterThan(1.5);
    expect(NACIDAS_LIMULO[0]!.real).toBeGreaterThanOrEqual(0.003);
    expect(NACIDAS_LIMULO[0]!.real).toBeLessThanOrEqual(0.004);
    expect(ETAPAS_LIMULO[ETAPAS_LIMULO.length - 1]!.real).toBeCloseTo(LIMULO.adulta, 9);
    expect(FACTOR_MUDA - 1).toBeGreaterThan(0.3);
    expect(FACTOR_MUDA - 1).toBeLessThan(0.4);
    for (let i = 1; i < NACIDAS_LIMULO.length; i++) expect(NACIDAS_LIMULO[i]!.real).toBeGreaterThan(NACIDAS_LIMULO[i - 1]!.real);
    for (const e of ETAPAS_LIMULO) expect(e.fuente.length).toBeGreaterThan(20);
    expect(LIMULO.source).toMatch(/ASMFC/);
  });

  it("a ×776: el huevo de 2 mm mide 1,55 m y el adulto 466 m", () => {
    expect(limuloEn(0, R).largo).toBeCloseTo(1.552, 6);
    expect(adultoLimulo()).toBeCloseTo(0.6 * ESCALA_EMBLEMA, 6);
  });

  it("D145: en el agujero negro solo las fases prenatales (todas caben); la larva nace y sale", () => {
    expect(etapasEnCuna(R)).toEqual(PRENATALES_LIMULO);
    expect(limuloEn(0.29, R).lugar).toBe("vientre");
    const n = limuloEn((CICLO_LIMULO.nace + CICLO_LIMULO.cria) / 2, R);
    expect(n.lugar).toBe("nace");
    expect(n.etapa?.fase).toBe("larva");
    expect(n.sale).toBeCloseTo(0.5, 6);
    expect(faltasVientre(vientreLimulo(R))).toEqual([]);
  });

  it("K1, K2: nace hacia el kraken, que lo recibe, y crece muda a muda con él, dentro de la nave; nunca se va", () => {
    const k = (CICLO_LIMULO.cria + CICLO_LIMULO.queda) / 2;
    expect(limuloEn(k, R).lugar).toBe("con-kraken");
    // All its molts, in order, to the adult; then the adult stays with it.
    const mudas = new Set<number>();
    for (let x = CICLO_LIMULO.cria; x < CICLO_LIMULO.queda; x += 0.001) mudas.add(limuloEn(x, R).etapa!.muda!);
    expect(mudas.size).toBe(NACIDAS_LIMULO.length);
    expect(limuloEn(CICLO_LIMULO.queda - 1e-6, R).etapa?.muda).toBe(LIMULO.mudas);
    for (const x of [CICLO_LIMULO.queda + 0.01, 0.99]) {
      const a = limuloEn(x, R);
      expect(a.lugar).toBe("con-kraken");
      expect(a.largo).toBeCloseTo(adultoLimulo(), 6);
    }
    // Never «se va», never an empty ship: while the next egg grows, the one before is with the kraken.
    for (let x = 0; x < FIN_LIMULO; x += 0.01) expect(["vientre", "nace", "con-kraken"]).toContain(limuloEn(x, R).lugar);
    expect(limuloEn(0.1, R).anterior).toBe(true);
    expect(limuloEn(k, R).anterior).toBe(false);
  });

  it("su reloj vuelve a empezar: otro huevo de la misma puesta", () => {
    expect(avanzaLimulo(0, 60 * CICLO_LIMULO.minutos * 0.999)).toBeGreaterThan(FIN_LIMULO * 0.99);
    expect(avanzaLimulo(FIN_LIMULO - 1e-6, 1)).toBeLessThan(0.01);
  });

  it("D104 como el cerdo: el repaso de la cinemática pasa por cada fase prenatal", () => {
    const n = PRENATALES_LIMULO.length;
    expect(repasoLimulo(0, R).etapa.id).toBe("huevo");
    expect(repasoLimulo(REPASO_LIMULO_S * 5 + 0.1, R).etapa.id).toBe("capsula");
    expect(repasoLimulo(n * REPASO_LIMULO_S - 0.1, R).fin).toBe(false);
    expect(repasoLimulo(n * REPASO_LIMULO_S, R).fin).toBe(true);
  });
});
