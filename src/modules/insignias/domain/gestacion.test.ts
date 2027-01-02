import { describe, expect, it } from "vitest";
import { GESTACIONES } from "../data/gestaciones";
import { gestacionEn } from "./gestacion";

describe("las etapas prenatales de cada insignia", () => {
  for (const [especie, g] of Object.entries(GESTACIONES)) {
    it(`${especie}: de una célula a la cría, en orden y sin saltos`, () => {
      expect(g.etapas.slice(0, 3).map((e) => e.id)).toEqual(["cigoto", "segmentacion", "blastocisto"]);
      expect(g.etapas[0]!.desde).toBe(0);
      for (let i = 1; i < g.etapas.length; i++) expect(g.etapas[i]!.desde, g.etapas[i]!.id).toBeGreaterThan(g.etapas[i - 1]!.desde);
      expect(g.etapas.at(-1)!.desde).toBeLessThan(1);
      let antes = gestacionEn(g, 0);
      expect(antes.largoM).toBeLessThan(0.001);
      for (let k = 1; k <= 200; k++) {
        const a = gestacionEn(g, k / 200);
        expect(a.largo, `${a.etapa.id} (${k}/200)`).toBeGreaterThanOrEqual(antes.largo * (1 - 1e-9));
        expect(a.parecido).toBeGreaterThanOrEqual(antes.parecido - 1e-9);
        for (const v of [a.vitelo, a.curvatura, a.cabeza, a.miembros, a.pigmento, a.parecido, a.progreso]) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
        antes = a;
      }
      expect(antes.largoM).toBeCloseTo(g.naceM, 6);
      expect(antes.dia).toBeCloseTo(g.dias, 6);
      for (const e of g.etapas) {
        expect(e.que.length, e.id).toBeGreaterThan(20);
        expect(e.fuente.texto.length, e.id).toBeGreaterThan(20);
      }
    });
  }
  it("fuera de 0–1 (o sin número) se queda en su extremo", () => {
    const g = GESTACIONES.morsa!;
    expect(gestacionEn(g, -1).etapa.id).toBe("cigoto");
    expect(gestacionEn(g, 2).progreso).toBe(1);
    expect(gestacionEn(g, Number.NaN).etapa.id).toBe("cigoto");
  });
  it("el embrión de la morsa y el del oso esperan flotando: su blastocisto dura meses", () => {
    for (const id of ["morsa", "oso-polar"]) {
      const g = GESTACIONES[id]!;
      expect((g.etapas[3]!.desde - g.etapas[2]!.desde) * g.dias, id).toBeGreaterThan(100);
    }
  });
});
