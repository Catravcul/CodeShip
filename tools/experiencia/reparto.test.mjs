import { describe, expect, it } from "vitest";
import { repartir } from "./reparto.mjs";
import { JOURNEYS } from "./presupuestos.mjs";

const js = (...ids) => ids.map((id) => ({ id }));

describe("repartir (los recorridos entre los trozos del CI)", () => {
  it("pone cada recorrido en un solo trozo", () => {
    const shards = repartir(JOURNEYS, 6, {});
    expect(shards.flat().sort()).toEqual(JOURNEYS.map((j) => j.id).sort());
  });
  it("el más largo va solo y los cortos se juntan", () => {
    expect(repartir(js("A", "B", "C", "D"), 2, { A: 100, B: 30, C: 30, D: 30 })).toEqual([["A"], ["B", "C", "D"]]);
  });
  it("un recorrido sin dato cuenta la mediana", () => {
    const [a, b] = repartir(js("A", "B", "C", "N"), 2, { A: 10, B: 50, C: 40 });
    expect(a).toEqual(["B", "A"]);
    expect(b).toEqual(["C", "N"]);
  });
  it("ningún trozo vacío mientras haya recorridos de sobra (uno vacío los jugaría todos)", () => {
    for (const shard of repartir(js("A", "B", "C"), 3, { A: 1000 })) expect(shard.length).toBe(1);
  });
});
