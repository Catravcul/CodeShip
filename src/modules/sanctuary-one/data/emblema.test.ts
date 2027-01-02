import { describe, expect, it } from "vitest";
import { ESCALA_EMBLEMA } from "../domain/emblema";
import { escalaAnaconda } from "../domain/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { ML_ADULTO } from "../domain/pulpo";
import { ESCALA, SACO } from "../domain/cerdo";
import { ESFERA, GLOBE_CELL } from "./globo";

describe("el cerdo, a la escala de la anaconda (D85)", () => {
  it("la misma escala; su bolsa cabe en la esfera de agua (K9), con agua alrededor", () => {
    expect(ESCALA_EMBLEMA / escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO)).toBeCloseTo(1, 2);
    expect(ESCALA).toBe(ESCALA_EMBLEMA);
    expect(SACO.largo / 2 + GLOBE_CELL).toBeLessThan(ESFERA.r);
  });
});
