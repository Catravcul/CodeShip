import { describe, expect, it } from "vitest";
import { canHunt, defense, predatorPower } from "@modules/fauna/domain/predation";
import { levelOf } from "@modules/fauna/domain/population";
import { FaunaAbisal } from "../application/fauna-abisal";
import { ABISALES_POR_PERSONA, ALIMENTOS_S2, ESPECIES_S2, FUERA_S2, S2_POPULATION, escalaS2, faunaS2Plan, largoDibujoS2, personasS2, rasgosS2 } from "./fauna-s2";

/**
 * LAS TRES REGLAS DE TODO SANTUARIO, en el 2 (D87, T75; docs/design/reglas.md §6): su cadena alimenticia abisal propia,
 * la regla de animales por persona y la flora y la fauna al doble (con el tope de 20 m). Las mismas comprobaciones que
 * el 1 (sanctuary-one/data/reglas-santuario.test.ts) y el 3 (reglas-santuario.test.ts), sobre los datos del 2
 * (data/fauna-s2.ts, application/fauna-abisal.ts).
 */
const ESFERA = { c: { x: 0, y: 0, z: 0 }, r: 1025 };
const ids = new Set(ESPECIES_S2.map((e) => e.id));

describe("Reglas de todo santuario: el 2 (bajo el fondo marino)", () => {
  it("(a) tiene su cadena alimenticia abisal propia: productores sin luz, presas, depredadores medios y de ápice, y cada uno come lo que hay en su globo de agua", () => {
    const alimentos = new Set(ALIMENTOS_S2.map((a) => a.id));
    // Los productores: la quimiosíntesis de las fuentes y la nieve marina que cae (el aporte de fuera).
    expect(alimentos.has("tapete") && alimentos.has("nieve")).toBe(true);
    for (const t of ["presa", "meso", "apice"] as const) expect(ESPECIES_S2.some((e) => e.nivel === t), t).toBe(true);
    for (const e of ESPECIES_S2) {
      expect((e.caza?.length ?? 0) + (e.come?.length ?? 0), e.id).toBeGreaterThan(0);
      for (const f of e.come ?? []) expect(alimentos.has(f), `${e.id} come ${f}`).toBe(true);
      for (const p of e.caza ?? []) expect(ids.has(p), `${e.id} caza ${p}`).toBe(true);
    }
    // Cada depredador de ápice caza a alguien de allí, y cada presa tiene quien la cace.
    for (const e of ESPECIES_S2.filter((x) => x.nivel === "apice")) expect(e.caza?.some((p) => ids.has(p)), e.id).toBe(true);
    for (const e of ESPECIES_S2.filter((x) => x.nivel === "presa")) expect(ESPECIES_S2.some((x) => x.caza?.includes(e.id)), e.id).toBe(true);
  });

  it("(a) la cadena sigue viva con la regla (3 y 5 por persona): en dos meses de juego ninguna especie falta más de un día seguido y los productores no se agotan", () => {
    for (const k of [3, 5]) {
      const f = new FaunaAbisal(ESFERA, () => [], faunaS2Plan(k), 7);
      const dt = 4;
      const dd = dt / 600;
      const gap = new Map<string, number>();
      const worst = new Map<string, number>();
      let t = 0;
      for (let i = 0; i < 60 * 150; i++) {
        t += dt;
        f.paso(dt, dd, t);
        if (i % 15 !== 0) continue;
        const vivos = new Set(f.nadadores().map((q) => q.especie));
        for (const e of ESPECIES_S2) {
          const g = vivos.has(e.id) ? 0 : (gap.get(e.id) ?? 0) + 15 * dd;
          gap.set(e.id, g);
          worst.set(e.id, Math.max(worst.get(e.id) ?? 0, g));
        }
      }
      for (const [id, g] of worst) expect(g, `k=${k}: ${id}`).toBeLessThanOrEqual(1);
      for (const a of ALIMENTOS_S2) expect(f.kg[a.id], `k=${k}: ${a.id}`).toBeGreaterThan(0);
      expect(f.eventos.some((e) => e.que === "caza"), `k=${k}: cazan`).toBe(true);
    }
  }, 60000);

  it("(b) cumple la regla de animales por persona: K × personas, 70 / 22 / 8 % por nivel trófico, al menos dos de cada especie", () => {
    const people = personasS2();
    expect(ABISALES_POR_PERSONA.value).toBe(5);
    for (const k of [3, 4, 5, 6]) {
      const n = faunaS2Plan(k);
      expect([...n.values()].reduce((a, b) => a + b, 0), `k=${k}`).toBe(k * people);
      for (const [id, c] of n) expect(c, `k=${k}: ${id}`).toBeGreaterThanOrEqual(2);
      const prey = [...n].filter(([id]) => levelOf(id, S2_POPULATION) === "presa").reduce((a, [, c]) => a + c, 0);
      expect(prey / (k * people), `k=${k}: presas`).toBeGreaterThan(0.6);
    }
    // La escena vive el plan: cada especie empieza con lo suyo.
    const f = new FaunaAbisal(ESFERA, () => [], faunaS2Plan());
    const n = faunaS2Plan();
    for (const e of ESPECIES_S2) expect(f.bichos.filter((b) => b.e.id === e.id).length, e.id).toBe(n.get(e.id));
  });

  it("(c) flora y fauna al doble, y ningún animal dibujado pasa de 20 m", () => {
    expect(FUERA_S2.flora).toBe(2);
    expect(FUERA_S2.animales).toBe(2);
    for (const e of ESPECIES_S2) {
      expect(escalaS2(e.id), e.id).toBe(e.largo.value * 2 <= FUERA_S2.animalMaxM ? 2 : FUERA_S2.animalMaxM / e.largo.value);
      expect(largoDibujoS2(e.id), e.id).toBeLessThanOrEqual(FUERA_S2.animalMaxM);
    }
  });

  it("(c) el doble no cambia quién caza a quién: los mismos pares a tamaño real que al doble", () => {
    const tr = Object.fromEntries(ESPECIES_S2.map((e) => [e.id, rasgosS2(e)]));
    const pairs = (k: number) =>
      ESPECIES_S2.flatMap((h) => ESPECIES_S2.map((p) => [h.id, p.id] as const))
        .filter(([h, p]) => canHunt(tr[h]!, predatorPower(tr[h]!, k), p, tr[p]!, k, "agua", h))
        .map(([h, p]) => `${h}>${p}`);
    expect(pairs(FUERA_S2.animales)).toEqual(pairs(1));
    expect(pairs(1).length).toBeGreaterThan(5);
    expect(defense(tr["isopodo-gigante"]!, 2)).toBeGreaterThan(0);
  });
});
