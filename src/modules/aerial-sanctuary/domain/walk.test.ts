import { describe, expect, it } from "vitest";
import { dropTo, easeStep, placeAt, step, STEP_RISE_MS, waterAt, type Body, type WalkWorld } from "./walk";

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

describe("la tarima de 0,18 m (E18) se sube andando, sin teletransporte", () => {
  const a: Body = { x: 0, y: 14, z: 0, motion: "gravedad", area: "" };
  it("su altura sigue al suelo a STEP_RISE_MS, arriba y abajo, hasta llegar", () => {
    const b = easeStep(a, { ...a, x: 0.1, y: 14.18 }, 1 / 15);
    expect(b.y).toBeCloseTo(14 + STEP_RISE_MS / 15, 6);
    expect(b.x).toBe(0.1);
    let c = b;
    for (let i = 0; i < 5; i++) c = easeStep(c, { ...c, y: 14.18 }, 1 / 15);
    expect(c.y).toBeCloseTo(14.18, 6);
    expect(easeStep(c, { ...c, y: 14 }, 1 / 15).y).toBeCloseTo(14.18 - STEP_RISE_MS / 15, 6);
  });
  it("nadando, o un salto mayor que un escalón, no se suaviza", () => {
    expect(easeStep(a, { ...a, y: 14.18, motion: "agua" }, 1 / 15).y).toBe(14.18);
    expect(easeStep(a, { ...a, y: 20 }, 1 / 15).y).toBe(20);
  });
});

/**
 * A round water (the sphere's lake, D36: data/montana.ts lakeWaters): a box whose water is only inside its ball, so
 * swimming she never leaves the sphere, down to its bottom or out to its wall.
 */
describe("el agua de una bola: la mitad de abajo de la esfera (D36)", () => {
  const R = 100;
  const w: WalkWorld = { floors: [{ id: "borde", x0: -10, x1: 10, z0: -102, z1: -98.5, y: 0.25, area: "borde" }], solids: [], waters: [{ id: "lago", x0: -R, x1: R, z0: -R, z1: R, yBottom: -R, yTop: 0, area: "lago", ball: { x: 0, y: 0, z: 0, r: R - 0.5 } }] };
  it("hay agua dentro de la bola y no en las esquinas de su caja", () => {
    expect(waterAt(w, 0, -50, 0)?.id).toBe("lago");
    expect(waterAt(w, 80, -80, 0)).toBeUndefined();
    expect(waterAt(w, 95, -1, 95)).toBeUndefined();
    expect(placeAt(w, 95, -1, 95)).toBeUndefined();
  });
  it("del borde cae al agua, y nadando hacia fuera o hacia abajo se queda dentro de la bola", () => {
    const fell = dropTo(w, 0, 0.25, -98.9);
    expect(fell?.motion).toBe("agua");
    let b: Body = { x: 0, y: -40, z: 0, motion: "agua", area: "lago" };
    for (let i = 0; i < 400; i++) b = step(w, b, { dx: 0.7, dy: -0.7, dz: 0 });
    expect(Math.hypot(b.x, b.y, b.z)).toBeLessThanOrEqual(R - 0.5 + 1e-6);
    expect(b.motion).toBe("agua");
  });
});
