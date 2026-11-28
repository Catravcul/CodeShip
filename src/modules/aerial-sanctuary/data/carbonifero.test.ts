import { describe, expect, it } from "vitest";
import { airBiome, carbonBiome } from "./bioma";
import { CARBON_O2, CARBON_SCALE, CARBON_SPECIES } from "./carbonifero";
import { NAVE_TREES } from "./plantas-nave";

const def = carbonBiome(4);

describe("el bosque del Carbonífero en la isla de la nave (carbonifero.md)", () => {
  it("su flora se queda, a su tamaño real: los cinco árboles del pantano y su hojarasca", () => {
    const ids = CARBON_SPECIES.map((s) => s.id);
    for (const t of NAVE_TREES) expect(ids, t).toContain(t);
    expect(ids).toContain("hojarasca");
    expect(CARBON_SCALE.value).toBe(1);
    expect(CARBON_O2.value).toBeGreaterThan(0.3);
    for (const s of CARBON_SPECIES) expect(s.source.length, s.id).toBeGreaterThan(40);
  });

  it("sus gigantes se retiraron (Berón 2026-11-28: «no es necesario traer los del carbonífero»): ni en su bosque ni en la nave", () => {
    const retired = ["arthropleura", "mazothairos", "meganeura", "meganeuropsis", "insectos-carbonifero"];
    for (const id of retired) expect(def.species.some((s) => s.id === id), id).toBe(false);
    expect(def.species.filter((s) => s.kind !== "planta").length).toBe(0);
    // The roach of the hall is today's (Periplaneta americana), not the Carboniferous roachoid.
    expect(airBiome(4).species.find((s) => s.id === "cucaracha")?.latin).toBe("Periplaneta americana");
  });
});
