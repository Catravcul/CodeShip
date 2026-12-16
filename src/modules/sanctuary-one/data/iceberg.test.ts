import { describe, expect, it } from "vitest";
import type { Body } from "@modules/aerial-sanctuary/domain/walk";
import { STEP_M } from "@modules/aerial-sanctuary/domain/walk";
import { FreeWalk } from "@modules/aerial-sanctuary/application/free-walk";
import { BERGS, BERG_FACTS, DERIVA, VARADO, bergAt, bergDwellers, tabularBerg, toWorld } from "./iceberg";
import { DRIFT, landscape } from "./paisaje";
import { buildS1Layout } from "./layout";
import { model } from "./catalog";
import { realism, MIN_SCORE } from "./realismo";
import { LOBES, TOWERS, WATER_Y } from "./site";
import { WalkIndex } from "./walk-index";

/**
 * D9 (Berón 2026-12-08): «el iceberg del santuario 1 no está habitado. Averigua si es por la altura o por el modelo,
 * hazlo como un iceberg real y habítalo». The cause was both: a 24–30 m wall all round with no way up (no ramp, no
 * floor on top, only a solid) and its four visitors floating still in the water beside it.
 */
describe("el iceberg real (D9; desde K9, una isla de hielo de Petermann)", () => {
  for (const spec of BERGS) {
    const g = tabularBerg(spec);
    it(`${spec.name}: isla de hielo de Petermann (K9): ~5 m fuera del agua, mucho más larga que alta y con paredes verticales`, () => {
      expect(spec.freeboard).toBeGreaterThanOrEqual(BERG_FACTS.freeboard[0]);
      expect(spec.freeboard).toBeLessThanOrEqual(BERG_FACTS.freeboard[1]);
      expect(spec.length / spec.freeboard).toBeGreaterThan(BERG_FACTS.lengthToHeight);
      // Its top is flat: every high deck at the freeboard.
      const tops = g.decks.filter((d) => d.y > spec.freeboard - 0.01);
      expect(tops.length).toBeGreaterThanOrEqual(3);
      for (const d of tops) expect(d.y).toBeCloseTo(spec.freeboard, 5);
    });
    it(`${spec.name}: blanco arriba (nieve), azul en las paredes y bajo el agua, con bandas y grietas`, () => {
      const colors = new Set(g.parts.map((p) => p[6]));
      expect(colors.size).toBeGreaterThanOrEqual(5);
      expect(g.parts.some((p) => p[6] === BERG_FACTS.colors.grieta)).toBe(true);
      expect(g.parts.some((p) => p[6] === BERG_FACTS.colors.banda)).toBe(true);
    });
    it(`${spec.name}: un camino real arriba (el pie de hielo junto al agua y una rampa de nieve en un arroyo de hielo)`, () => {
      // The ice foot is at the water: she and the seals come out onto it from swimming.
      const foot = g.decks[0]!;
      expect(foot.y - 0).toBeLessThan(0.6);
      // From the foot to the top, deck to deck, never a step higher than she (or a penguin) takes.
      const touch = (a: (typeof g.decks)[number], b: (typeof g.decks)[number]) => a.x0 <= b.x1 + 1e-6 && b.x0 <= a.x1 + 1e-6 && a.z0 <= b.z1 + 1e-6 && b.z0 <= a.z1 + 1e-6;
      const seen = new Set([0]);
      for (let grew = true; grew; ) {
        grew = false;
        g.decks.forEach((d, i) => {
          if (seen.has(i)) return;
          if ([...seen].some((j) => touch(g.decks[j]!, d) && Math.abs(g.decks[j]!.y - d.y) <= STEP_M)) {
            seen.add(i);
            grew = true;
          }
        });
      }
      expect([...seen].some((i) => g.decks[i]!.y >= spec.freeboard - 0.01)).toBe(true);
      // The ramp is gentle: under 20° (the emperors' «shallow ice ramp», Fretwell et al. 2014).
      expect(Math.atan(g.rise / g.run) * (180 / Math.PI)).toBeLessThan(20);
      // No wall of ice stands on a deck.
      for (const d of g.decks) for (const s of g.blocks) expect(s.x0 < d.x1 - 0.01 && d.x0 < s.x1 - 0.01 && s.z0 < d.z1 - 0.01 && d.z0 < s.z1 - 0.01 && d.y < spec.freeboard - 0.01, `${d.x0},${d.z0}`).toBe(false);
    });
    it(`${spec.name}: pasa la revisión de realismo (80 puntos, nada en el aire)`, () => {
      const r = realism(model(spec.id));
      expect(r.score).toBeGreaterThanOrEqual(MIN_SCORE);
      expect(r.floating).toBe(0);
    });
  }
});

describe("dónde están: fuera del anillo de los árboles, relativos a la isla y los casquetes", () => {
  const items = landscape().filter((it) => it.model.startsWith("iceberg"));
  it("hay dos, cada uno lejos de los troncos y de los casquetes (si se mueven, los icebergs los siguen)", () => {
    expect(items.map((i) => i.model).sort()).toEqual([DERIVA.id, VARADO.id].sort());
    for (const it of items) {
      const half = Math.hypot(model(it.model).size.x, model(it.model).size.z) / 2;
      for (const t of TOWERS) expect(Math.hypot(it.x - t.x, it.z - t.z) - half, t.id).toBeGreaterThan(40);
      for (const l of LOBES.filter((q) => q.r > 0)) expect(Math.hypot(it.x - l.x, it.z - l.z) - half - l.r, l.name).toBeGreaterThan(30);
    }
  });
  it("la deriva tampoco pasa por ningún tronco ni casquete", () => {
    const half = Math.hypot(model(DERIVA.id).size.x, model(DERIVA.id).size.z) / 2;
    for (let k = 0; k <= 20; k++) {
      const x = DRIFT.a.x + ((DRIFT.b.x - DRIFT.a.x) * k) / 20;
      const z = DRIFT.a.z + ((DRIFT.b.z - DRIFT.a.z) * k) / 20;
      for (const t of TOWERS) expect(Math.hypot(x - t.x, z - t.z) - half).toBeGreaterThan(40);
      for (const l of LOBES.filter((q) => q.r > 0)) expect(Math.hypot(x - l.x, z - l.z) - half - l.r).toBeGreaterThan(30);
    }
  });
  it("bergAt gira el iceberg en ángulos rectos, con el pie de hielo hacia el santuario", () => {
    const at = bergAt(VARADO, 225);
    expect(Math.abs(Math.sin(at.rot * 2))).toBeLessThan(1e-9);
    const foot = toWorld({ x: -VARADO.length / 2, z: 0 }, at);
    expect(Math.hypot(foot.x, foot.z)).toBeLessThan(Math.hypot(at.x, at.z));
  });
});

