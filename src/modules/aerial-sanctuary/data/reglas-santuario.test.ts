import { describe, expect, it } from "vitest";
import { canHunt, defense, predatorPower } from "@modules/fauna/domain/predation";
import { levelOf } from "@modules/fauna/domain/population";
import { advance, createBiome } from "../domain/bioma";
import { agentTraits } from "./bioma-conducta";
import type { AnimalSpec } from "./bioma";
import { s3People } from "./bioma";
import { FUERA_S3, REAL_BIOME, REAL_DRAW_SCALE, REAL_POPULATION, realBiome, realPlan } from "./bioma-real";

/**
 * LAS TRES REGLAS DE TODO SANTUARIO, en el 3 (D87, T73; docs/design/reglas.md §6): su cadena alimenticia propia, la
 * regla de animales por persona y la flora y la fauna al doble (con el tope de 20 m). Las del 1, en
 * sanctuary-one/data/reglas-santuario.test.ts; las del 2, en reglas-s2.test.ts.
 */
const animals = (def = REAL_BIOME) => def.species.filter((s): s is AnimalSpec => s.kind === "animal");

describe("Reglas de todo santuario: el 3 (fuera, la Isla de las alturas: Galápagos desde T81)", () => {
  it("(a) tiene su cadena alimenticia propia: productores, presas, depredadores medios y de ápice, y cada uno come lo que hay en su isla", () => {
    const ids = new Set([...REAL_BIOME.species.map((s) => s.id), ...REAL_BIOME.remains.map((r) => r.id)]);
    expect(REAL_BIOME.species.some((s) => s.kind === "planta")).toBe(true);
    for (const t of [2, 3, 4]) expect(animals().some((s) => s.trophic === t), `nivel trófico ${t}`).toBe(true);
    for (const s of animals()) {
      expect(s.diet.length, s.id).toBeGreaterThan(0);
      for (const f of s.diet) expect(ids.has(f.food), `${s.id} come ${f.food}`).toBe(true);
    }
    // Cada depredador de ápice caza a alguien de la isla, y cada herbívoro grande tiene quien lo cace o lo aproveche.
    for (const s of animals().filter((x) => x.trophic === 4)) expect(s.diet.some((f) => animals().some((a) => a.id === f.food)), s.id).toBe(true);
    for (const id of ["tortuga", "iguana-terrestre", "iguana-marina", "lagartija", "pinzon", "piquero"]) expect(animals().some((a) => a.diet.some((f) => f.food === id)), id).toBe(true);
  });

  it("(a) la cadena sigue viva dos años con la regla (3 y 5 por persona): ninguna especie residente falta más de once meses seguidos (la que se queda sin pareja la recupera de otro valle en su mes de cría)", () => {
    for (const k of [3, 5]) {
      const st = createBiome(7, realBiome(k));
      const gap = new Map<string, number>();
      const worst = new Map<string, number>();
      for (let m = 0; m < 24; m++) {
        advance(st, 30.4);
        for (const s of animals(st.def).filter((x) => !x.visitor)) {
          const g = st.animals.some((a) => a.species === s.id && !a.dead) ? 0 : (gap.get(s.id) ?? 0) + 1;
          gap.set(s.id, g);
          worst.set(s.id, Math.max(worst.get(s.id) ?? 0, g));
        }
      }
      for (const [id, g] of worst) expect(g, `k=${k}: ${id}`).toBeLessThanOrEqual(11);
    }
  }, 60000);

  it("(b) cumple la regla de animales por persona: K × personas, 70 / 22 / 8 % por nivel trófico, al menos dos de cada especie", () => {
    const people = s3People();
    for (const k of [3, 4, 5, 6]) {
      const n = realPlan(k);
      expect([...n.values()].reduce((a, b) => a + b, 0), `k=${k}`).toBe(k * people);
      for (const [id, c] of n) expect(c, `k=${k}: ${id}`).toBeGreaterThanOrEqual(2);
      const prey = [...n].filter(([id]) => levelOf(id, REAL_POPULATION) === "presa").reduce((a, [, c]) => a + c, 0);
      expect(prey / (k * people), `k=${k}: presas`).toBeGreaterThan(0.6);
    }
    // La escena vive el plan: cada residente empieza con lo suyo y cada visitante trae su bandada.
    const n = realPlan();
    for (const s of animals()) expect(s.visitor ? s.visitor.count : s.start, s.id).toBe(n.get(s.id));
  });

  it("(c) flora y fauna al doble, y ningún animal dibujado pasa de 20 m", () => {
    expect(FUERA_S3.flora).toBe(2);
    expect(FUERA_S3.animales).toBe(2);
    expect(REAL_DRAW_SCALE).toBe(2);
    expect(REAL_BIOME.drawScale).toBe(REAL_DRAW_SCALE);
    for (const s of animals()) expect(Math.max(s.size.x, s.size.y, s.size.z) * REAL_DRAW_SCALE, s.id).toBeLessThanOrEqual(FUERA_S3.animalMaxM);
  });

  it("(c) el doble no cambia quién caza a quién: los mismos pares a tamaño real que al doble", () => {
    const tr = agentTraits();
    const pairs = (k: number) =>
      animals()
        .flatMap((h) => animals().map((p) => [h.id, p.id] as const))
        .filter(([h, p]) => tr[h] && tr[p] && canHunt(tr[h]!, predatorPower(tr[h]!, k), p, tr[p]!, k, "tierra", h))
        .map(([h, p]) => `${h}>${p}`);
    expect(pairs(REAL_DRAW_SCALE)).toEqual(pairs(1));
    expect(defense(tr["tortuga"]!, 2)).toBeGreaterThan(0);
  });
});
