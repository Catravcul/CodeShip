import { describe, expect, it } from "vitest";
import { APRENDICES, CENSOS, GUARDIAS, aprendizDe, emblemasAdultos, libreDeAprendiz, protectores } from "./guardias";
import { CERCA_MAXIMA, JUNTO_MAXIMO, MARGEN_APRENDIZ, MUEVE_MINIMO, enTiempoLibre, revisaAprendiz, revisaGuardia } from "../domain/guardia";
import { LEVELS } from "@modules/levels/data/levels";

/**
 * D166 (T124), Berón 2026-12-15: «todos los protectores hacen guardia». ONE TEST for every protector of «Personajes» of
 * every sanctuary (those to come too): it has its guard registered and, over one cycle, it moves for real, comes near all
 * it guards and goes through nothing.
 */
describe("D166: la guardia de todos los protectores", () => {
  it("cada nivel jugable tiene su censo de «Personajes» o dice que aún no lo tiene; todos los de hoy, con sus protectores", () => {
    for (const l of LEVELS) expect(l.id in CENSOS, l.id).toBe(true);
    const ids = protectores().map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(["protector:anaconda", "protector:kraken", "protector:ichthyotitan", "protector:dragon", "protector:quetzalcoatlus"]));
  });
  it("ningún protector sin su guardia registrada", () => {
    const sin = protectores().filter((p) => !GUARDIAS[p.id]).map((p) => p.id);
    expect(sin, "protectores de «Personajes» sin guardia en fauna/application/guardias.ts").toEqual([]);
  });
  for (const p of protectores()) {
    it(`${p.nombre}: en un ciclo se mueve de verdad, pasa cerca de todo lo que guarda y no atraviesa nada`, () => {
      const g = GUARDIAS[p.id]?.();
      expect(g, p.id).toBeDefined();
      if (!g) return;
      expect(g.protector).toBe(p.id);
      expect(g.guarda.length, "lo que guarda").toBeGreaterThan(0);
      expect(g.cerca).toBeLessThanOrEqual(CERCA_MAXIMA);
      const r = revisaGuardia(g);
      expect(r.recorre, "se mueve").toBeGreaterThan(MUEVE_MINIMO);
      for (const c of r.cercania) expect(c.d, `pasa cerca de ${c.id}`).toBeLessThan(g.cerca);
      expect(r.choques, "lo que atraviesa").toEqual([]);
    }, 120_000);
  }
});

/**
 * D172 (T133), Berón 2026-12-15 14:40: «los emblemas hacen guardia, de aprendices». ONE TEST for every emblem of
 * «Personajes» (in its animal form: one per area), those to come too: it has its apprenticeship registered with a
 * protector of its sanctuary; its free time is a stretch of its own jornada (the rest of the day, its jornada); and over
 * its protector's cycle its body goes with it, near, touching neither it nor anything, moving for real.
 */
describe("D172: cada emblema adulto, aprendiz de su protector", () => {
  it("todos los emblemas de hoy, uno por área, con su aprendizaje registrado y su protector en «Personajes»", () => {
    const ids = emblemasAdultos().map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(["emblema:cerdo", "emblema:limulus", "emblema:borron", "emblema:abeja", "emblema:paloma"]));
    const sin = ids.filter((id) => !APRENDICES[id]);
    expect(sin, "emblemas de «Personajes» sin aprendizaje en fauna/application/guardias.ts").toEqual([]);
    const prot = new Set(protectores().map((p) => p.id));
    for (const id of ids) expect(prot.has(APRENDICES[id]!.protector), id).toBe(true);
    // One per protector (one emblem per area, for now).
    expect(new Set(ids.map((id) => APRENDICES[id]!.protector)).size).toBe(ids.length);
  });
  for (const p of emblemasAdultos()) {
    it(`${p.nombre}: su tiempo libre, de su jornada; en él ronda con su protector cerca, sin tocarlo ni atravesar nada, moviéndose`, () => {
      const e = APRENDICES[p.id];
      expect(e, p.id).toBeDefined();
      if (!e) return;
      const f = libreDeAprendiz(p.id);
      const horas = Array.from({ length: 48 }, (_, i) => i / 2);
      expect(horas.some((h) => enTiempoLibre(h, f)), "tiene tiempo libre").toBe(true);
      expect(horas.some((h) => !enTiempoLibre(h, f)), "el resto del día, su jornada").toBe(true);
      const g = GUARDIAS[e.protector]!();
      const a = aprendizDe(p.id);
      expect(a.protector).toBe(g.protector);
      const r = revisaAprendiz(g, a);
      expect(r.recorre, "se mueve").toBeGreaterThan(MUEVE_MINIMO);
      expect(r.cerca, "no toca a su protector").toBeGreaterThanOrEqual(MARGEN_APRENDIZ);
      expect(r.lejos, "junto a él").toBeLessThanOrEqual(JUNTO_MAXIMO);
      expect(r.choques, "lo que atraviesa").toEqual([]);
    }, 120_000);
  }
});
