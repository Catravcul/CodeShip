import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, ISLE, SHORE, hollowPlan } from "./montana";
import { BRANCH_REACH_M, GARDEN, NAVE_TREES, PERCH, PERCH_AT, branchPerchOf, branchPerches, nestSites, navePlants, nearestPlant, perchOf, plantKeepOut } from "./plantas-nave";
import { colossalTrees } from "./montana";
import { airBiome, carbonBiome, type AnimalSpec } from "./bioma";
import { createBiome } from "../domain/bioma";
import { carbonHallGeo, hallGeo } from "../application/biome-life";
import { ANIMALS_PER_PERSON } from "@modules/settings/domain/settings";

const L = buildLayout(1);
const pupa = hollowPlan(L).pupa;
const keep = plantKeepOut(L.world.floors, pupa.gallery);
const plants = navePlants(pupa, keep, carbonHallGeo().zone("bosque-carbonifero"));

describe("Las plantas de la nave: una percha para cada insecto gigante (Berón 2026-11-28)", () => {
  it("cada insecto, de cualquier especie y en cualquier hogar, tiene una planta a menos de PERCH.maxM", () => {
    const far: string[] = [];
    for (const [def, geo] of [[airBiome(6), hallGeo()], [carbonBiome(6), carbonHallGeo()]] as const)
      for (const s of def.species.filter((x): x is AnimalSpec => x.kind === "animal"))
        for (let seed = 0; seed < 200; seed++) {
          const h = geo.home(s.habitat, seed);
          const d = nearestPlant(plants, h.x, h.z);
          if (d > PERCH.value.maxM) far.push(`${s.id} (${h.x.toFixed(0)}, ${h.z.toFixed(0)}) a ${d.toFixed(0)} m`);
        }
    expect(far.slice(0, 5)).toEqual([]);
  });

  it("hay plantas para todos los insectos del ajuste más alto (PERCH.perPlant por planta)", () => {
    const most = Math.max(...ANIMALS_PER_PERSON.map(Number));
    const n = createBiome(1, airBiome(most)).animals.length + createBiome(7, carbonBiome(most)).animals.length;
    expect(n).toBeGreaterThan(50);
    expect(plants.length).toBeGreaterThanOrEqual(Math.ceil(n / PERCH.value.perPlant));
  });

  it("repartidas por toda la isla central, no en una esquina: cada lado de la isla tiene su parte; ninguna en el andén de los muros", () => {
    const side = (p: { x: number; z: number }) => {
      const dx = p.x - HOLLOW.x;
      const dz = p.z - HOLLOW.z;
      return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? "este" : "oeste") : dz > 0 ? "norte" : "sur";
    };
    const shore = plants.filter((p) => p.where === "isla");
    for (const p of plants) expect(Math.hypot(p.x - HOLLOW.x, p.z - HOLLOW.z), `${p.species} ${p.x},${p.z}`).toBeLessThan(ISLE.r);
    for (const p of plants) expect(Math.max(Math.abs(p.x - HOLLOW.x), Math.abs(p.z - HOLLOW.z))).toBeLessThan(SHORE.inner);
    for (const s of ["norte", "sur", "este", "oeste"]) {
      const n = shore.filter((p) => side(p) === s).length;
      expect(n / shore.length, s).toBeGreaterThan(0.15);
    }
    for (const t of NAVE_TREES) expect(shore.some((p) => p.species === t), t).toBe(true);
  });

  it("alrededor de la pupa, su jardín de tierra con helechos arborescentes (Psaronius), sin tapar el muelle", () => {
    const garden = plants.filter((p) => p.where === "jardin");
    const I = pupa.island;
    const g = pupa.gallery;
    expect(garden.filter((p) => p.species === "psaronius").length).toBeGreaterThanOrEqual(12);
    for (const p of garden) {
      expect(p.x > I.x0 && p.x < I.x1 && p.z > I.z0 && p.z < I.z1).toBe(true);
      expect(p.x > g.x0 && p.x < g.x1 && p.z > g.z0 && p.z < g.z1).toBe(false);
    }
    expect(L.world.floors.some((f) => f.area === "entrenamiento:pupa-jardin")).toBe(true);
    expect(GARDEN.stepM).toBeGreaterThan(0);
  });

  it("el tramo del bosque del Carbonífero (hogar de sus gigantes) es más espeso que el resto de la isla", () => {
    const z = carbonHallGeo().zone("bosque-carbonifero");
    const n = plants.filter((p) => Math.hypot(p.x - z.x, p.z - z.z) < 120).length;
    expect(n).toBeGreaterThanOrEqual(40);
  });

  it("ninguna planta en los muelles de las compuertas, en el muelle de la pupa ni en el criadero", () => {
    for (const p of plants) for (const k of keep) expect(p.x > k.x0 && p.x < k.x1 && p.z > k.z0 && p.z < k.z1, `${p.species} ${p.x},${p.z}`).toBe(false);
  });
});

