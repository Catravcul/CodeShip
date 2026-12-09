import { describe, expect, it } from "vitest";
import { step, type Body, type WalkWorld } from "./walk";

/**
 * A water in layers, each narrower than the one over it (the rhombus' lake, D17: data/montana.ts lakeWaters): swimming
 * down she goes from one layer into the one under it, and where the one under it ends she stays in the one she is in.
 */
describe("nadar entre capas de agua apiladas", () => {
  const w: WalkWorld = {
    floors: [],
    solids: [],
    waters: [
      { id: "arriba", x0: -50, x1: 50, z0: -50, z1: 50, yBottom: -20, yTop: 0, area: "lago" },
      { id: "abajo", x0: -30, x1: 30, z0: -30, z1: 30, yBottom: -40, yTop: -20, area: "lago" },
    ],
  };
  const down = (b0: Body, n: number) => {
    let b = b0;
    for (let i = 0; i < n; i++) b = step(w, b, { dx: 0, dy: -0.5, dz: 0 });
    return b;
  };
  it("baja de la capa de arriba a la de abajo sin quedarse en su límite", () => {
    const b = down({ x: 0, y: -10, z: 0, motion: "agua", area: "lago" }, 50);
    expect(b.y).toBeLessThan(-30);
    expect(b.motion).toBe("agua");
  });
  it("fuera de la capa de abajo, el fondo de la de arriba la para (un escalón de la cara)", () => {
    const b = down({ x: 40, y: -10, z: 0, motion: "agua", area: "lago" }, 40);
    expect(b.y).toBeCloseTo(-20, 6);
  });
  it("y sube de nuevo hasta la superficie", () => {
    let b: Body = { x: 0, y: -35, z: 0, motion: "agua", area: "lago" };
    for (let i = 0; i < 80; i++) b = step(w, b, { dx: 0, dy: 0.5, dz: 0 });
    expect(b.y).toBeCloseTo(-1.45, 6);
  });
});
