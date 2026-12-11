import { describe, expect, it } from "vitest";
import { MANDO_POSADA, MANDO_VUELO, alLanzarVolar, alPulsarVolar } from "./vuelo";

describe("el hechizo de volar (D35: «volar es un hechizo»; D40: «un volar más normal y fácil de usar»)", () => {
  it("en el suelo o en el agua, despegar; volando, bajar hasta posarse (lo que hace la escena)", () => {
    expect(alLanzarVolar({ volando: false })).toBe("despegar");
    expect(alLanzarVolar({ volando: true })).toBe("aterrizar");
  });
  it("sin cambio de gravedad: no hay paredes ni techos que andar, ni un control que apagar", () => {
    expect(["despegar", "aterrizar"]).toContain(alLanzarVolar({ volando: false }));
    expect(["despegar", "aterrizar"]).toContain(alLanzarVolar({ volando: true }));
  });
});

describe("T54 (D49): volar es un hechizo de estado: se activa al lanzarlo y solo se apaga al cancelarlo (pulsarlo otra vez)", () => {
  it("pulsarlo sin estar activo lo activa y despega (posada o nadando)", () => {
    expect(alPulsarVolar({ activo: false, volando: false })).toEqual({ hechizo: "activar", escena: "despegar" });
  });
  it("pulsarlo activo lo cancela: si vuela, baja hasta posarse; si ya andaba o nadaba con él, solo se apaga", () => {
    expect(alPulsarVolar({ activo: true, volando: true })).toEqual({ hechizo: "cancelar", escena: "aterrizar" });
    expect(alPulsarVolar({ activo: true, volando: false })).toEqual({ hechizo: "cancelar" });
  });
  it("el mando en el aire: A sube y X baja (mantener), ZR «Al suelo» (sin apagarlo)", () => {
    expect(MANDO_VUELO.A).toMatchObject({ label: "Subir", hold: true });
    expect(MANDO_VUELO.X).toMatchObject({ label: "Bajar", hold: true });
    expect(MANDO_VUELO.ZR).toMatchObject({ label: "Al suelo" });
    expect(MANDO_VUELO.ZR.aria).toMatch(/sigue activo/);
    expect(Object.keys(MANDO_VUELO).sort()).toEqual(["A", "X", "ZR"]);
  });
  it("posada o nadando con el vuelo activo, A «Subir» la vuelve a subir (gratis: el hechizo ya está activo)", () => {
    expect(MANDO_POSADA.A).toMatchObject({ label: "Subir", hold: true });
  });
});
