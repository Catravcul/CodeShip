import { describe, expect, it } from "vitest";
import { CENSOS, GUARDIAS, PAREJAS, aprendizDe, emblemasAdultos, protectores, recepcionDe } from "./guardias";
import { CERCA_MAXIMA, MARGEN_APRENDIZ, MUEVE_MINIMO, RECIBE_MAXIMO, juntoMaximo, mueveMinimo, revisaAprendiz, revisaGuardia } from "../domain/guardia";
import { LEVELS } from "@modules/levels/data/levels";
import { GUARDIAN_FONDO_S2 } from "@modules/aerial-sanctuary/application/personajes";
import { EMBLEMA_S1, PROTECTOR_S1 } from "@modules/sanctuary-one/application/personajes";
import { estadoDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { rondaIchthyotitan } from "@modules/aerial-sanctuary/data/ichthyotitan";

/**
 * D166 (T124), Berón 2026-12-15: «todos los protectores hacen guardia». ONE TEST for every protector of «Personajes» of
 * every sanctuary (those to come too): it has its guard registered and, over one cycle, it moves for real, comes near all
 * it guards and goes through nothing.
 */
describe("D166: la guardia de todos los protectores", () => {
  it("cada nivel jugable tiene su censo de «Personajes» o dice que aún no lo tiene; todos los de hoy, con sus protectores", () => {
    for (const l of LEVELS) expect(l.id in CENSOS, l.id).toBe(true);
    const ids = protectores().map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining([PROTECTOR_S1.id, "protector:kraken", "protector:ichthyotitan", "protector:dragon", "protector:quetzalcoatlus"]));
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
      expect(r.recorre, "se mueve").toBeGreaterThan(mueveMinimo(r.largo));
      for (const c of r.cercania) expect(c.d, `pasa cerca de ${c.id}`).toBeLessThan(g.cerca);
      expect(r.choques, "lo que atraviesa").toEqual([]);
    }, 120_000);
  }
});

/**
 * K2 (Berón 2026-12-15 16:55: «los emblemas pueden seguir a los protectores desde que nacen… que los protectores les
 * hagan de madre apenas nacen, les reciban y sean su primer contacto»; before, D172, only in its free time). ONE TEST for
 * every emblem of «Personajes» (in its animal form: one per area), those to come too, whoever its protector: it has its
 * pair (`PAREJAS`) with a protector of «Personajes»; its protector comes to its womb to receive it at its birth; and from
 * its newborn size to its adult one its body goes with it on its guard, near, touching neither it nor anything, moving.
 * Nothing here names a protector or an emblem: change a pair in guardias.ts and this test checks the new one.
 */
describe("K2: cada emblema, con su protector desde que nace", () => {
  it("todos los emblemas de hoy, uno por área, con su pareja registrada y su protector en «Personajes»", () => {
    const ids = emblemasAdultos().map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(["emblema:cerdo", "emblema:limulus", "emblema:borron", "emblema:abeja", "emblema:paloma"]));
    const sin = ids.filter((id) => !PAREJAS[id]);
    expect(sin, "emblemas de «Personajes» sin su pareja en fauna/application/guardias.ts").toEqual([]);
    const prot = new Set(protectores().map((p) => p.id));
    for (const id of ids) expect(prot.has(PAREJAS[id]!.protector), id).toBe(true);
    // One per protector (one emblem per area, for now).
    expect(new Set(ids.map((id) => PAREJAS[id]!.protector)).size).toBe(ids.length);
  });
  for (const p of emblemasAdultos()) {
    it(`${p.nombre}: su protector lo recibe junto a su vientre al nacer y lo lleva consigo, de recién nacido a adulto, cerca, sin tocarlo ni atravesar nada`, () => {
      const e = PAREJAS[p.id];
      expect(e, p.id).toBeDefined();
      if (!e) return;
      expect(e.nace).toBeGreaterThan(0);
      expect(e.adulto).toBeGreaterThanOrEqual(e.nace);
      expect(recepcionDe(p.id).d, "lo recibe junto a su vientre").toBeLessThanOrEqual(RECIBE_MAXIMO);
      const g = GUARDIAS[e.protector]!();
      for (const largo of [e.nace, Math.sqrt(e.nace * e.adulto), e.adulto]) {
        const a = aprendizDe(p.id, largo);
        expect(a.protector).toBe(g.protector);
        const r = revisaAprendiz(g, a);
        expect(r.recorre, `se mueve (${Math.round(largo)} m)`).toBeGreaterThan(MUEVE_MINIMO);
        expect(r.cerca, `no toca a su protector (${Math.round(largo)} m)`).toBeGreaterThanOrEqual(MARGEN_APRENDIZ);
        // O16 (Berón 2026-12-16 21:41: «los emblemas deben estar CERCA»): a pocas tallas suyas de su piel (antes, ~1 km).
        expect(r.lejos, `junto a él (${Math.round(largo)} m)`).toBeLessThanOrEqual(juntoMaximo(largo));
        expect(r.choques, `lo que atraviesa (${Math.round(largo)} m)`).toEqual([]);
      }
      // Revisión O11 (en el navegador): también ciclos después (antes, pasado el primero, volvía a la línea del primero,
      // a kilómetros de su protector: el pez borrón, la paloma, la abeja y el pangolín se perdían en su escena).
      const tarde = revisaAprendiz(g, aprendizDe(p.id), 60, 3.4 * g.cicloS);
      expect(tarde.lejos, "junto a él, ciclos después").toBeLessThanOrEqual(juntoMaximo(e.adulto));
      expect(tarde.cerca, "sin tocarlo, ciclos después").toBeGreaterThanOrEqual(MARGEN_APRENDIZ);
    }, 240_000);
  }
  it("una fila de crías (los cerdos tras su guardián del 1: el Wendigo, R9): la segunda y la tercera, más atrás, tampoco lo tocan ni atraviesan nada", () => {
    const p = emblemasAdultos().find((q) => q.id === EMBLEMA_S1.id && PAREJAS[q.id]?.protector === PROTECTOR_S1.id);
    expect(p).toBeDefined();
    if (!p) return;
    const e = PAREJAS[p.id]!;
    const g = GUARDIAS[e.protector]!();
    for (const fila of [1, 2]) {
      const r = revisaAprendiz(g, aprendizDe(p.id, e.adulto, fila * (e.adulto + MARGEN_APRENDIZ)));
      expect(r.cerca, `la ${fila + 1}.ª no la toca`).toBeGreaterThanOrEqual(MARGEN_APRENDIZ);
      expect(r.choques, `la ${fila + 1}.ª no atraviesa nada`).toEqual([]);
    }
  }, 240_000);
});

describe("Revisión O11: la guardia, al reloj de su escena", () => {
  it("el Ichthyotitan de la guardia está donde lo dibuja el fondo (estadoDragon al mismo t), así su emblema va tras él", () => {
    const g = GUARDIAS[GUARDIAN_FONDO_S2]!();
    const R = rondaIchthyotitan();
    for (const t of [0, 7, 400, 2 * g.cicloS + 13]) {
      const a = g.linea!(t);
      const b = estadoDragon(R, t).en;
      expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), `t = ${t}`).toBeLessThan(1e-6);
    }
  });
});
