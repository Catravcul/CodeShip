import { describe, expect, it } from "vitest";
import { CAMBIO, COMPENSA, FORMA } from "../data/catastrofe";
import { cambiaForma, cambiando, formaMejor, pasaTiempo, puedeCambiar, vuelaForma, type Cambiante } from "./catastrofe";

describe("el guardián catástrofe natural y su cambio de forma", () => {
  it("el gigante quita más a quien golpea; la catástrofe cubre más área y quita menos a cada uno", () => {
    expect(FORMA.gigante.fuerza).toBeGreaterThan(1);
    expect(FORMA.catastrofe.fuerza).toBeLessThan(1);
    expect(FORMA.catastrofe.radioM).toBeGreaterThan(FORMA.gigante.radioM * 2);
  });
  it("cambia, tarda, y no vuelve a cambiar hasta recargarse", () => {
    const u: Cambiante = { forma: "gigante" };
    expect(vuelaForma(u)).toBe(false);
    expect(cambiaForma(u)).toBe(true);
    expect(u.forma).toBe("catastrofe");
    expect(vuelaForma(u)).toBe(true);
    expect(cambiando(u)).toBe(true);
    expect(cambiaForma(u)).toBe(false);
    pasaTiempo(u, CAMBIO.duraS);
    expect(cambiando(u)).toBe(false);
    expect(puedeCambiar(u)).toBe(false);
    pasaTiempo(u, CAMBIO.recargaS);
    expect(cambiaForma(u)).toBe(true);
    expect(u.forma).toBe("gigante");
  });
  it("nadie más tiene el hechizo", () => {
    expect(cambiaForma({})).toBe(false);
    expect(vuelaForma({})).toBe(false);
  });
  it("contra pocos conviene el gigante; contra muchos, y para viajar, la catástrofe", () => {
    expect(formaMejor(1)).toBe("gigante");
    expect(formaMejor(COMPENSA - 1)).toBe("gigante");
    expect(formaMejor(COMPENSA)).toBe("catastrofe");
    expect(COMPENSA * FORMA.catastrofe.fuerza).toBeGreaterThanOrEqual(FORMA.gigante.fuerza);
    expect(formaMejor(0)).toBe("catastrofe");
  });
});
