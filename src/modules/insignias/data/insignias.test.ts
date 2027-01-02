import { describe, expect, it } from "vitest";
import { conductasDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { INSIGNIAS, INSIGNIAS_POR_SANTUARIO, insigniasDe } from "./insignias";

describe("las insignias de cada santuario (Berón 2026-12-27: seis, los animales más dañados por los humanos)", () => {
  it("seis en cada escenario de la ley, distintas, y ninguna en un escenario que no existe", () => {
    for (const l of LEY_ESCENARIOS) {
      // (One that takes another's place in the open world keeps its six: no species is an insignia twice.)
      const suyas = insigniasDe(l.heredaInsignias ?? l.escenario);
      expect(suyas.length, l.escenario).toBe(INSIGNIAS_POR_SANTUARIO);
      expect(l.insignias.map((i) => i.id), l.escenario).toEqual(suyas.map((i) => i.id));
    }
    expect(INSIGNIAS.length).toBe(INSIGNIAS_POR_SANTUARIO * LEY_ESCENARIOS.filter((l) => !l.heredaInsignias).length);
    expect(new Set(INSIGNIAS.map((i) => i.id)).size).toBe(INSIGNIAS.length);
    expect(new Set(INSIGNIAS.map((i) => i.especie)).size, "una especie, un solo santuario").toBe(INSIGNIAS.length);
  });
  it("cada una: su figura, sus conductas (cinco o más), qué le hicieron los humanos y dónde se lee", () => {
    for (const i of INSIGNIAS) {
      expect(figuraDeEspecie(i.especie), i.id).toBeDefined();
      // (The principal emblems with a figure of their own have theirs in guardianes.ts, tested there.)
      if (!i.principal) expect(conductasDe(i.especie).length, i.id).toBeGreaterThanOrEqual(5);
      expect(i.explotada.length, i.id).toBeGreaterThan(30);
      expect(i.nombre, i.id).toMatch(/^(El|La) /);
      expect(i.fuentes.length, i.id).toBeGreaterThan(0);
      for (const f of i.fuentes) expect(f.texto, i.id).toMatch(/https:\/\//);
    }
  });
  it("las de los santuarios con guerra tienen su gestación: nacen del lago de su colosal", () => {
    // (the kingdom of clouds has no colossal's lake in its scene yet, and most of its six are insects and birds, of eggs; nor the trench's floor, for its six: pendientes LS15; nor the oasis, whose scene is being made, and half of whose six are born of eggs)
    for (const s of SANTUARIOS_GUERRA.filter((q) => q.escenario !== "reino" && q.escenario !== "fondo" && q.escenario !== "oasis")) for (const i of insigniasDe(s.escenario)) expect(i.gestacion, i.id).toBeDefined();
  });
});
