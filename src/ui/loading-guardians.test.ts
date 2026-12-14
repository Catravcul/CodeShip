import { describe, expect, it } from "vitest";
import { LEVELS } from "@modules/levels/data/levels";
import { GUARDIAN_DE, marcoDe, portadaGuardian } from "./loading-guardians";

describe("A7: portadas a pantalla completa con su guardián envolviendo el marco (Berón 2026-12-14)", () => {
  it("cada santuario que se juega y tiene protector lo dibuja alrededor del marco, fuera de él", () => {
    for (const l of LEVELS.filter((q) => q.state === "jugable")) {
      const svg = portadaGuardian(l.id, 390, 844);
      expect(svg).toContain('viewBox="0 0 390 844"');
      expect(svg).not.toContain("NaN");
      if (GUARDIAN_DE[l.id]) expect(svg.length, l.id).toBeGreaterThan(2000);
    }
    expect(GUARDIAN_DE.terrestre).toBe("anaconda");
    expect(GUARDIAN_DE.marino).toBe("kraken");
    expect(GUARDIAN_DE.aereo).toBe("dragon");
  });
  it("el dibujo conserva su tamaño de antes (Berón 2026-12-15) y deja el margen grande para el guardián", () => {
    const f = marcoDe(390, 844);
    expect(f.w).toBe(Math.round(390 * 0.86));
    expect(f.h).toBe(Math.round((f.w * 300) / 360));
    expect(f.y).toBeGreaterThan(844 / 4);
    expect(marcoDe(1400, 900).w).toBe(460);
  });
});
