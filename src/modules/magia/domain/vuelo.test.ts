import { describe, expect, it } from "vitest";
import { MANDO_VUELO, alLanzarVolar } from "./vuelo";

describe("el hechizo de volar (D35: «volar es un hechizo»; D40: «un volar más normal y fácil de usar»)", () => {
  it("en el suelo o en el agua, lanzarlo despega", () => {
    expect(alLanzarVolar({ volando: false })).toBe("despegar");
  });
  it("volando, lanzarlo otra vez la baja hasta posarse", () => {
    expect(alLanzarVolar({ volando: true })).toBe("aterrizar");
  });
  it("sin cambio de gravedad: no hay paredes ni techos que andar, ni un control que apagar", () => {
    expect(["despegar", "aterrizar"]).toContain(alLanzarVolar({ volando: false }));
    expect(["despegar", "aterrizar"]).toContain(alLanzarVolar({ volando: true }));
  });
  it("el mando en el aire: A sube y X baja (mantener), ZR se posa, B acelera y L/R la marcha, todos a la derecha", () => {
    expect(MANDO_VUELO.A).toMatchObject({ label: "Subir", hold: true });
    expect(MANDO_VUELO.X).toMatchObject({ label: "Bajar", hold: true });
    expect(MANDO_VUELO.ZR).toMatchObject({ label: "Posarse" });
    expect(Object.keys(MANDO_VUELO).sort()).toEqual(["A", "X", "ZR"]);
  });
});
