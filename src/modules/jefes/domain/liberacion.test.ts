import { describe, expect, it } from "vitest";
import { DESCANSADO, MEDIA_ENERGIA, NIVEL_JEFE, PODER_LIBERADO, debeLiberarse, gastar, pasoLiberacion, poder, type EstadoJefe } from "./liberacion";

const cansado: EstadoJefe = { energia: 0.4, liberado: false };

describe("cuándo se libera un jefe final (Berón 2026-12-27)", () => {
  it("en paz no se libera, ni con la energía baja", () => {
    expect(debeLiberarse(DESCANSADO, { enCombate: false })).toBe(false);
    expect(debeLiberarse(cansado, { enCombate: false })).toBe(false);
  });
  it("ante un enemigo de su nivel se libera, con la energía que tenga", () => {
    expect(debeLiberarse(DESCANSADO, { enCombate: false, nivelEnemigo: NIVEL_JEFE })).toBe(true);
    expect(debeLiberarse(DESCANSADO, { enCombate: true, nivelEnemigo: NIVEL_JEFE })).toBe(true);
  });
  it("ante un enemigo menor pelea en su forma humana mientras le quede la mitad de la energía", () => {
    expect(debeLiberarse(DESCANSADO, { enCombate: true, nivelEnemigo: NIVEL_JEFE - 1 })).toBe(false);
    expect(debeLiberarse({ energia: MEDIA_ENERGIA, liberado: false }, { enCombate: true, nivelEnemigo: 2 })).toBe(false);
    expect(debeLiberarse({ energia: MEDIA_ENERGIA - 0.01, liberado: false }, { enCombate: true, nivelEnemigo: 2 })).toBe(true);
  });
  it("con la energía bajo la mitad se libera al entrar en combate, y no antes", () => {
    expect(pasoLiberacion(cansado, { enCombate: false }).liberado).toBe(false);
    expect(pasoLiberacion(cansado, { enCombate: true }).liberado).toBe(true);
  });
  it("la liberación le devuelve la energía y dobla sus poderes", () => {
    const libre = pasoLiberacion(cansado, { enCombate: true });
    expect(libre.energia).toBe(1);
    expect(poder(libre, 30)).toBe(30 * PODER_LIBERADO);
    expect(PODER_LIBERADO).toBe(2);
    expect(poder(cansado, 30)).toBe(30);
  });
  it("la energía se le devuelve una vez, al liberarse: liberado, lo que gasta no vuelve", () => {
    const libre = gastar(pasoLiberacion(cansado, { enCombate: true }), 0.7);
    expect(libre.energia).toBeCloseTo(0.3);
    expect(pasoLiberacion(libre, { enCombate: true }).energia).toBeCloseTo(0.3);
  });
  it("sigue liberado mientras dure el combate o tenga delante a su igual, y vuelve a la forma humana después", () => {
    const libre = pasoLiberacion(cansado, { enCombate: true });
    expect(pasoLiberacion(libre, { enCombate: true }).liberado).toBe(true);
    expect(pasoLiberacion(libre, { enCombate: false, nivelEnemigo: NIVEL_JEFE }).liberado).toBe(true);
    expect(pasoLiberacion(libre, { enCombate: false }).liberado).toBe(false);
  });
  it("gastar no baja de cero", () => {
    expect(gastar(cansado, 2).energia).toBe(0);
  });
});
