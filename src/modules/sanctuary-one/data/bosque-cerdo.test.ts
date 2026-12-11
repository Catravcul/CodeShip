import { describe, expect, it } from "vitest";
import { ARBOLEDA, CORRAL, DORMIDERO, GALLINA_M, GALLINAS } from "./bosque-cerdo";
import { onLand, TOWERS } from "./site";

describe("las gallinas de la isla de tierra (T63; D93: sin robledal ni nido)", () => {
  it("escarban en la tundra y duermen juntas en tierra, junto a los abedules, lejos de los troncos", () => {
    expect(GALLINAS).toBeGreaterThanOrEqual(4);
    for (let a = 0; a < 6.3; a += 0.5) expect(onLand(CORRAL.x + Math.cos(a) * (CORRAL.r + 12), CORRAL.z + Math.sin(a) * (CORRAL.r + 12)), `${a}`).toBe(true);
    for (let a = 0; a < 6.3; a += 0.5) expect(onLand(DORMIDERO.x + Math.cos(a) * GALLINA_M, DORMIDERO.z + Math.sin(a) * GALLINA_M), `dormidero ${a}`).toBe(true);
    expect(Math.hypot(DORMIDERO.x - ARBOLEDA.x, DORMIDERO.z - ARBOLEDA.z)).toBeGreaterThan(ARBOLEDA.r);
    for (const t of TOWERS) expect(Math.hypot(CORRAL.x - t.x, CORRAL.z - t.z), t.id).toBeGreaterThan(CORRAL.r + 40);
  });
});
