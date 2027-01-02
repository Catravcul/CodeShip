import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { blocked } from "@modules/aerial-sanctuary/domain/walk";
import { academiaWorld, huella, K, ruta, usarMicrocosmos, zonaAt } from "./mundo";
import { ACADEMIA, LICEO as D } from "../data/microcosmos";
import { MOTIONS } from "@modules/sanctuary-one/data/animaciones";
import { procedureReto } from "@modules/sanctuary-one/application/challenges";

const inside = (x: number, z: number) => Math.abs(x) <= D.HALF && Math.abs(z) <= D.HALF;

describe("Aristotle's Lyceum and the Ethics (data/liceo.ts, Berón 2026-11-29)", () => {
  beforeAll(() => usarMicrocosmos(D));
  afterAll(() => usarMicrocosmos(ACADEMIA));

  it("has the Lyceum's parts: the palaestra, the peripatos, the library, the mouseion, the house by the garden, the track, the garden, the grove by the river", () => {
    const ids = new Set([...D.EDIFICIOS.map((e) => e.id), ...D.LUGARES_ABIERTOS.map((l) => l.id)]);
    for (const k of ["palestra", "peripato", "biblioteca", "museo", "casa", "pista", "jardin", "arboleda"]) expect(ids.has(k), k).toBe(true);
  });
  it("every doorway is at least 1,2 m wide; things inside the district and their building", () => {
    for (const m of [...D.EDIFICIOS.flatMap((b) => b.walls), ...D.PERIBOLO_MUROS]) for (const gp of m.gaps ?? []) expect(gp.to - gp.from).toBeGreaterThanOrEqual(1.2 - 1e-9);
    for (const c of [...D.ALTARES, ...D.COSAS_FUERA, ...D.EDIFICIOS.flatMap((b) => b.things)]) expect(inside(c.x, c.z), c.id).toBe(true);
    for (const b of D.EDIFICIOS)
      for (const c of b.things) {
        const f = huella(c);
        expect(f.x0 >= b.x0 && f.x1 <= b.x1 && f.z0 >= b.z0 && f.z1 <= b.z1, c.id).toBe(true);
      }
  });
  it("every way between two places is clear of walls and things", () => {
    const w = academiaWorld(false);
    for (const a of D.LUGARES)
      for (const b of D.LUGARES) {
        if (a === b) continue;
        const pts = ruta(a.id, b.id);
        for (let i = 1; i < pts.length; i++) {
          const [x0, z0] = pts[i - 1]!;
          const [x1, z1] = pts[i]!;
          const n = Math.ceil((Math.hypot(x1 - x0, z1 - z0) * K) / 0.5);
          for (let k = 0; k <= n; k++) {
            const x = (x0 + ((x1 - x0) * k) / n) * K;
            const z = (z0 + ((z1 - z0) * k) / n) * K;
            const y = Math.max(0, ...w.floors.filter((f) => f.y < 3 * K && x > f.x0 - 0.35 && x < f.x1 + 0.35 && z > f.z0 - 0.35 && z < f.z1 + 0.35).map((f) => f.y));
            expect(blocked(w, x, y + 0.01, z, 1.6), `${a.id}→${b.id} at (${(x / K).toFixed(1)}, ${(z / K).toFixed(1)})`).toBe(false);
          }
        }
      }
  }, 60_000);
  it("each place's point is in the room it names, and every day goes to places that exist", () => {
    for (const l of D.LUGARES) if (D.EDIFICIOS.some((e) => [...e.rooms, ...(e.courts ?? [])].some((r) => r.id === l.id))) expect(zonaAt(l.x, l.z), l.id).toBe(l.id);
    const ids = new Set(D.LUGARES.map((l) => l.id));
    for (const [papel, day] of Object.entries(D.JORNADA)) for (const t of day!) expect(ids.has(t.at), `${papel}: ${t.at}`).toBe(true);
    for (const p of D.PERSONAS) expect(D.JORNADA[p.papel], p.id).toBeDefined();
  });
  it("the story is the Ethics with Aristotle: a question before each of his answers, each acted, each from its book", () => {
    const ids = new Set(D.LUGARES.map((l) => l.id));
    for (const s of D.HISTORIA) {
      expect(ids.has(s.at), s.at).toBe(true);
      expect(s.with).toBe("aristoteles");
      const q = D.RETOS[s.reto!]!;
      expect(q.source).toMatch(/Ética a Nicómaco/);
      expect(D.PREGUNTAS![q.id]!.length, q.id).toBe(q.steps.length);
      const a = D.PASOS[q.id]!;
      expect([a.her.length, a.partner.length]).toEqual([q.steps.length, q.steps.length]);
      for (const m of [...a.her, ...a.partner]) expect(Object.keys(MOTIONS), m).toContain(m);
      expect(procedureReto(q).chore.exercises.length).toBeGreaterThanOrEqual(4);
    }
    expect(D.COMPANERO).toBe("aristoteles");
  });
});
