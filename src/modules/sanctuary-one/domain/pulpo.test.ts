import { describe, expect, it } from "vitest";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { advance, EGG, eggSolid, kDe, LIFE, LIFE_SHARE, lifeShare, NEXT_EGG_MINUTES, nextEggIn, RECIEN_NACIDO_M, ML_ADULTO, mantoM, pulpoAt, span, stageAt, STAGES } from "./pulpo";

describe("el huevo de pulpo se desarrolla hasta nacer (Berón 2026-11-24; rehecho en T12)", () => {
  it("pasa por sus estadios en orden, de la segmentación a la eclosión, en el mes real a 19 °C", () => {
    for (let i = 1; i < STAGES.length; i++) expect(STAGES[i]!.at).toBeGreaterThan(STAGES[i - 1]!.at);
    expect(stageAt(0).naef).toBe("I–VI");
    expect(stageAt(0.85).naef).toBe("XIX");
    expect(stageAt(1).label).toMatch(/Eclosión/);
    expect(pulpoAt(0.5).dias).toBeCloseTo(-15, 6);
    expect(pulpoAt(kDe(DIAS.esbozo) - 0.01).body).toBe(false);
    expect(pulpoAt(kDe(DIAS.esbozo)).body).toBe(true);
  });
  it("la transición es fluida: un instante después nada cambia de golpe", () => {
    const keys = ["dias", "cap", "capPole", "yolk", "yolkW", "turn", "curl", "beat", "chromato", "eyeDark", "chorion", "out", "down", "nozzle", "jet"] as const;
    for (let k = 0; k < 1 + LIFE_SHARE; k += 0.001) {
      const a = pulpoAt(k);
      const b = pulpoAt(k + 0.001);
      for (const key of keys) expect(Math.abs(b[key] - a[key]), `${key} at ${k.toFixed(3)}`).toBeLessThan(key === "dias" ? 0.05 : 0.1);
    }
  });
  it("dos inversiones reales: el casquete pasa del extremo libre al del pedúnculo (VII) y el embrión se da la vuelta (XIX)", () => {
    expect(pulpoAt(0.1).capPole).toBe(0);
    expect(pulpoAt(0.3).capPole).toBeCloseTo(Math.PI, 5);
    expect(pulpoAt(0.79).turn).toBe(0);
    expect(pulpoAt(0.9).turn).toBe(1);
    // Se enrosca solo mientras se da la vuelta.
    expect(pulpoAt(0.7).curl).toBe(0);
    expect(pulpoAt(0.82).curl).toBeGreaterThan(0.95);
    expect(pulpoAt(0.95).curl).toBeLessThan(1e-9);
  });
  it("gasta su vitelo: nada al nacer", () => {
    expect(pulpoAt(0.5).yolk).toBeGreaterThan(pulpoAt(0.75).yolk);
    expect(pulpoAt(0.75).yolk).toBeGreaterThan(pulpoAt(0.9).yolk);
    expect(pulpoAt(1).yolk).toBe(0);
  });
  it("nace con su tamaño y sus brazos cortos; después nada encoge: es el mismo modelo que nada en el mar (día 0)", () => {
    for (let k = 1; k <= LIFE.gone; k += 0.005) expect(pulpoAt(k).dias).toBe(0);
    expect(proporciones(pulpoAt(LIFE.gone).dias).brazo).toBeCloseTo(0.3, 5);
    // Sale el manto primero, baja a la boquilla y por ella al mar.
    expect(pulpoAt(1).out).toBe(0);
    expect(pulpoAt(LIFE.out).out).toBe(1);
    expect(pulpoAt(LIFE.nozzle).down).toBe(1);
    expect(pulpoAt(LIFE.gone).nozzle).toBe(1);
    expect(stageAt(1.05).label).toMatch(/boquilla/);
  });
  it("su tamaño no depende del globo (T39): el recién nacido mide lo que medía (0,4 del globo de T27, 548,8 m) y de adulto el manto, ~161 m; el huevo es más largo que el recién nacido; tras nacer no queda ninguna caja sólida", () => {
    expect(RECIEN_NACIDO_M).toBeCloseTo(219.52, 2);
    expect(ML_ADULTO).toBeCloseTo(160.6, 0);
    expect(mantoM(0)).toBeLessThan(ML_ADULTO);
    expect(EGG.length * RECIEN_NACIDO_M).toBeCloseTo(274.4, 0);
    expect(EGG.length).toBeGreaterThan(1);
    expect(eggSolid(0.5)).toBe(true);
    expect(eggSolid(0.999)).toBe(true);
    expect(eggSolid(1)).toBe(false);
    expect(eggSolid(LIFE.gone + 0.5)).toBe(false);
  });
  it("con los brazos crecidos llega a dos tercios del globo de T27 (366 m) de joven (Berón 2026-11-28), no de recién nacido", () => {
    const dosTercios = 0.66 * 548.8;
    expect(span(0)).toBeLessThan(0.25 * 548.8);
    expect(span(DIAS.adulto)).toBeGreaterThan(dosTercios);
    const llega = Array.from({ length: 300 }, (_, d) => d).find((d) => span(d) >= dosTercios)!;
    expect(llega).toBeGreaterThan(DIAS.asienta);
    expect(llega).toBeLessThan(DIAS.adulto);
    for (let d = 0; d < 540; d++) expect(span(d + 1)).toBeGreaterThanOrEqual(span(d));
  });
  it("el reloj sigue el ajuste: nace, sale y el globo espera una hora real antes del siguiente huevo (Berón 2026-11-29)", () => {
    let k = 0;
    for (let s = 0; s < 60; s++) k = advance(k, 1, 1);
    expect(k).toBeCloseTo(1, 5);
    for (let s = 0; s < 8; s++) k = advance(k, 1, 1);
    expect(k).toBeGreaterThan(LIFE.gone);
    expect(nextEggIn(k, 1)).toBeGreaterThan(59 * 60 - 10);
    for (let s = 0; s < 3600; s++) k = advance(k, 1, 1);
    expect(k).toBeLessThan(0.1);
    expect((lifeShare(3) - (LIFE.gone - 1)) * 3).toBeCloseTo(NEXT_EGG_MINUTES, 6);
  });
  it("un huevo nuevo solo entra en el globo vacío (T40, D28): si la anaconda o el pulpo están dentro, espera a que salgan", () => {
    let k = 1.09;
    for (let s = 0; s < 3700; s++) k = advance(k, 1, 1, false);
    expect(k).toBeGreaterThan(LIFE.gone);
    expect(nextEggIn(k, 1)).toBe(0);
    k = advance(k, 1, 1, true);
    expect(k).toBeLessThan(0.1);
    // An egg already laid goes on developing whoever comes (nobody does: domain/anaconda.ts puedeEntrar).
    expect(advance(0.5, 1, 1, false)).toBeGreaterThan(0.5);
  });
});
