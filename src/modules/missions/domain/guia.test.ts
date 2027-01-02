import { describe, expect, it } from "vitest";
import { distanceText, guideArrow, planBox, stepStates } from "./guia";

describe("mission guide", () => {
  it("the arrow points up (−90° for «➤») when the target is straight ahead of the camera", () => {
    // Camera yaw 0 looks along −z: a target at −z is ahead.
    expect(guideArrow({ x: 0, z: 0 }, { x: 0, z: -10 }, 0).deg).toBeCloseTo(-90);
  });
  it("points right (0°) for a target on the camera's right and down (90°) behind", () => {
    expect(guideArrow({ x: 0, z: 0 }, { x: 10, z: 0 }, 0).deg).toBeCloseTo(0);
    expect(Math.abs(guideArrow({ x: 0, z: 0 }, { x: 0, z: 10 }, 0).deg)).toBeCloseTo(90);
  });
  it("turns with the camera: looking at the target puts it ahead again", () => {
    // Yaw π/2 looks along −x.
    expect(guideArrow({ x: 0, z: 0 }, { x: -10, z: 0 }, Math.PI / 2).deg).toBeCloseTo(-90);
  });
  it("says the distance in real metres (world units over the scale) and in km past 1 000 m", () => {
    expect(guideArrow({ x: 0, z: 0 }, { x: 30, z: 40 }, 0, 2).metres).toBe(25);
    expect(distanceText(25)).toBe("25 m");
    expect(distanceText(1250)).toBe("1,3 km");
  });
  it("steps before the current are done, the current is now, the rest next", () => {
    expect(stepStates(4, 2)).toEqual(["done", "done", "now", "next"]);
    expect(stepStates(3, 0, new Set([2]))).toEqual(["now", "next", "done"]);
  });
  it("the plan's frame holds every rectangle with a margin", () => {
    const b = planBox([{ x0: 0, x1: 100, z0: 0, z1: 50 }, { x0: -20, x1: 10, z0: 40, z1: 80 }], 0.1);
    expect(b.x).toBeCloseTo(-32);
    expect(b.z).toBeCloseTo(-12);
    expect(b.w).toBeCloseTo(144);
    expect(b.h).toBeCloseTo(104);
  });
});
