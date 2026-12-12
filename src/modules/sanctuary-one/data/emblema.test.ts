import { describe, expect, it } from "vitest";
import { ESCALA_EMBLEMA } from "../domain/emblema";
import { escalaAnaconda } from "../domain/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { ML_ADULTO } from "../domain/pulpo";
import { ESCALA, SACO } from "../domain/cerdo";
import { ESFERA } from "./globo";

describe("el cerdo, a la escala de la anaconda (D85)", () => {
  it("la misma escala; su bolsa cabe en el globo", () => {
    expect(ESCALA_EMBLEMA / escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO)).toBeCloseTo(1, 2);
    expect(ESCALA).toBe(ESCALA_EMBLEMA);
    expect(SACO.largo).toBeLessThan(2 * ESFERA.r * 0.7);
  });
});
