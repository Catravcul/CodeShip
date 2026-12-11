import { describe, expect, it } from "vitest";
import { CUERPOS } from "@modules/aerial-sanctuary/data/centro-galactico";
import { estatuasDelMural } from "./s3-estatuas";

describe("D77 (T68): las estatuas de cada mural, una geometría por esfera, dentro de su burbuja", () => {
  it("cada esfera: sus estatuas y terrazas caben en su burbuja (las de junto al borde, algo menores)", () => {
    for (const c of CUERPOS) {
      const sol = c.id === "sol";
      const g = estatuasDelMural(c.id, c.mural.r, c.mural.z, c.radio, sol);
      const p = g.getAttribute("position");
      expect(p.count, c.id).toBeGreaterThan(1000);
      let far = 0;
      for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)));
      expect(far, c.id).toBeLessThan(c.radio + 0.5);
    }
  });
});
