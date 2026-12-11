import { ARBOLES_COLOSALES } from "@modules/aerial-sanctuary/data/arboles-colosales";
import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, NAVE, colossalTrees } from "./montana";
import { BRANCH_REACH_M, NAVE_TREES, branchPerchOf, branchPerches, nestSites } from "./plantas-nave";
import { hallGeo } from "../application/biome-life";
import { ANIMALS_PER_PERSON } from "@modules/settings/domain/settings";

/** Insects that perch on one branch at a time (ours, as a plant's crown before T35). */
const PER_PERCH = 4;

describe("Las plantas de la nave, retiradas con la isla (D18, T35: estaban sobre su tierra)", () => {
  it("no queda ninguna planta del Carbonífero en el suelo de la nave (ni isla ni tierra); sus especies se guardan", () => {
    const L = buildLayout(1);
    const inHall = (x: number, z: number) => Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half;
    expect(L.world.floors.some((f) => f.area === "entrenamiento:isla" && inHall(f.x0, f.z0))).toBe(false);
    expect(L.areas.some((a) => a.id === "entrenamiento:isla" || a.id === "entrenamiento:bosque-carbonifero")).toBe(false);
    expect(NAVE_TREES.length).toBe(5);
  });
});

describe.runIf(ARBOLES_COLOSALES.activos)("(sin árboles desde D56) Posarse y anidar en las ramas de los árboles colosales (Berón 2026-12-07: «suficiente área en sus ramas para todos los insectos»)", () => {
  it("hay perchas y nidos en los árboles de la pared de arriba (sobre el lago), más que insectos en el ajuste más alto", () => {
    const most = Math.max(...ANIMALS_PER_PERSON.map(Number)) * 25;
    expect(branchPerches().length).toBeGreaterThanOrEqual(PER_PERCH * most);
    const high = colossalTrees().filter((t) => t.foot.y > 400 && t.depth > 150);
    expect(high.length).toBeGreaterThanOrEqual(4);
    for (const t of high) expect(branchPerches().some((p) => p.tree === t.id), t.id).toBe(true);
    for (const p of branchPerches()) expect(p.y).toBeGreaterThan(NAVE.skyY + 20);
    expect(nestSites().length).toBeGreaterThanOrEqual(high.length * 8);
  });

  it("desde cualquier hogar del anillo de la nave hay una rama a su alcance, y la semilla los reparte por varias ramas", () => {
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
});
