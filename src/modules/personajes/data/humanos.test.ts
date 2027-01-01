import { describe, expect, it } from "vitest";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import { HUMANOS, HUMANOS_EN } from "./humanos";

describe("todos los humanos en todo santuario (reglas.md §6.6, Berón 2027-01-01)", () => {
  it("cada escenario, también uno nuevo, dice dónde están, su adaptación o lo que falta", () => {
    expect(Object.keys(HUMANOS_EN).sort()).toEqual(ESCENARIOS.map((e) => e.id).sort());
    expect(new Set(HUMANOS).size).toBe(HUMANOS.length);
  });
  it("lo que falta no crece", () => {
    expect(Object.entries(HUMANOS_EN).filter(([, e]) => "falta" in e).map(([id]) => id)).toEqual(["nubes"]);
  });
});
