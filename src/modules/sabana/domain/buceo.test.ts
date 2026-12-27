import { describe, expect, it } from "vitest";
import { BUCEO_MS, FLOTA_M, bucear } from "./buceo";

const agua = { fondo: -47, agua: 0 };
describe("bucear", () => {
  it("baja y se queda a su profundidad", () => {
    const b = bucear({ ...agua, y: -FLOTA_M }, -BUCEO_MS / 10);
    expect(b.bucea).toBe(true);
    expect(b.y).toBeCloseTo(-FLOTA_M - 0.4, 6);
    expect(bucear({ ...agua, y: -20 }, 0)).toEqual({ y: -20, bucea: true });
  });
  it("no atraviesa el fondo ni lo que tiene encima", () => {
    expect(bucear({ ...agua, y: -46.9 }, -3).y).toBeGreaterThan(-47);
    expect(bucear({ ...agua, y: -20, techo: -17 }, 5).y).toBeLessThan(-18.5);
  });
  it("arriba vuelve a nadar en la superficie", () => {
    expect(bucear({ ...agua, y: -2 }, 3)).toEqual({ y: -FLOTA_M, bucea: false });
  });
});
