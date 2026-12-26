import { describe, expect, it } from "vitest";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { puestoDe } from "@modules/maestros/domain/maestro";
import { ESTACIONES, FAUNA_POLO } from "../data/hinlopen";
import { arbolesPolo } from "../data/arboles-polo";
import { abrirClaros } from "./hielo";
import { hogarMaestroPolo, puedeEstar } from "./puestos";

describe("los maestros del polo", () => {
  it("uno por especie, y cada uno tiene dónde estar de pie junto a los suyos en todas las estaciones", () => {
    expect(MAESTROS_POLO.map((m) => m.id).sort()).toEqual(FAUNA_POLO.map((f) => f.id).sort());
    abrirClaros(arbolesPolo().claros);
    for (const e of ESTACIONES)
      for (const m of MAESTROS_POLO) {
        const h = hogarMaestroPolo(m.id)!;
        expect(puestoDe(h, h.lejos, (x, z) => puedeEstar(x, z, e)), `${m.id} en ${e.id}`).toBeDefined();
      }
  });
});
