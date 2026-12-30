import { describe, expect, it } from "vitest";
import { SIGNO_PX, aparta } from "./signos-mapa";

describe("las señales de los grupos en el mapa redondo", () => {
  it("las que se pisan se separan, también tres en el mismo punto; las demás no se mueven", () => {
    const qs = [{ x: 50, z: 50 }, { x: 50, z: 50 }, { x: 50, z: 50 }, { x: 120, z: 80 }];
    aparta(qs, SIGNO_PX);
    for (const [i, a] of qs.entries()) for (const b of qs.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(SIGNO_PX - 0.5);
    expect(qs[3]).toEqual({ x: 120, z: 80 });
    for (const q of qs.slice(0, 3)) expect(Math.hypot(q.x - 50, q.z - 50)).toBeLessThan(SIGNO_PX * 1.5);
  });
});
