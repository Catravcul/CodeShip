import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { blocked } from "@modules/aerial-sanctuary/domain/walk";
import { academiaWorld, huella, K, ruta, usarMicrocosmos, zonaAt } from "./mundo";
import { ACADEMIA, REPUBLICA as D } from "../data/microcosmos";
import { MOTIONS } from "@modules/sanctuary-one/data/animaciones";
import { procedureReto } from "@modules/sanctuary-one/application/challenges";

const inside = (x: number, z: number) => Math.abs(x) <= D.HALF && Math.abs(z) <= D.HALF;

describe("the Republic, Plato's city (data/republica.ts, Berón 2026-11-29)", () => {
  beforeAll(() => usarMicrocosmos(D));
  afterAll(() => usarMicrocosmos(ACADEMIA));

  it("has the parts of the Republic, each a place: the guardians' camp, the gymnasium, music, the rulers, the common nursery, the cave, the market, the temple, the workshops, the herds", () => {
    const ids = new Set([...D.EDIFICIOS.map((e) => e.id), ...D.LUGARES_ABIERTOS.map((l) => l.id)]);
    for (const k of ["cuartel", "gimnasio", "musica", "consejo", "crianza", "cueva", "stoa", "templo", "talleres", "agora", "redil", "campos"]) expect(ids.has(k), k).toBe(true);
  });
  it("every doorway is at least 1,2 m wide and everything is inside the district", () => {
    for (const m of [...D.EDIFICIOS.flatMap((b) => b.walls), ...D.PERIBOLO_MUROS]) for (const gp of m.gaps ?? []) expect(gp.to - gp.from).toBeGreaterThanOrEqual(1.2 - 1e-9);
    for (const c of [...D.ALTARES, ...D.COSAS_FUERA, ...D.EDIFICIOS.flatMap((b) => b.things)]) expect(inside(c.x, c.z), c.id).toBe(true);
    for (const l of D.LUGARES) expect(inside(l.x, l.z), l.id).toBe(true);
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
  it("each place's point is in the room it names", () => {
    for (const l of D.LUGARES) if (D.EDIFICIOS.some((e) => [...e.rooms, ...(e.courts ?? [])].some((r) => r.id === l.id))) expect(zonaAt(l.x, l.z), l.id).toBe(l.id);
  });
  it("the people have work, leisure and a life: every role's day goes to places that exist, with work and rest in it", () => {
    const ids = new Set(D.LUGARES.map((l) => l.id));
    for (const [papel, day] of Object.entries(D.JORNADA)) for (const t of day!) expect(ids.has(t.at), `${papel}: ${t.at}`).toBe(true);
    for (const f of D.FAMILIAS) expect(D.JORNADA[f.adulto ?? "joven"], f.family).toBeDefined();
    for (const p of D.PERSONAS) expect(D.JORNADA[p.papel], p.id).toBeDefined();
    expect(D.FAMILIAS.length).toBeGreaterThanOrEqual(15);
    const kinds = new Set(D.EDIFICIOS.flatMap((b) => b.things.map((t) => t.kind)));
    for (const k of ["pozo", "hogar", "anforas", "cama", "pila"]) expect(kinds.has(k), k).toBe(true);
  });
  it("the story: Plato with her at each step; each step's question before each of his answers, each answer acted", () => {
    const ids = new Set(D.LUGARES.map((l) => l.id));
    for (const s of D.HISTORIA) {
      expect(ids.has(s.at), s.at).toBe(true);
      expect(s.with).toBe("platon");
      const q = D.RETOS[s.reto!]!;
      expect(q.source).toMatch(/República/);
      expect(D.PREGUNTAS![q.id]!.length, q.id).toBe(q.steps.length);
      const a = D.PASOS[q.id]!;
      expect(a.her.length).toBe(q.steps.length);
      expect(a.partner.length).toBe(q.steps.length);
      for (const m of [...a.her, ...a.partner]) expect(Object.keys(MOTIONS), m).toContain(m);
      expect(procedureReto(q).chore.exercises.length).toBeGreaterThanOrEqual(4);
    }
    expect(D.COMPANERO).toBe("platon");
  });
  it("the Academy's story is Plato's life, with him, and ends at the door to the Republic", () => {
    for (const s of ACADEMIA.HISTORIA) expect(s.with).toBe("platon");
    for (const s of ACADEMIA.HISTORIA) if (s.reto) expect(ACADEMIA.PREGUNTAS![s.reto]!.length, s.reto).toBe(ACADEMIA.RETOS[s.reto]!.steps.length);
    expect(ACADEMIA.SIGUIENTE?.id).toBe(D.id);
  });
});