describe("habitado (fauna ártica que usa el hielo, K8)", () => {
  const L = buildS1Layout(1);
  for (const spec of BERGS) {
    const at = L.instances.find((q) => q.model === spec.id)!;
    const d = model(spec.id);
    const on = L.instances.filter((q) => model(q.model).category === "animal" && Math.abs(q.x - at.x) < d.size.x / 2 + 30 && Math.abs(q.z - at.z) < d.size.z / 2 + 30);
    it(`${spec.name}: araos, focas anilladas y gaviotas marfil (K8), la mayoría sobre el hielo y no en el agua`, () => {
      const kinds = new Set(on.map((q) => q.model));
      for (const k of ["arao", "foca-anillada", "gaviota-marfil"]) expect(kinds.has(k), k).toBe(true);
      expect(on.length).toBeGreaterThanOrEqual(20);
      const dry = on.filter((q) => q.y > WATER_Y + 0.1);
      expect(dry.length / on.length).toBeGreaterThan(0.75);
      // Up on its top, and some on their way up the ramp.
      expect(on.filter((q) => q.y >= at.y + spec.freeboard - 0.01).length).toBeGreaterThanOrEqual(10);
      // K9: on the ice island's 5 m, «on their way up» is between its foot and its top.
      expect(on.filter((q) => q.y > at.y + 1 && q.y < at.y + spec.freeboard - 0.3).length).toBeGreaterThanOrEqual(2);
    });
    it(`${spec.name}: cada uno pisa el hielo (ningún animal en el aire ni dentro de la pared)`, () => {
      const g = tabularBerg(spec);
      const pose = { x: at.x, z: at.z, rot: at.rot };
      const decks = g.decks.map((q) => ({ ...q, ...toWorld({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 }, pose), w: q.x1 - q.x0, d: q.z1 - q.z0 }));
      const over = (x: number, z: number, y: number) =>
        decks.some((q) => {
          const turned = Math.abs(Math.sin(at.rot)) > 0.5;
          const hx = (turned ? q.d : q.w) / 2, hz = (turned ? q.w : q.d) / 2;
          return Math.abs(x - q.x) <= hx + 1e-6 && Math.abs(z - q.z) <= hz + 1e-6 && Math.abs(at.y + q.y - y) < 0.01;
        });
      for (const q of on.filter((a) => a.y > WATER_Y + 0.1)) {
        expect(over(q.x, q.z, q.y), `${q.name} ${q.x},${q.y},${q.z}`).toBe(true);
        const w = q.wander;
        if (w) for (let k = 0; k < 8; k++) expect(over(w.x + Math.cos(k) * w.r, w.z + Math.sin(k) * w.r, q.y), `${q.name} ronda`).toBe(true);
      }
    });
  }
  it("los del iceberg a la deriva viajan con él", () => {
    const drift = L.drift!;
    const at = L.instances[drift.index]!;
    const dwellers = bergDwellers(DERIVA, { x: at.x, z: at.z, rot: at.rot });
    expect(drift.visitors.length).toBe(dwellers.length);
    for (const i of drift.visitors) expect(L.instances[i]!.wander).toBeUndefined();
  });
  it("Doménica sale del agua al pie de hielo del varado y sube andando hasta arriba", () => {
    const at = L.instances.find((q) => q.model === VARADO.id)!;
    const g = tabularBerg(VARADO);
    const pose = { x: at.x, z: at.z, rot: at.rot };
    const ix = new WalkIndex(L.world);
    let y = -1.7;
    const w = new FreeWalk((x, z) => ix.near(x, z, y), { walk: 1.6, swim: 1.2 }, 0);
    // In the water 6 m off the foot, in line with the ramp; she heads along the ramp (the model's +x).
    const start = toWorld({ x: -VARADO.length / 2 - 6, z: g.rampZ }, pose);
    const ahead = toWorld({ x: -VARADO.length / 2 + 100, z: g.rampZ }, pose);
    const yaw = Math.atan2(-(ahead.x - start.x), -(ahead.z - start.z));
    let b: Body = { x: start.x, y, z: start.z, motion: "agua", area: "mar" };
    let top = -Infinity;
    for (let t = 0; t < 140; t += 0.1) {
      const c = w.carry(0.1, b);
      b = c.body;
      y = b.y;
      top = Math.max(top, b.y);
      // Up: she stops there (walking on she would reach the far end and could jump into the sea).
      if (b.y >= at.y + VARADO.freeboard - 0.01) break;
      if (!c.busy) b = w.move(0.1, b, { forward: 1, right: 0, yaw, pitch: 0, run: true });
    }
    expect(b.motion).toBe("gravedad");
    expect(top).toBeCloseTo(at.y + VARADO.freeboard, 1);
  });
});
