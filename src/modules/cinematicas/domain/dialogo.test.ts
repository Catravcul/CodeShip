import { describe, expect, it } from "vitest";
import { LETRAS_S, bocaEn, dialogoEn, parpadoEn, type LineaDialogo } from "./dialogo";

const L: LineaDialogo[] = [
  { quien: "magnate", texto: "Hola", en: 1 },
  { quien: "jugadora", texto: "(qué grande)", en: 3 },
];

describe("el diálogo de las cinemáticas (T70)", () => {
  it("nada antes de la primera línea; luego la última que empezó, escribiéndose", () => {
    expect(dialogoEn(L, 0.5)).toBeUndefined();
    const a = dialogoEn(L, 1 + 2 / LETRAS_S)!;
    expect([a.i, a.letras, a.hablando]).toEqual([0, 2, true]);
    expect(dialogoEn(L, 2.9)!.hablando).toBe(false);
    expect(dialogoEn(L, 9)!.i).toBe(1);
  });
  it("lo que va entre paréntesis lo piensa: la boca no se mueve", () => {
    const b = dialogoEn(L, 3.1)!;
    expect([b.piensa, b.hablando]).toEqual([true, false]);
    expect(bocaEn(3.1, b.hablando)).toBe(0);
  });
  it("la boca se abre y se cierra al hablar, siempre entre 0 y 1", () => {
    const v = Array.from({ length: 60 }, (_, k) => bocaEn(k * 0.03, true));
    expect(Math.max(...v)).toBeGreaterThan(0.6);
    expect(Math.min(...v)).toBeLessThan(0.1);
    expect(v.every((x) => x >= 0 && x <= 1)).toBe(true);
  });
  it("parpadea de vez en cuando; la pensativa entorna los ojos", () => {
    expect(parpadoEn(0.05)).toBe(1);
    expect(parpadoEn(1)).toBeLessThan(0.2);
    expect(parpadoEn(1, "pensativa")).toBeGreaterThan(0.3);
  });
});
