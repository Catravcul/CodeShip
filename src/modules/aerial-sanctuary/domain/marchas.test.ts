import { describe, expect, it } from "vitest";
import { MARCHAS_N, Marchas } from "./gears";

describe("T70: las marchas sin «Acelerar» (Berón 2026-12-11)", () => {
  it("la primera marcha es su paso; luego correr (o el crol) × x1, x3, x6, x9", () => {
    const m = new Marchas();
    expect(m.etiqueta("suelo")).toBe("andar");
    expect(m.corre("suelo")).toBe(false);
    expect(m.shift("suelo", -1)).toBe(false);
    m.shift("suelo", 1);
    expect([m.etiqueta("suelo"), m.corre("suelo"), m.gear("suelo")]).toEqual(["correr", true, 1]);
    for (let i = 0; i < 9; i++) m.shift("suelo", 1);
    expect([m.etiqueta("suelo"), m.gear("suelo"), m.i.suelo]).toEqual(["x9", 9, MARCHAS_N - 1]);
    expect(m.etiqueta("agua")).toBe("nadar");
    m.shift("agua", 1);
    expect(m.etiqueta("agua")).toBe("crol");
    expect(m.corre("aire")).toBe(false);
  });
});
