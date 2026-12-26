import { describe, expect, it } from "vitest";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { radioTope } from "@modules/protecciones/domain/limite-escalonado";
import { dondeGuardianPolo, formaGuardianPolo, RONDA_POLO } from "./guardian";

describe("el Wendigo héroe en el polo (Berón 2026-12-17 21:03)", () => {
  it("anda su ronda corta dentro de lo que ella pisa, cerca de donde llega, y da la vuelta", () => {
    for (let t = 0; t < 400; t += 7) {
      const d = dondeGuardianPolo(t);
      expect(Math.hypot(d.x - LIMITE_POLO.centro.x, d.z - LIMITE_POLO.centro.z)).toBeLessThan(radioTope(LIMITE_POLO));
      expect(Math.hypot(d.x + 170, d.z - 210)).toBeLessThan(60);
    }
    const a = dondeGuardianPolo(0);
    const b = dondeGuardianPolo(1);
    expect(Math.sign(b.z - a.z)).toBe(1);
  });

  it("en paz anda en su forma humana y solo se libera para volar (Berón 2026-12-26)", () => {
    expect(formaGuardianPolo(0)).toBe("humana");
    expect(formaGuardianPolo(0.01)).toBe("liberada");
    expect(formaGuardianPolo(1)).toBe("liberada");
  });
});
