import { describe, expect, it } from "vitest";
import { CLOUD_KINDS, ETAGES_POLAR_M, KARAKORUM, ANTARTIDA, SOBRE_LAS_NUBES, cieloAntartida, cieloKarakorum, cieloSobreLasNubes } from "./nubes";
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

describe("D62, D73–D76: sanctuary 3's floors on clouds round the summit; the sea, water again (no sea of clouds)", () => {
  const pisos = Array.from({ length: 20 }, (_, i) => ({ x: i * 300, y: 400 + i * 3, z: 0, r: 60 }));
  const torres = [{ x: 0, y: 500, z: 900, r: 110, grosor: 280 }, { x: 900, y: 330, z: 900, r: 270, grosor: 240, colosal: true }];
  const rodillos = [{ rect: { x0: -2200, x1: 2300, z0: 1700, z1: 1900 }, y: 340, grosor: 110 }];
  const sky = cieloSobreLasNubes(pisos, torres, rodillos);
  it("real kinds: cumulus under the floors, colossal clouds and a roll cloud; no stratocumulus sea nor banks (D76)", () => {
    expect(new Set(sky.map((c) => c.kind))).toEqual(new Set(["cumulo", "colosal", "rodillo"]));
    for (const c of sky) expect(CLOUD_KINDS[c.kind], c.kind).toBeDefined();
    expect(sky.filter((c) => c.kind === "cumulo")).toHaveLength(pisos.length + 1);
    expect(sky.some((c) => c.kind === "estratocumulo")).toBe(false);
  });
  it("each floor's cumulus as deep as a mediocris over 9 (70–95 m), its top under its floor", () => {
    for (const c of sky.filter((q) => q.kind === "cumulo").slice(0, pisos.length)) {
      const hi = Math.max(...c.puffs.map((p) => c.y + p.dy + p.sy));
      const lo = Math.min(...c.puffs.map((p) => c.y + p.dy - p.sy));
      expect(hi - lo).toBeGreaterThanOrEqual(SOBRE_LAS_NUBES.cumulo.thick[0] - 1);
      expect(hi - lo).toBeLessThanOrEqual(SOBRE_LAS_NUBES.cumulo.thick[1]);
    }
  });
  it("is cheap on the phone: one draw call, at most 1 000 puffs with the Karakoram's", () => {
    expect(puffCount(sky) + 60).toBeLessThanOrEqual(1000);
  });
});
