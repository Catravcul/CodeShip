import { describe, expect, it } from "vitest";
import { ADULT_LENGTH, advance, EGG, LIFE, LIFE_SHARE, lifeShare, NEXT_EGG_MINUTES, nextEggIn, PULPO_SIZE, pulpoAt, pulpoBody, stageAt, STAGES } from "./pulpo";

describe("el huevo de pulpo se desarrolla hasta nacer (Berón 2026-11-24)", () => {
  it("pasa por sus estadios en orden, de la segmentación a la eclosión", () => {
    for (let i = 1; i < STAGES.length; i++) expect(STAGES[i]!.at).toBeGreaterThan(STAGES[i - 1]!.at);
    expect(stageAt(0).naef).toBe("I–VI");
    expect(stageAt(0.85).naef).toBe("XIX");
    expect(stageAt(1).label).toMatch(/Eclosión/);
  });
  it("la transición es fluida: un instante después nada cambia de golpe", () => {
    const keys = ["cap", "body", "mantle", "eyes", "eyeDark", "arms", "chromato", "yolk", "yolkW", "pole", "flip", "beat", "chorion", "grow", "splay", "armThick", "leave"] as const;
    for (let k = 0; k < 1 + LIFE_SHARE; k += 0.001) {
      const a = pulpoAt(k);
      const b = pulpoAt(k + 0.001);
      for (const key of keys) expect(Math.abs(b[key] - a[key]), `${key} at ${k.toFixed(3)}`).toBeLessThan(0.1);
    }
  });
  it("crece hasta la paralarva, gastando su vitelo, y cabe en el huevo hasta nacer", () => {
    expect(pulpoAt(0).body).toBe(0);
    expect(pulpoAt(1).body).toBeCloseTo(1, 2);
    expect(pulpoAt(0.5).yolk).toBeGreaterThan(pulpoAt(0.9).yolk);
    for (let k = 0; k <= 1; k += 0.05) expect(pulpoAt(k).body).toBeLessThanOrEqual(EGG.length);
    // Two inversions, half a turn each.
    expect(pulpoAt(0.5).pole).toBeCloseTo(Math.PI, 5);
    expect(pulpoAt(0.5).flip).toBe(0);
    expect(pulpoAt(1).flip).toBeCloseTo(Math.PI, 5);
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
    // With the default 3 minutes too: an hour of real time between one octopus leaving and the next egg.
    expect((lifeShare(3) - (LIFE.gone - 1)) * 3).toBeCloseTo(NEXT_EGG_MINUTES, 6);
  });
  it("recién nacido ya abre los brazos al 66 % del globo, sin encoger nunca, y sale por abajo (Berón 2026-11-29)", () => {
    const at = (k: number) => pulpoBody(pulpoAt(k)).span;
    expect(at(LIFE.open)).toBeCloseTo(PULPO_SIZE.adultSpan / PULPO_SIZE.hatchling, 3);
    expect(pulpoAt(LIFE.open).body).toBeCloseTo(ADULT_LENGTH, 5);
    // Its span only grows from the egg to the open newborn.
    for (let k = 0.3; k < LIFE.open; k += 0.005) expect(at(k + 0.005), `k ${k.toFixed(3)}`).toBeGreaterThanOrEqual(at(k) - 1e-9);
    // The egg is half the globe: 1,25 hatchlings of 0,4 of it.
    expect(EGG.length * PULPO_SIZE.hatchling).toBeCloseTo(0.5, 6);
    expect(stageAt(1).label).toMatch(/Eclosión/);
    expect(stageAt(1.06).label).toMatch(/Sale del globo por abajo/);
    expect(pulpoAt(LIFE.gone).leave).toBe(1);
    // The arms ~4 times the mantle (an adult's proportions).
    const a = pulpoAt(LIFE.open);
    expect(a.arms / a.mantle).toBeGreaterThan(3.5);
  });
});
