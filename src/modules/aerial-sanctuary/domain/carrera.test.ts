import { describe, expect, it } from "vitest";
import { CARRERA, aLaCarrera } from "./carrera";
import { GEARS, runGearMs } from "./gears";
import { FLY_GEARS, VUELO } from "./vuelo-libre";
import { SPRINT_MS, SWIM_SPRINT_MS } from "@modules/sanctuary-one/domain/effort";

describe("D47: a los puestos a la carrera («deben correr a sus puestos de trabajo a máxima velocidad»)", () => {
  it("la velocidad de los integrantes es la máxima del juego: el sprint en la marcha más alta (corre, nada y vuela)", () => {
    expect(CARRERA.corre).toBe(Math.max(...GEARS.map((g) => runGearMs(SPRINT_MS, g))));
    expect(CARRERA.corre).toBeCloseTo(58.5, 6);
    expect(CARRERA.nada).toBe(SWIM_SPRINT_MS * Math.max(...GEARS));
    expect(CARRERA.vuela).toBe(VUELO.flyMs * Math.max(...FLY_GEARS));
  });
  it("nunca andan: a pie, ni la marcha de paseo (1,4 m/s) ni el sprint sin marcha", () => {
    for (const v of [1.4, SPRINT_MS]) expect(CARRERA.corre).toBeGreaterThan(v);
  });
  it("lo que tarda un tramo a la carrera, por el medio: a pie, nadando o volando", () => {
    expect(aLaCarrera(58.5, "suelo")).toBeCloseTo(1, 6);
    expect(aLaCarrera(36, "agua")).toBeCloseTo(2, 6);
    expect(aLaCarrera(72, "aire")).toBeCloseTo(1, 6);
    expect(aLaCarrera(0, "suelo")).toBe(0);
  });
});
