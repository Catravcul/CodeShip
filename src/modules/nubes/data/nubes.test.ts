import { describe, expect, it } from "vitest";
import { CLOUD_KINDS, ETAGES_POLAR_M, KARAKORUM, ANTARTIDA, cieloAntartida, cieloKarakorum } from "./nubes";
import { puffCount } from "../domain/nubes";
import { GLOBE } from "@modules/sanctuary-one/data/globo";

describe("the cloud kinds: real, each with its source", () => {
  it("every kind has a name, a reality and a source with a link", () => {
    for (const k of Object.values(CLOUD_KINDS)) {
      expect(k.nombre.length).toBeGreaterThan(3);
      expect(k.reality).toBe("real");
      expect(k.source).toMatch(/https:\/\//);
    }
  });
});

describe("sanctuary 1, Antarctica: stratocumulus under altostratus, at the polar étages (WMO)", () => {
  const sky = cieloAntartida();
  it("has both kinds, and only them", () => {
    expect(new Set(sky.map((c) => c.kind))).toEqual(new Set(["estratocumulo", "altoestrato"]));
  });
  it("puts each layer in its polar étage: low under 2 km, middle 2–4 km", () => {
    for (const L of ANTARTIDA.layers) {
      const e = ETAGES_POLAR_M[CLOUD_KINDS[L.kind]!.etage];
      expect(L.base).toBeGreaterThanOrEqual(e.min);
      expect(L.base + L.thick).toBeLessThanOrEqual(e.max);
    }
  });
  it("keeps the low clouds well above the tallest thing she reaches: the globe and the carpets' sky way over it", () => {
    // The carpets fly a few metres over the globe's top (alfombras.ts skyOf); the map's view is at 420 m.
    for (const L of ANTARTIDA.layers) expect(L.base).toBeGreaterThan(Math.max(420, GLOBE.topY) + 150);
  });
  it("is cheap: one instance per puff, at most 160", () => {
    expect(puffCount(sky)).toBeLessThanOrEqual(160);
  });
});

describe("sanctuary 3, the Karakoram: lenticular, banner and orographic clouds round the summit, outside only", () => {
  const peak = { x: 1570, y: 520, z: 430 };
  const ground = (x: number, z: number) => Math.max(0, 520 - 0.65 * Math.hypot(x - peak.x, z - peak.z));
  const sky = cieloKarakorum(peak, ground);
  it("has the three kinds the mountain makes", () => {
    expect(new Set(sky.map((c) => c.kind))).toEqual(new Set(["lenticular", "estandarte", "orografica"]));
  });
  it("blows from the west (the westerlies), so the banner is on the east of the summit", () => {
    expect(KARAKORUM.wind.x).toBeGreaterThan(0);
    const b = sky.find((c) => c.kind === "estandarte")!;
    for (const p of b.puffs) expect(b.x + p.dx).toBeGreaterThan(peak.x);
  });
  it("stays round the mountain, far from the hall inside it (its own scene at (9000, 9000): no clouds in the ship)", () => {
    for (const c of sky) expect(Math.hypot(c.x - peak.x, c.z - peak.z)).toBeLessThan(800);
  });
  it("is cheap: at most 60 puffs", () => {
    expect(puffCount(sky)).toBeLessThanOrEqual(60);
  });
});
