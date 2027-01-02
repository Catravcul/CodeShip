import { describe, expect, it } from "vitest";
import { PODERES } from "../data/poderes";
import { ELEMENTOS, PUESTOS_FANTASMA, dondeFantasma, enEspina, type PoderGuardian } from "./poder";

/** Berón 2026-12-30: every guardian shows its power, with ghosts of its surroundings, not of animals. */
describe("el poder de los guardianes", () => {
  const recto = [0, 1, 2, 3].map((i) => ({ x: 0, y: 10, z: 50 - i * (100 / 3) }));
  it("cada uno emite energía y lleva de tres a cinco fantasmas del ambiente", () => {
    for (const [id, p] of Object.entries(PODERES) as [string, PoderGuardian][]) {
      expect(p.rayos + p.ondas, id).toBeGreaterThan(0);
      expect(p.fantasmas.length, id).toBeGreaterThanOrEqual(3);
      expect(p.fantasmas.length, id).toBeLessThanOrEqual(PUESTOS_FANTASMA.length);
      for (const f of p.fantasmas) expect(ELEMENTOS, id).toContain(f);
    }
  });
  it("ninguno de los siete poderes se repite entre los guardianes", () => {
    const todos = Object.values(PODERES).map((p) => p.fantasmas.join());
    expect(new Set(todos).size).toBe(todos.length);
  });
  it("la línea del cuerpo pasa por la cabeza y por la cola", () => {
    expect(enEspina(recto, 0)).toEqual(recto[0]);
    expect(enEspina(recto, 1).z).toBeCloseTo(-50);
    expect(enEspina(recto, 0.5).z).toBeCloseTo(0);
  });
  it("los fantasmas dejan libre la cabeza, van derechos y no se pisan", () => {
    for (let t = 0; t < 60; t += 7) {
      const en = PUESTOS_FANTASMA.map((p, i) => dondeFantasma(p, i, t, recto, 100));
      en.forEach((a, i) => {
        // (its middle, half its size over its foot)
        const c = { x: a.x, y: a.y + a.talla / 2, z: a.z };
        expect(Math.hypot(c.x, c.y - 10, c.z - 50) - a.talla / 2).toBeGreaterThan(18);
        for (const b of en.slice(i + 1)) expect(Math.hypot(c.x - b.x, c.y - b.y - b.talla / 2, c.z - b.z)).toBeGreaterThan(0.4 * (a.talla + b.talla));
      });
    }
  });
});
