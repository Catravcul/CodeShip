import { describe, expect, it } from "vitest";
import { TURISTAS_VISTOS, fila, paseo } from "./turistas-guerra";

const C = { x: 100, z: -40 };
describe("los turistas que se ven en una guerra (Berón 2027-01-02)", () => {
  it("los que esperan el bus: en fila ante la Terminal, del lado de la avenida, sin pisarse", () => {
    const e = { x: 120, z: -40 };
    const f = fila(e, C, 8, 16);
    expect(f).toHaveLength(TURISTAS_VISTOS.fila);
    for (const q of f) {
      expect(q.x).toBeGreaterThan(e.x + 5);
      expect(Math.hypot(q.x - e.x, q.z - e.z)).toBeGreaterThan(8);
      expect(Math.sin(q.yaw) * (q.x - e.x) + Math.cos(q.yaw) * (q.z - e.z)).toBeGreaterThan(5);
    }
    f.slice(1).forEach((q, i) => expect(Math.hypot(q.x - f[i]!.x, q.z - f[i]!.z)).toBeGreaterThan(2.5));
    expect(fila({ x: 170, z: -40 }, C, 8, 1)[0]!.x).toBeLessThan(162);
  });
  it("los que visitan un edificio pasean delante, sin saltos ni entrar en él, mirando a donde andan", () => {
    const e = { id: 7, x: 160, z: -40 };
    for (let t = 0; t < 40; t += 0.1) {
      const [a, b] = [paseo(e, C, 10, 9, t), paseo(e, C, 10, 9, t + 0.1)];
      expect(a).toHaveLength(TURISTAS_VISTOS.visita);
      a.forEach((p, i) => {
        const [dx, dz] = [b[i]!.x - p.x, b[i]!.z - p.z];
        expect(Math.hypot(dx, dz)).toBeLessThan(0.45);
        expect(Math.hypot(p.x - e.x, p.z - e.z)).toBeGreaterThan(11);
        if (p.anda && b[i]!.anda) expect(Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz).toBeGreaterThan(0.25);
        else if (!p.anda) expect(Math.sin(p.yaw) * (e.x - p.x) + Math.cos(p.yaw) * (e.z - p.z)).toBeGreaterThan(8);
      });
    }
  });
});
