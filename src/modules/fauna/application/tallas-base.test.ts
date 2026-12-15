import { describe, expect, it } from "vitest";
import { AREAS_FAUNA, DOBLE_MINIMO, tallasDe } from "./tallas-base";
import { LEVELS } from "@modules/levels/data/levels";

/**
 * D173 + D175 (T134), Berón 2026-12-15: «la fauna de base, al menos el doble de su tamaño real», en todas las áreas de
 * todos los santuarios (la isla del 3 y el fondo de la fosa del 2 incluidos), «sin tope de 20 m», y la flora igual. UNA
 * PRUEBA para todas: cada especie de base de cada área (las de hoy y las que se añadan a sus listas) se dibuja ×2 o más.
 * Los protectores, emblemas y maestros tienen sus tallas propias y no son fauna de base.
 */
describe("D173/D175: la fauna y la flora de base, al menos ×2, sin tope", () => {
  it("cada nivel jugable tiene su registro de áreas o dice que aún no tiene fauna de base", () => {
    for (const l of LEVELS) expect(l.id in AREAS_FAUNA, l.id).toBe(true);
    const areas = Object.values(AREAS_FAUNA).flatMap((a) => a ?? []).map((a) => a.id);
    expect(areas).toEqual(expect.arrayContaining(["s1:fuera", "s2:abisal", "s2:fondo-fosa", "s3:isla"]));
  });

  for (const [nivel, areas] of Object.entries(AREAS_FAUNA)) {
    for (const a of areas ?? []) {
      it(`${nivel} · ${a.nombre}: todas sus especies de base, al menos ×${DOBLE_MINIMO} (sin tope)`, () => {
        const t = tallasDe(a);
        expect(t.filter((x) => x.reino === "animal").length, "sus animales").toBeGreaterThan(0);
        const chicas = t.filter((x) => x.factor < DOBLE_MINIMO - 1e-9).map((x) => `${x.id} (${x.reino}) ×${x.factor.toFixed(2)}`);
        expect(chicas, "especies de base por debajo del doble").toEqual([]);
      });
    }
  }

  it("sin tope: la más grande de cada área también va al doble (la ballena del 1, 15 m reales, se dibuja con 30 m)", () => {
    for (const a of Object.values(AREAS_FAUNA).flatMap((x) => x ?? [])) {
      const animales = tallasDe(a).filter((x) => x.reino === "animal" && x.realM !== undefined);
      const mayor = animales.reduce((m, x) => (x.realM! > m.realM! ? x : m), animales[0]!);
      expect(mayor.factor, `${a.id}: ${mayor.id}`).toBeGreaterThanOrEqual(DOBLE_MINIMO);
    }
    const ballena = tallasDe(AREAS_FAUNA.terrestre![0]!).find((x) => x.id === "ballena")!;
    expect(ballena.realM! * ballena.factor).toBeCloseTo(30, 6);
  });
});