describe("Posarse: cada insecto en reposo, en la copa de la planta más cercana (Berón 2026-11-28: «deben verse volando o posados»)", () => {
  it("el sitio de posarse está en una planta a ≤ PERCH.maxM, a la altura de su copa, y cambia de rama con la semilla", () => {
    for (const z of ["estepa", "rio", "pradera", "nieves", "bosque", "enebral", "pedrera"]) {
      const h = hallGeo().home(z, 5);
      const q = perchOf(plants, h.x, h.z, 5)!;
      expect(q, z).toBeDefined();
      const p = plants.find((x) => x === q.plant)!;
      expect(Math.hypot(p.x - h.x, p.z - h.z), z).toBeLessThanOrEqual(PERCH.value.maxM);
      expect(q.y - p.y, z).toBeCloseTo(PERCH_AT[p.species], 6);
      expect(Math.hypot(q.x - p.x, q.z - p.z), z).toBeLessThan(4);
    }
    const a = perchOf(plants, HOLLOW.x + 150, HOLLOW.z, 1)!;
    const b = perchOf(plants, HOLLOW.x + 150, HOLLOW.z, 2)!;
    expect(a.x !== b.x || a.z !== b.z).toBe(true);
    // Off the island, only under a colossal tree's crown (a branch); at the foot of the walls, nowhere to perch.
    const off = perchOf(plants, HOLLOW.x + ISLE.r + 30, HOLLOW.z, 1);
    if (off) expect(off.branch).toBeDefined();
    expect(perchOf(plants, HOLLOW.x + 620, HOLLOW.z, 1)).toBeUndefined();
  });
});

describe("Posarse y anidar en las ramas de los árboles colosales (Berón 2026-12-07: «suficiente área en sus ramas para todos los insectos»)", () => {
  it("hay perchas y nidos en todos los árboles, más que insectos en el ajuste más alto", () => {
    const most = Math.max(...ANIMALS_PER_PERSON.map(Number)) * 25;
    expect(branchPerches().length).toBeGreaterThanOrEqual(PERCH.value.perPlant * most);
    for (const t of colossalTrees()) expect(branchPerches().some((p) => p.tree === t.id), t.id).toBe(true);
    expect(nestSites().length).toBeGreaterThanOrEqual(colossalTrees().length * 10);
  });

  it("desde cualquier hogar de la isla hay una rama a su alcance, y la semilla los reparte por varias ramas", () => {
    for (const z of ["estepa", "rio", "pradera", "nieves", "bosque", "enebral", "pedrera"]) {
      const h = hallGeo().home(z, 5);
      const q = branchPerchOf(h.x, h.z, 5)!;
      expect(q, z).toBeDefined();
      expect(Math.hypot(q.x - h.x, q.z - h.z), z).toBeLessThanOrEqual(BRANCH_REACH_M);
      expect(q.y, z).toBeGreaterThan(150);
    }
    const seen = new Set(Array.from({ length: 12 }, (_, s) => JSON.stringify(branchPerchOf(HOLLOW.x + 200, HOLLOW.z, s))));
    expect(seen.size).toBeGreaterThan(4);
  });

  it("perchOf da una rama cuando está más cerca que cualquier planta (bajo las copas, en la orilla de la isla)", () => {
    const p = branchPerches().map((b) => ({ b, d: nearestPlant(plants, b.x, b.z) })).find((q) => q.d > 5 && q.d < PERCH.value.maxM)!;
    expect(p).toBeDefined();
    const q = perchOf(plants, p.b.x, p.b.z, 3)!;
    expect(q.branch).toBeDefined();
  });
});

