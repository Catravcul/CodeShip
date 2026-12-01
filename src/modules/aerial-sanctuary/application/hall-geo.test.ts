import { describe, expect, it } from "vitest";
import { BiomeLife, hallGeo, carbonHallGeo } from "./biome-life";
import { airBiome, naveBiome } from "../data/bioma";
import { REAL_BIOME } from "../data/bioma-real";
import { BIOME_ZONES } from "../data/bioma-island";
import { HOLLOW, onIsle, onShore, hollowPlan } from "../data/montana";
import { buildLayout } from "../data/layout";
import { FLIGHT } from "./biome-life";
import { navePlants, perchOf, plantKeepOut } from "../data/plantas-nave";

describe("los insectos gigantes dentro de la montaña, en la isla central de la nave (montana-hueca.md)", () => {
  it("cada casa de cada hábitat está en la isla central (nunca en el andén de los muros), y cada zona en la dirección de la suya en la isla de fuera", () => {
    const g = hallGeo();
    for (const z of BIOME_ZONES) {
      const c = g.zone(z.id);
      expect(onIsle(c.x, c.z), z.id).toBe(true);
      for (let s = 0; s < 20; s++) {
        const h = g.home(z.id, s);
        expect(onIsle(h.x, h.z), `${z.id} ${s}`).toBe(true);
        expect(onShore(h.x, h.z), `${z.id} ${s}`).toBe(false);
      }
    }
    const f = carbonHallGeo().zone("bosque-carbonifero");
    expect(onIsle(f.x, f.z)).toBe(true);
  });

  it("la cadena de los insectos vive y se mueve por la isla central", () => {
    const life = new BiomeLife(hallGeo(), 1, airBiome(4));
    for (let i = 0; i < 40; i++) life.tick(0.25, i * 0.01, i * 0.25, 12, { x: 0, z: 0 }, false);
    const shown = life.poses().filter((p) => !p.hidden);
    expect(shown.length).toBeGreaterThan(10);
    for (const p of shown) if (!p.flying) expect(onIsle(p.x, p.z), p.species).toBe(true);
  });
});

describe("se ven: volando o posados en las plantas de la isla (Berón 2026-11-28: «¿dónde están?»)", () => {
  const L = buildLayout(1);
  const pupa = hollowPlan(L).pupa;
  const plants = navePlants(pupa, plantKeepOut(L.world.floors, pupa.gallery), carbonHallGeo().zone("bosque-carbonifero"));
  it("en noviembre la mayoría está fuera y despierta (el calendario de la nave), y de noche los voladores duermen en la copa de una planta", () => {
    const life = new BiomeLife(hallGeo(), 1, naveBiome(4));
    life.perch = (x, z, seed) => perchOf(plants, x, z, seed);
    for (let i = 0; i < 40; i++) life.tick(0.25, i * 0.001, i * 0.25, 12, { x: HOLLOW.x, z: HOLLOW.z }, false);
    const day = life.poses();
    expect(day.filter((p) => !p.hidden).length / day.length).toBeGreaterThan(0.7);
    for (let i = 0; i < 80; i++) life.tick(0.25, 0.05 + i * 0.001, 20 + i * 0.25, 23, { x: HOLLOW.x, z: HOLLOW.z }, false);
    const fliers = life.poses().filter((p) => !p.hidden && FLIGHT[p.species] && p.stage !== "cria" && p.stage !== "joven");
    expect(fliers.length).toBeGreaterThan(5);
    const up = fliers.filter((p) => p.y > 4 && /posad/.test(p.label));
    expect(up.length / fliers.length).toBeGreaterThan(0.8);
  });
});

describe("fuera, la fauna real de la montaña (bioma-real.ts)", () => {
  it("son los animales de Khunjerab a tamaño real (sin ×400), cada uno con su fuente, y ningún insecto gigante", () => {
    expect(REAL_BIOME.drawScale ?? 1).toBe(1);
    const animals = REAL_BIOME.species.filter((s) => s.kind === "animal");
    expect(animals.map((s) => s.id)).toEqual(expect.arrayContaining(["ibice", "markhor", "leopardo", "quebrantahuesos", "marmota"]));
    for (const s of REAL_BIOME.species) expect(s.source.length, s.id).toBeGreaterThan(10);
    for (const s of animals) expect((s as { shape: string }).shape, s.id).not.toBe("insecto");
  });
});
