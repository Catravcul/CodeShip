import { describe, expect, it } from "vitest";
import { BiomeLife, biomeGeo } from "./biome-life";
import { GAME_DAYS_PER_YEAR } from "../domain/bioma";
import { REAL_BIOME } from "../data/bioma-real";

const tickFor = (life: BiomeLife, seconds: number, day: number, hour: number, from = 0) => {
  for (let t = 0; t < seconds; t += 0.1) life.tick(0.1, day, from + t, hour, undefined, false);
};
/** Game day of the middle of month `m` (day 0 is 20 November). */
const dayOf = (m: number) => (((m - 11.65 + 12) % 12) / 12) * GAME_DAYS_PER_YEAR;

describe("s3 biome on screen: the mountain alive with giant insects", () => {
  it("every insect has a body on the mountain (never in the sea), at its ground or in the air; the labels say what it does", () => {
    const life = new BiomeLife(biomeGeo(1), 1);
    tickFor(life, 30, 0, 12);
    const poses = life.poses();
    expect(poses.length).toBe(life.state.animals.filter((a) => !a.dead).length);
    for (const p of poses) {
      expect(Number.isFinite(p.x + p.y + p.z), p.label).toBe(true);
      expect(p.label).toMatch(/: ./);
      expect(life.geo.isSea(p.x, p.z), p.label).toBe(false);
      // On the ground unless it flies or is perched (on a flower, a plant, a ledge).
      if (!p.flying && !p.perched) expect(Math.abs(p.y - life.geo.ground(p.x, p.z)), p.label).toBeLessThan(0.5);
    }
    // In November the bumblebee queens overwinter, the Apollo is an egg: out of sight. The bees still fly on warm days.
    expect(poses.filter((p) => p.species === "abejorro").every((p) => p.hidden)).toBe(true);
    expect(poses.filter((p) => p.species === "mariposa").every((p) => p.hidden && p.life === "huevo")).toBe(true);
    expect(poses.some((p) => p.species === "abeja" && !p.hidden)).toBe(true);
  });

  it("in July they fly their own ways: bees from flower to flower, the hoverfly hanging still, the dragonfly over the river", () => {
    const life = new BiomeLife(biomeGeo(1), 2);
    const d = dayOf(7);
    life.tick(0.1, d, 0, 12);
    const verbs = new Set<string>();
    for (let t = 0; t < 40; t += 0.25) {
      life.tick(0.25, d, t, 12);
      for (const p of life.poses()) if (!p.hidden && p.flying) verbs.add(`${p.species}:${p.label.split(": ")[1]}`);
    }
    expect([...verbs].some((v) => v.startsWith("abeja:"))).toBe(true);
    expect([...verbs].some((v) => v.startsWith("sirfido:") && /cierne/.test(v))).toBe(true);
    // The dragonflies, if the chain kept them this July (with one rule for the whole sanctuary there are fewer flies:
    // some years they leave early to feed elsewhere in the valley).
    const dragonflies = life.state.animals.some((a) => a.species === "libelula" && !a.dead);
    expect([...verbs].some((v) => v.startsWith("libelula:")) || !dragonflies).toBe(true);
    // Flying low, a few body lengths over its ground (not hundreds of metres up).
    for (const p of life.poses().filter((q) => q.flying)) expect(p.y - life.geo.ground(p.x, p.z), p.label).toBeLessThan(10 * life.lengthOf(p.species) + 10);
  });

  it("each one says what it does (T9b: its figure's gesture): sipping, perched, watching… or the chain's moment", () => {
    const life = new BiomeLife(biomeGeo(1), 2);
    const d = dayOf(7);
    life.tick(0.1, d, 0, 12);
    const doing = new Set<string>();
    let none = 0;
    for (let t = 0; t < 60; t += 0.25) {
      life.tick(0.25, d, t, 12);
      for (const p of life.poses()) {
        if (p.hidden || p.moving) continue;
        if (p.doing) doing.add(p.doing);
        else none++;
      }
    }
    // Still, it always says what it does (sipping a flower, perched, resting…): several things, not one.
    expect(none).toBe(0);
    expect(doing.size).toBeGreaterThanOrEqual(3);
  });

  it("the hornet hovers before the hives", () => {
    const life = new BiomeLife(biomeGeo(1), 3);
    const hive = life.geo.zone("estepa");
    life.hives = [hive];
    const d = dayOf(9);
    let near = 0;
    for (let t = 0; t < 30; t += 0.25) {
      life.tick(0.25, d, t, 12);
      for (const p of life.poses().filter((q) => q.species === "avispon" && !q.hidden && /colmena/.test(q.label))) if (Math.hypot(p.x - hive.x, p.z - hive.z) < 20) near++;
    }
    expect(near).toBeGreaterThan(0);
  });

  it("over game days the chain lives under the scene: eggs are laid and larvae and nymphs show", () => {
    const life = new BiomeLife(biomeGeo(1), 2);
    let t = 0;
    for (let day = 0; day < 20; day += 0.1) {
      t += 0.5;
      life.tick(0.5, day, t, 12, undefined, false);
    }
    expect(life.state.events.some((e) => e.kind === "nace")).toBe(true);
    expect(life.poses().some((p) => (p.life === "larva" || p.life === "ninfa") && !p.hidden)).toBe(true);
  }, 30000);

  it("fuera (Berón 2026-12-07): las tortugas y las iguanas caminan y pastan sin ir y volver paso a paso (T81: antes, las cabras); las aves vuelan y se posan, nunca aletean por el suelo", () => {
    const life = new BiomeLife(biomeGeo(1), 5, REAL_BIOME);
    // A year with fish in the sea: in an El Niño one (the `peces` swarm's bad years) the boobies and the frigatebirds leave.
    const dia = 228;
    life.tick(0.1, dia, 0, 11);
    const track = new Map<number, { x: number; z: number; path: number; back: number; dir?: number; species: string }>();
    const birds = new Set<string>();
    let birdTicks = 0;
    let birdsUp = 0;
    let birdsPerched = 0;
    for (let t = 0; t < 90; t += 0.1) {
      life.tick(0.1, dia, t, 11);
      for (const p of life.poses()) {
        if (p.hidden) continue;
        if (["fragata", "gavilan", "piquero"].includes(p.species) && p.stage !== "cria") {
          birds.add(p.species);
          birdTicks++;
          if (p.flying) birdsUp++;
          if (p.perched) birdsPerched++;
        }
        if (!["tortuga", "iguana-terrestre", "iguana-marina"].includes(p.species) || p.stage === "cria") continue;
        const q = track.get(p.id) ?? { x: p.x, z: p.z, path: 0, back: 0, species: p.species };
        const d = Math.hypot(p.x - q.x, p.z - q.z);
        if (d > 0.01) {
          const dir = Math.atan2(p.x - q.x, p.z - q.z);
          if (q.dir !== undefined && Math.abs(Math.atan2(Math.sin(dir - q.dir), Math.cos(dir - q.dir))) > 2.6) q.back++;
          q.dir = dir;
        }
        track.set(p.id, { ...q, x: p.x, z: p.z, path: q.path + d });
      }
    }
    const goats = [...track.values()];
    expect(goats.length).toBeGreaterThan(10);
    const mean = (f: (q: (typeof goats)[number]) => number) => goats.reduce((a, q) => a + f(q), 0) / goats.length;
    // They go somewhere in a minute and a half, each kind at its pace: the tortoise grazes and bathes (~14 m), the iguanas
    // walk tens of metres. Kind by kind, so the mean does not hang on how many of each the island has (reglas.md §6.2).
    for (const [species, m] of [["tortuga", 10], ["iguana-terrestre", 25], ["iguana-marina", 25]] as const) {
      const suyos = goats.filter((q) => q.species === species);
      expect(suyos.reduce((a, q) => a + q.path, 0) / suyos.length, species).toBeGreaterThan(m);
    }
    // Hardly ever a turn right back (it was ~20 a minute: the rock too steep sent them home and out again).
    expect(mean((q) => q.back) / 1.5).toBeLessThan(3);
    // The big birds spend their day mostly in the air, and rest perched.
    expect([...birds].sort()).toEqual(["fragata", "gavilan", "piquero"]);
    expect(birdsUp / birdTicks).toBeGreaterThan(0.4);
    expect(birdsPerched / birdTicks).toBeGreaterThan(0.05);
  }, 60_000);
});
