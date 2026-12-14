import { describe, expect, it } from "vitest";
import { CICLO_LIMULO, ETAPAS_LIMULO, FACTOR_MUDA, FIN_LIMULO, LIMULO, NACIDAS_LIMULO, PRENATALES_LIMULO, REPASO_LIMULO_S, adultoLimulo, avanzaLimulo, etapasEnCriadero, etapasEnCuna, limuloEn, repasoLimulo, vientreLimulo } from "./limulo";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faltasVientre } from "@modules/fauna/domain/vientre";

const R = 80;
/** A nursery where it grows to the adult, and one where it grows to some molt only. */
const GRANDE = adultoLimulo() / 2 / 0.9 + 1;
const CHICO = 60;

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
    expect(limuloEn(0.29, R, GRANDE).lugar).toBe("vientre");
    const n = limuloEn((CICLO_LIMULO.nace + CICLO_LIMULO.cria) / 2, R, GRANDE);
    expect(n.lugar).toBe("nace");
    expect(n.etapa?.fase).toBe("larva");
    expect(n.sale).toBeCloseTo(0.5, 6);
    for (const c of [GRANDE, CHICO, 0]) expect(faltasVientre(vientreLimulo(R, c))).toEqual([]);
  });

  it("crece fuera, en su criadero de la nave, mientras cabe; luego se va a lo hondo", () => {
    expect(etapasEnCriadero(GRANDE)).toEqual(NACIDAS_LIMULO);
    const chico = etapasEnCriadero(CHICO);
    expect(chico.length).toBeLessThan(NACIDAS_LIMULO.length);
    for (const e of chico) expect(e.real * ESCALA_EMBLEMA).toBeLessThanOrEqual(0.9 * 2 * CHICO);
    expect(limuloEn(CICLO_LIMULO.queda - 1e-6, R, GRANDE).etapa?.muda).toBe(LIMULO.mudas);
    expect(limuloEn((CICLO_LIMULO.queda + CICLO_LIMULO.seVa) / 2, R, GRANDE).lugar).toBe("criadero");
    expect(limuloEn(0.99, R, GRANDE).lugar).toBe("se-va");
    expect(limuloEn(0.99, R, CHICO).etapa).toBe(chico[chico.length - 1]);
    // With no nursery (or `fondo`) the larva goes out by the top hatch and the ship is empty.
    expect(limuloEn(0.5, R, 0).lugar).toBe("ninguno");
    expect(limuloEn(0.5, R, GRANDE, ESCALA_EMBLEMA, "fondo").lugar).toBe("ninguno");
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
