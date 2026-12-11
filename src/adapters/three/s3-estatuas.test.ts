import { describe, expect, it } from "vitest";
import { CUERPOS } from "@modules/aerial-sanctuary/data/centro-galactico";
import { estatuasDe } from "./s3-estatuas";

describe("las estatuas de las esferas (T50, D48)", () => {
  it("cada esfera, una geometría con color, todas dentro de su vidrio; todas juntas, baratas", () => {
    let tris = 0;
    for (const c of CUERPOS) {
      const g = estatuasDe(c.id, c.radio);
      const p = g.getAttribute("position");
      expect(g.getAttribute("color").count, c.id).toBe(p.count);
      let far = 0;
      for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)));
      expect(far, c.id).toBeLessThan(c.radio);
      tris += p.count / 3;
    }
    expect(tris).toBeLessThan(80_000);
  });
});
