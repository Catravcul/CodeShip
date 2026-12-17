import { describe, expect, it } from "vitest";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { radioTope } from "@modules/protecciones/domain/limite-escalonado";
import { dondeGuardianPolo, RONDA_POLO } from "./guardian";

describe("el guardián en el polo", () => {
  it("anda su ronda fuera de la ventisca (nunca dentro de lo que ella pisa) y da la vuelta entera", () => {
    for (let t = 0; t < 400; t += 7) {
      const d = dondeGuardianPolo(t);
      expect(Math.hypot(d.x - LIMITE_POLO.centro.x, d.z - LIMITE_POLO.centro.z)).toBeGreaterThan(radioTope(LIMITE_POLO) + 300);
    }
    const a = dondeGuardianPolo(0);
    const b = dondeGuardianPolo(10);
    // Anticlockwise, facing where it goes.
    expect(Math.sign(b.z - a.z)).toBe(1);
    expect(RONDA_POLO.r).toBeGreaterThan(1000);
  });
});
