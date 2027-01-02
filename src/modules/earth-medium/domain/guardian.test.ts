import { describe, expect, it } from "vitest";
import { FIN_NIEBLA, TIRANO, VUELTA_TIRANO_S, cabezaTirano, cuerpoTirano, tiranoEn } from "./guardian";

describe("la ronda del tiranosaurio colosal", () => {
  it("nunca entra: su cuerpo entero queda más allá de la niebla en toda la vuelta", () => {
    for (let t = 0; t < VUELTA_TIRANO_S; t += VUELTA_TIRANO_S / 200) for (const b of cuerpoTirano(t)) expect(Math.hypot(b.x, b.z) - b.r).toBeGreaterThan(FIN_NIEBLA + 500);
  });
  it("anda hacia donde mira, y la cabeza va delante", () => {
    for (const t of [0, 100, 333]) {
      const [a, b, c] = [tiranoEn(t), tiranoEn(t + 1), cabezaTirano(t)];
      const v = { x: b.x - a.x, z: b.z - a.z };
      const d = Math.hypot(v.x, v.z);
      expect(d).toBeCloseTo(TIRANO.zancadaM / TIRANO.pasoS, 1);
      expect((v.x * Math.sin(a.yaw) + v.z * Math.cos(a.yaw)) / d).toBeGreaterThan(0.999);
      expect((c.x - a.x) * v.x + (c.z - a.z) * v.z).toBeGreaterThan(0);
    }
  });
  it("cambia de pie a cada medio paso", () => {
    expect(tiranoEn(0).pie).toBeCloseTo(0);
    expect(tiranoEn(TIRANO.pasoS / 2).pie).toBeCloseTo(1);
    expect(tiranoEn(TIRANO.pasoS).pie).toBeCloseTo(0);
  });
});
