import { describe, expect, it } from "vitest";
import { CAVERNA } from "../data/oasis";
import { RONDA_DRAGON_OASIS as R, TALLA_DRAGON_OASIS as T } from "../data/dragon";
import { cuerpoDragonOasis, despierto, enSuCamino, faseDragon } from "./dragon";

const VUELTA = R.rondaS + R.descansoS;

describe("el dragón del oasis", () => {
  it("avanza a su paso, sin saltos, también al dormirse y al despertar", () => {
    let antes = enSuCamino(0, 0).en;
    for (let t = 0.5; t < 2 * VUELTA; t += 0.5) {
      const q = enSuCamino(t, 0).en;
      const v = Math.hypot(q.x - antes.x, q.y - antes.y, q.z - antes.z) / 0.5;
      expect(v, `${t} s`).toBeLessThan(R.velocidadMs * 1.35);
      expect(v, `${t} s`).toBeGreaterThan(R.velocidadDescansoMs * 0.7);
      antes = q;
    }
  });
  it("hace su ronda y luego duerme a la deriva", () => {
    expect([faseDragon(10), faseDragon(R.rondaS + 60), faseDragon(VUELTA + 1)]).toEqual(["ronda", "descanso", "ronda"]);
    expect(despierto(R.rondaS + R.descansoS / 2)).toBe(0);
    expect(despierto(VUELTA - 0.001)).toBeCloseTo(1, 2);
  });
  it("su cuerpo lo cubre de la cabeza a la cola y cabe en la caverna", () => {
    const B = cuerpoDragonOasis(33);
    const [a, z] = [B[0]!, B[B.length - 1]!];
    expect(Math.hypot(a.x - z.x, a.y - z.y, a.z - z.z)).toBeGreaterThan(T.largo * 0.75);
    for (const b of B) expect(Math.hypot(b.x, b.z) + b.r).toBeLessThan(CAVERNA.radio * 0.6);
  });
});
