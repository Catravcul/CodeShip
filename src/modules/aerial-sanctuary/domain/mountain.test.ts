import { describe, expect, it } from "vitest";
import { BELTS, BIOME_ZONES, MOUNTAIN, beltAt } from "../data/bioma-island";
import { altitudeOf, conoAt, bankAt, beltOf, gorgeAt, heightAt, heightOfAltitude, keptClear, slopeAt, tempAtAltitude, walkableAt, type MountainDef } from "./mountain";

const M = MOUNTAIN.value;

describe("the mountain of the air island", () => {
  it("rises from the sea to a summit of ~5 000 m real, with the real belts from the steppe to the snows", () => {
    expect(heightAt(M, M.peak.x, M.peak.z)).toBeGreaterThan(480);
    expect(heightAt(M, 0, -M.half.z * 1.1)).toBeLessThan(-0.6);
    expect(altitudeOf(M, heightAt(M, M.peak.x, M.peak.z))).toBeGreaterThan(5000);
    expect(heightOfAltitude(M, altitudeOf(M, 100))).toBeCloseTo(100);
    const belts = new Set(BIOME_ZONES.map((z) => beltAt(z.point.x, z.point.z).belt.id));
    for (const b of BELTS) expect(belts, b.id).toContain(b.id);
    expect(beltOf(BELTS, 2500).id).toBe("submontano");
    expect(beltOf(BELTS, 5300).id).toBe("nival");
  });

  it("has a ring of cliffs too steep to walk, and a gorge cut deep to its river", () => {
    // Straight down from the summit to the south: somewhere a cliff steeper than 60°.
    let steepest = 0;
    for (let z = M.peak.z - 160; z > M.peak.z - 240; z -= 2) steepest = Math.max(steepest, slopeAt(M, M.peak.x, z));
    expect(steepest).toBeGreaterThan(Math.tan((60 * Math.PI) / 180));
    // The gorge at its lookout: the river ~150 m below the rim.
    const g = gorgeAt(M, -380, 160);
    expect(g.q).toBeLessThan(1);
    expect(heightAt(M, -380, 160)).toBeCloseTo(g.floor, 0);
    expect(heightAt(M, -355, 92) - heightAt(M, -380, 160)).toBeGreaterThan(140);
  });

  it("every trail can be walked from end to end, and the station's flat is level", () => {
    for (const t of M.trails!)
      for (let i = 1; i < t.length; i++)
        for (let u = 0; u <= 1; u += 0.02) {
          const x = t[i - 1]!.x + (t[i]!.x - t[i - 1]!.x) * u;
          const z = t[i - 1]!.z + (t[i]!.z - t[i - 1]!.z) * u;
          expect(walkableAt(M, x, z), `(${x.toFixed(0)}, ${z.toFixed(0)})`).toBe(true);
        }
    expect(heightAt(M, -165, -476)).toBe(6);
    expect(heightAt(M, -130, -465)).toBe(6);
  });

  it("is the same every time (deterministic noise)", () => {
    expect(heightAt(M, 123.4, -56.7)).toBe(heightAt(M, 123.4, -56.7));
  });

  it("cools 6,5 °C per km up (ICAO standard atmosphere)", () => {
    expect(tempAtAltitude(20, 1500, 2500)).toBeCloseTo(13.5);
  });

  it("a portal's bank: nothing in front of its face nor in its headwall, over the opening behind it, falling to the sides and past its length", () => {
    const p = { x: 0, z: 0, half: 10, top: 20, setback: 6, length: 30 };
    expect(bankAt(p, 0, -1)).toBe(-Infinity);
    expect(bankAt(p, 0, 5)).toBe(-Infinity);
    expect(bankAt(p, 0, 6)).toBe(20);
    expect(bankAt(p, 9, 20)).toBe(20);
    expect(bankAt(p, 15, 20)).toBe(15);
    expect(bankAt(p, 0, 34)).toBe(16);
    // On a mountain the bank only raises the ground: where the slope is higher it stays.
    const flat: MountainDef = { ...M, core: { x: 0, z: 0, half: 1, baseY: -500, height: 1, cover: 0, caves: [], portals: [p] } };
    const bare: MountainDef = { ...M, core: { x: 0, z: 0, half: 1, baseY: -500, height: 1, cover: 0, caves: [] } };
    expect(heightAt(flat, 0, 10)).toBe(Math.max(20, heightAt(bare, 0, 10)));
    expect(heightAt(flat, 0, -3)).toBe(heightAt(bare, 0, -3));
  });

  it("keeps clear of plants and stones what is listed (capsules): the start's apron, the gates' sills and their ways", () => {
    const m: MountainDef = { ...M, clear: [{ a: { x: 0, z: 0 }, b: { x: 10, z: 0 }, r: 2 }] };
    expect(keptClear(m, 5, 1.9)).toBe(true);
    expect(keptClear(m, 11.5, 0)).toBe(true);
    expect(keptClear(m, 5, 2.1)).toBe(false);
    expect(keptClear({ ...M, clear: [] }, 5, 0)).toBe(false);
  });

  it("the start's apron, the gates' sills and the ways between them are kept clear; the pikas' scree past them is not", () => {
    const core = M.core!;
    expect(core.portals?.length).toBe(3);
    for (const p of core.portals!) {
      expect(keptClear(M, p.x, p.z - 4), `umbral ${p.x}`).toBe(true);
      // The gate stands in a face of the mountain: behind it, the ground over the opening; in front, at the sill.
      expect(heightAt(M, p.x, p.z + p.setback + 1)).toBeGreaterThanOrEqual(p.top - 0.01);
      expect(heightAt(M, p.x, p.z - 3)).toBeLessThan(p.top - 10);
    }
    expect(keptClear(M, 215, -105)).toBe(false);
  });
});


describe("D75 (T67): un cono de toba junto a la costa", () => {
  const c = { x: 0, z: 0, r: 100, h: 40, crater: 20 };
  it("su borde es lo más alto, su cráter hundido, y baja a cero en su pie", () => {
    expect(conoAt(c, 35, 0)).toBeCloseTo(40, 6);
    expect(conoAt(c, 0, 0)).toBeCloseTo(20, 6);
    expect(conoAt(c, 70, 0)).toBeLessThan(40);
    expect(conoAt(c, 70, 0)).toBeGreaterThan(0);
    expect(conoAt(c, 100, 0)).toBe(0);
    expect(conoAt(c, 0, 150)).toBe(0);
  });
});
