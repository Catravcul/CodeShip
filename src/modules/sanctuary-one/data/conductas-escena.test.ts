import { describe, expect, it } from "vitest";
import { CONDUCTAS_EN_ESCENA } from "./conductas-escena";
import { conductaDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { PAPELES_ESPECIE } from "@modules/fauna/data/morfologia/conductas";
import { morfologia } from "@modules/fauna/data/morfologia";

describe("en escena, las conductas de la galería (T28, D6)", () => {
  it("cada acción sale de una conducta de la galería de su especie, en la que alguien de su especie la hace", () => {
    for (const [modelo, xs] of Object.entries(CONDUCTAS_EN_ESCENA)) {
      expect(morfologia(modelo), modelo).toBeDefined();
      for (const [que, { accion, conducta }] of Object.entries(xs)) {
        const [especie, id] = conducta.split(":");
        expect(especie, `${modelo} ${que}`).toBe(modelo);
        const c = conductaDe(especie!, id!);
        expect(c, conducta).toBeDefined();
        const hace = c!.reparto.filter((a) => (a.especie ?? c!.especie) === modelo && PAPELES_ESPECIE.has(a.papel)).some((a) => a.pasos.some((p) => p.hace === accion));
        expect(hace, `${conducta}: nadie de su especie hace «${accion}»`).toBe(true);
      }
    }
  });
});
