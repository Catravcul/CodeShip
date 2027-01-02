import { describe, expect, it } from "vitest";
import { FaunaHadal } from "./fauna-hadal";
import { apoyoDe } from "./fondo-rico";
import { ALIMENTOS_HADAL, ESPECIES_HADAL, FOSA, TALLA_VISIBLE_HADAL, escalaHadal, faunaHadalPlan, largoDibujoHadal } from "../data/fondo-hadal";

describe("D123 (T96): la fauna hadal de la fosa de las Sandwich del Sur, viva con el Ecosystem compartido (reglas.md §6)", () => {
  it("§6.1 su cadena: la nieve y la carroña de arriba → holoturias y anfípodos → el anfípodo gigante → el pez caracol; cada cazador caza a alguien de aquí y cada presa tiene quien la cace", () => {
    const ids = new Set(ESPECIES_HADAL.map((e) => e.id));
    const alimentos = new Set(ALIMENTOS_HADAL.map((a) => a.id));
    for (const nivel of ["presa", "meso", "apice"] as const) expect(ESPECIES_HADAL.some((e) => e.nivel === nivel), nivel).toBe(true);
    for (const e of ESPECIES_HADAL) {
      for (const c of e.caza ?? []) expect(ids.has(c), `${e.id} caza ${c}`).toBe(true);
      for (const c of e.come ?? []) expect(alimentos.has(c), `${e.id} come ${c}`).toBe(true);
      expect((e.caza?.length ?? 0) + (e.come?.length ?? 0), e.id).toBeGreaterThan(0);
      if (e.nivel !== "apice") expect(ESPECIES_HADAL.some((o) => o.caza?.includes(e.id)), `${e.id} sin cazador`).toBe(true);
      expect(e.largo.source.length, e.id).toBeGreaterThan(20);
    }
  });

  it("§6.2 por persona: los 12 residentes × 5 × 3 del fondo cuidado (K10) = 180, dos de cada una al menos; §6.3 al doble de su tamaño real", () => {
    const plan = faunaHadalPlan();
    expect([...plan.values()].reduce((a, b) => a + b, 0)).toBe(180);
    for (const e of ESPECIES_HADAL) expect(plan.get(e.id)!, e.id).toBeGreaterThanOrEqual(2);
    for (const e of ESPECIES_HADAL) {
      // O5: su doble más la talla visible (licencia: nunca menos de 0,8 m), así que siempre más del doble.
      expect(escalaHadal(e.id)).toBeGreaterThanOrEqual(2);
      expect(largoDibujoHadal(e.id)).toBeCloseTo(e.largo.value * 2 + TALLA_VISIBLE_HADAL.value, 9);
    }
  });

  it("viven: en 3 días de juego el pez caracol caza anfípodos, todos comen, y nadie sale de la cuenca ni se mete en el sedimento", () => {
    const f = new FaunaHadal(faunaHadalPlan(), 3);
    const dt = 0.25;
    const ddPorS = 3 / 2400;
    for (let i = 0; i < 2400 / dt; i++) f.paso(dt, ddPorS * dt, i * dt);
    const cazas = f.eventos.filter((e) => e.que === "caza");
    expect(cazas.some((e) => e.cazador === "pez-caracol-hadal")).toBe(true);
    for (const n of f.nadadores()) {
      expect(Math.abs(n.x), n.id).toBeLessThanOrEqual(FOSA.fondoHalfX + 1e-6);
      expect(Math.abs(n.z), n.id).toBeLessThanOrEqual(FOSA.fondoHalfZ + 1e-6);
      // `y` is over the ground: the body's lowest point never under it (Berón 2026-12-16; its own test: fondo-rico.test.ts).
      expect(n.y + apoyoDe(n.especie).pie * largoDibujoHadal(n.especie) * n.talla, n.id).toBeGreaterThanOrEqual(-1e-9);
    }
    // La carroña la encuentran los carroñeros: se come algo de lo que cae.
    expect(f.comido.carrona).toBeGreaterThan(0);
    expect(f.comido.nieve).toBeGreaterThan(0);
  }, 30_000);
});
