import { describe, expect, it } from "vitest";
import { DESCANSADO, MEDIA_ENERGIA, PODER_LIBERADO, debeLiberarse, gastar, pasoLiberacion, poder, recobrar, type EstadoJefe } from "./liberacion";

const cansado: EstadoJefe = { energia: 0.4, liberado: false };

describe("cuándo se libera un jefe final (Berón 2026-12-27 12:11: solo al bajar del límite de energía)", () => {
  it("con la energía sobre el límite no se libera, tenga delante a quien tenga", () => {
    expect(debeLiberarse(DESCANSADO)).toBe(false);
    expect(debeLiberarse({ energia: MEDIA_ENERGIA, liberado: false })).toBe(false);
    expect(pasoLiberacion(DESCANSADO, { enCombate: true })).toBe(DESCANSADO);
  });
  it("al bajar del límite se libera él solo, en combate o no: es un hechizo pasivo", () => {
    expect(debeLiberarse({ energia: MEDIA_ENERGIA - 0.01, liberado: false })).toBe(true);
    expect(pasoLiberacion(cansado, { enCombate: false }).liberado).toBe(true);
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
    expect(pasoLiberacion(libre, { enCombate: true }).liberado).toBe(true);
  });
  it("sigue liberado mientras dure el combate, y vuelve a la forma humana después", () => {
    const libre = pasoLiberacion(cansado, { enCombate: true });
    expect(pasoLiberacion(libre, { enCombate: true }).liberado).toBe(true);
    expect(pasoLiberacion(libre, { enCombate: false }).liberado).toBe(false);
  });
  it("de vuelta a la forma humana con la energía baja no se libera otra vez: antes ha de recobrarse sobre el límite", () => {
    const gastado = pasoLiberacion(gastar(pasoLiberacion(cansado, { enCombate: true }), 0.8), { enCombate: false });
    expect(gastado).toMatchObject({ liberado: false, gastada: true });
    expect(gastado.energia).toBeCloseTo(0.2);
    expect(debeLiberarse(gastado)).toBe(false);
    expect(pasoLiberacion(gastado, { enCombate: true }).liberado).toBe(false);
    // Rested over the limit, it is ready again; and under it once more, it frees itself.
    const repuesto = pasoLiberacion(recobrar(gastado, 0.5), { enCombate: false });
    expect(repuesto.gastada).toBe(false);
    expect(pasoLiberacion(gastar(repuesto, 0.3), { enCombate: true })).toMatchObject({ liberado: true, energia: 1 });
  });
  it("gastar no baja de cero ni recobrar pasa de entero", () => {
    expect(gastar(cansado, 2).energia).toBe(0);
    expect(recobrar(cansado, 2).energia).toBe(1);
  });
});
