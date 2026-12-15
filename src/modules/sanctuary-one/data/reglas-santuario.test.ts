import { describe, expect, it } from "vitest";
import { allocate, COLD_SANCTUARY_TABLE, GROUPS, levelOf, plan } from "@modules/fauna/domain/population";
import { ANIMALS_PER_PERSON_S1 } from "./layout";
import { OVERRIDES } from "./overrides";
import { TRAITS } from "./rasgos";
import { STAFF } from "./site";

/**
 * LAS TRES REGLAS DE TODO SANTUARIO, en el 1 (D87, T73; docs/design/reglas.md §6): su cadena alimenticia propia, la
 * regla de animales por persona (el PopulationPlan de Cold Sanctuary) y la flora y la fauna de fuera al doble con el
 * tope de 20 m (D82, T70). Las del 3, en aerial-sanctuary/data/reglas-santuario.test.ts.
 */
const SPECIES = Object.keys(GROUPS);

describe("Reglas de todo santuario: el 1 (el santuario terrestre)", () => {
  it("(a) tiene su cadena alimenticia propia: presas, depredadores medios y de ápice, y cada cazador caza en su santuario", () => {
    for (const l of ["presa", "meso", "apice"] as const) expect(SPECIES.some((s) => levelOf(s) === l), l).toBe(true);
    for (const s of SPECIES) {
      const t = TRAITS[s];
      expect(t, s).toBeTruthy();
      for (const prey of t!.eats ?? []) expect(SPECIES, `${s} come ${prey}`).toContain(prey);
    }
    // Cada depredador de ápice caza a alguien de aquí, y cada presa tiene quien la cace.
    for (const s of SPECIES.filter((x) => levelOf(x) === "apice")) expect(TRAITS[s]!.eats?.length ?? 0, s).toBeGreaterThan(0);
    const hunted = new Set(SPECIES.flatMap((s) => TRAITS[s]!.eats ?? []));
    for (const s of SPECIES.filter((x) => levelOf(x) === "presa" && TRAITS[x]!.diet === "herbivoro")) expect(hunted.has(s), s).toBe(true);
  });

  it("(b) cumple la regla de animales por persona: K × personas (el personal y Doménica), por nivel trófico, con su grupo mínimo", () => {
    const people = STAFF.length + 1;
    expect(ANIMALS_PER_PERSON_S1).toBe(5);
    for (const k of [3, 4, 5, 6]) {
      const n = plan(people, k);
      expect([...n.values()].reduce((a, b) => a + b, 0), `k=${k}`).toBe(k * people);
      expect(n).toEqual(allocate(k * people, SPECIES, COLD_SANCTUARY_TABLE).counts);
      for (const s of SPECIES) expect(n.get(s) ?? 0, `k=${k}: ${s}`).toBeGreaterThan(0);
    }
  });

  it("(c) flora y fauna de fuera al doble, sin tope (D175; la prueba común: fauna/application/tallas-base.test.ts)", () => {
    expect(OVERRIDES.fuera?.animales).toBe(2);
    expect(OVERRIDES.fuera?.flora).toBe(2);
    expect(OVERRIDES.fuera && "animalMaxM" in OVERRIDES.fuera).toBe(false);
    expect(OVERRIDES.fuera?.floraModelos?.length ?? 0).toBeGreaterThan(0);
  });
});
