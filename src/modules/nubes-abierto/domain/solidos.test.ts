import { describe, expect, it } from "vitest";
import { Solidos, esHoja } from "./solidos";

/** A level slab between x0…x1 and z0…z1 at `y`, two triangles. */
const losa = (x0: number, x1: number, z0: number, z1: number, y: number): number[] => [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1];
/** A wall on x, from y0 to y1. */
const pared = (x: number, z0: number, z1: number, y0: number, y1: number): number[] => [x, y0, z0, x, y0, z1, x, y1, z1, x, y0, z0, x, y1, z1, x, y1, z0];

describe("lo que se pisa de un modelo", () => {
  const s = new Solidos([...losa(-10, 10, -10, 10, 0), ...losa(-4, 4, -4, 4, 5), ...pared(7.5, -3, 3, 0, 4)], undefined, 12);
  it("el suelo es el piso más alto al que llegan sus pies", () => {
    expect(s.suelo(0.5, 0.5, 0)).toBe(0);
    expect(s.suelo(0.5, 0.5, 5)).toBe(5);
    expect(s.suelo(0.5, 0.5, 4.8)).toBe(5);
    expect(s.suelo(6.5, 8.5, 9)).toBe(0);
  });
  it("una pared para, y fuera no hay nada", () => {
    expect(s.suelo(7.5, 0.5, 0)).toBe("pared");
    expect(s.suelo(7.5, 0.5, 4)).toBe(4);
    expect(s.suelo(11.5, 0.5, 0)).toBeUndefined();
    expect(s.suelo(0.5, 0.5, -3)).toBeUndefined();
  });
  it("sin sitio para el cuerpo bajo un piso, es pared; con sitio, el piso es su techo", () => {
    expect(s.suelo(0.5, 0.5, 4)).toBe("pared");
    expect(s.techo(0.5, 0.5, 0)).toBe(5);
    expect(s.techo(6.5, 8.5, 0)).toBeUndefined();
  });
  it("se pasa a través de las hojas y las flores, no del suelo verde ni de la piedra", () => {
    expect(esHoja(0.1, 0.25, 0.02, 5)).toBe(true);
    expect(esHoja(0.2, 0.08, 0.3, 8)).toBe(true);
    expect(esHoja(0.1, 0.25, 0.02, 0.1)).toBe(false);
    expect(esHoja(0.8, 0.78, 0.75, 20)).toBe(false);
    expect(esHoja(0.05, 0.08, 0.4, 30)).toBe(false);
  });
});
