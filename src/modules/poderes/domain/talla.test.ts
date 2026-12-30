import { describe, expect, it } from "vitest";
import { TALLA_KRAKEN } from "@modules/aerial-sanctuary/domain/kraken";
import { LARGO_DRAGON_OASIS } from "@modules/oasis/data/dragon";
import { COLOSAL, PLENA, cambiaTalla, capasDe, energiaVisible } from "./talla";

describe("la talla de un guardián y su energía", () => {
  it("colosal, su cuerpo la esconde; cuanto más pequeño, más se ve", () => {
    expect(energiaVisible(COLOSAL)).toBe(0);
    expect(energiaVisible(COLOSAL * 1.1)).toBe(0);
    expect(energiaVisible(TALLA_KRAKEN.total)).toBe(0);
    const e = [1, 2, 4, 8, 16].map((k) => energiaVisible(COLOSAL / k));
    e.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(e[i]!));
    expect(energiaVisible(COLOSAL / PLENA)).toBeCloseTo(1);
    expect(energiaVisible(26)).toBe(1);
    // The oasis's, shrunk to fit its cavern.
    expect(energiaVisible(LARGO_DRAGON_OASIS.value)).toBeGreaterThan(0.98);
  });
  it("sale primero el aura, luego lo que lanza y al final los fantasmas", () => {
    expect(capasDe(0)).toEqual({ aura: 0, emite: 0, fantasmas: 0 });
    expect(capasDe(1)).toEqual({ aura: 1, emite: 1, fantasmas: 1 });
    const c = capasDe(0.45);
    expect(c.aura).toBeGreaterThan(c.emite);
    expect(c.emite).toBeGreaterThan(c.fantasmas);
    expect(c.fantasmas).toBe(0);
  });
  it("cambia de talla poco a poco y se queda en la que quiere", () => {
    let l: number = COLOSAL;
    for (let t = 0; t < 1.5; t += 0.05) l = cambiaTalla(l, COLOSAL / PLENA, 0.05);
    expect(l).toBeLessThan(COLOSAL / 3);
    expect(l).toBeGreaterThan(COLOSAL / 5);
    for (let t = 0; t < 2; t += 0.05) l = cambiaTalla(l, COLOSAL / PLENA, 0.05);
    expect(l).toBe(COLOSAL / PLENA);
  });
});
