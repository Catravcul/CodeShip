import { describe, expect, it } from "vitest";
import { hacer, iniciada, lineaIniciacion, pasoActual, pasosAbiertos } from "./iniciacion";

const P = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("la iniciación de Doménica (Berón 2026-11-29)", () => {
  it("va paso a paso, en orden", () => {
    let h: ReadonlySet<string> = new Set();
    expect(pasoActual(P, h)?.id).toBe("a");
    expect(hacer(P, h, "b")).toBe(h);
    h = hacer(P, h, "a");
    expect(pasoActual(P, h)?.id).toBe("b");
    expect(lineaIniciacion(P, h)).toBe("Iniciación 2 de 3");
  });
  it("al acabar, está iniciada", () => {
    const h = ["a", "b", "c"].reduce<ReadonlySet<string>>((s, id) => hacer(P, s, id), new Set());
    expect(iniciada(P, h)).toBe(true);
    expect(lineaIniciacion(P, h)).toBe("Iniciada");
  });
  it("con misiones libres (Berón 2026-12-17) se hace cualquier paso, en cualquier orden", () => {
    let h: ReadonlySet<string> = new Set();
    expect(pasosAbiertos(P, h).map((p) => p.id)).toEqual(["a"]);
    expect(pasosAbiertos(P, h, true).map((p) => p.id)).toEqual(["a", "b", "c"]);
    h = hacer(P, h, "c", true);
    expect(h.has("c")).toBe(true);
    expect(hacer(P, h, "c", true)).toBe(h);
    expect(hacer(P, h, "z", true)).toBe(h);
    h = hacer(P, hacer(P, h, "b", true), "a", true);
    expect(iniciada(P, h)).toBe(true);
  });
});
