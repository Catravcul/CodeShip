import { describe, expect, it } from "vitest";
import { GEARS, gearShift, runGearMs, runWord } from "./gears";

describe("marchas compartidas (vuelo y carrera, Berón 2026-11-28)", () => {
  it("son x1, x3, x6 y x9", () => expect(GEARS).toEqual([1, 3, 6, 9]));
  it("suben y bajan una a una, sin dar la vuelta", () => {
    expect(gearShift(1, -1)).toBe(1);
    expect(gearShift(1, 1)).toBe(3);
    expect(gearShift(6, 1)).toBe(9);
    expect(gearShift(9, 1)).toBe(9);
    expect(gearShift(9, -1)).toBe(6);
  });
  it("corriendo, cada marcha multiplica el esprint (x1 = el esprint real de 6,5 m/s)", () => {
    expect(runGearMs(6.5, 1)).toBe(6.5);
    expect(runGearMs(6.5, 9)).toBeCloseTo(58.5);
  });
});

describe("el botón de correr según el medio (Berón 2026-12-07)", () => {
  it("andando dice «Correr»; nadando y volando, «Acelerar»", () => {
    expect(runWord("suelo")).toBe("Correr");
    expect(runWord("agua")).toBe("Acelerar");
    expect(runWord("aire")).toBe("Acelerar");
  });
});
