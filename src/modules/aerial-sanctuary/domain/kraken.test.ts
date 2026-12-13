import { describe, expect, it } from "vitest";
import { KRAKEN_REAL, enRonda, escalaKraken, tramoKraken } from "./kraken";

describe("D130 (T101): el protector del 2, el kraken, con el cuerpo del calamar colosal", () => {
  it("su cuerpo real: manto de 2,5 m, ojos de 27 cm, 495 kg, ganchos en brazos y tentáculos", () => {
    expect(KRAKEN_REAL.manto).toBe(2.5);
    expect(KRAKEN_REAL.ojo).toBeGreaterThanOrEqual(0.27);
    expect(KRAKEN_REAL.masa).toBe(495);
    expect(KRAKEN_REAL.ganchos).toMatch(/ganchos/);
    expect(KRAKEN_REAL.source).toMatch(/Colossal_squid/);
  });
  it("su escala, la de la cuna (como la anaconda con el globo): su corona de brazos, tan ancha como la sombra", () => {
    expect(escalaKraken(90) * 2).toBeCloseTo(180, 9);
  });
  it("guarda la cuna mientras hay un cangrejo dentro; si no, ronda de día y acecha de noche", () => {
    expect(tramoKraken(3, true).que).toBe("guarda");
    expect(tramoKraken(12, false).que).toBe("ronda");
    expect(tramoKraken(23, false).que).toBe("acecha");
    expect(tramoKraken(2, false).que).toBe("acecha");
  });
  it("en su anillo va siempre a la misma distancia del centro, de frente por la tangente", () => {
    const R = { c: { x: 10, y: -5, z: 3 }, r: 200 };
    for (const t of [0, 7, 33]) {
      const a = enRonda(R, t);
      const b = enRonda(R, t + 0.01);
      expect(Math.hypot(a.x - R.c.x, a.z - R.c.z)).toBeCloseTo(200, 6);
      const yaw = Math.atan2(b.x - a.x, b.z - a.z);
      expect(Math.abs(Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)))).toBeLessThan(1e-3);
    }
  });
});
