import { describe, expect, it } from "vitest";
import { bajadaPorElLomo, enLaBajada } from "./anaconda";

// Berón 2026-12-16 13:31: «la anaconda se colocaría bajo el globo para que el cerdo se pose sobre ella y así pueda bajar».
describe("el lechón baja por el lomo de la anaconda", () => {
  // Her back from the snout (s 0) under the sphere's axis (0, 0) down her neck to the water (y 0) and along it.
  const lomo = Array.from({ length: 101 }, (_, i) => {
    const s = i * 2;
    return { s, x: s <= 40 ? 40 - s : 0, y: s <= 40 ? 150 : Math.max(0, 150 - (s - 40)), z: s <= 40 ? 0 : -(s - 40) * 0.2 };
  });

  it("empieza en lo más alto de su lomo bajo la esfera (de eso, lo más cercano a su eje) y baja hacia la cola hasta el agua", () => {
    const b = bajadaPorElLomo(lomo, { x: 0, z: 0 }, 0);
    expect(b[0]).toMatchObject({ x: 0, y: 150 });
    expect(b[b.length - 1]!.y).toBe(0);
    for (let i = 1; i < b.length; i++) expect(b[i]!.y).toBeLessThanOrEqual(b[i - 1]!.y);
  });

  it("sin lomo (ella no está) o sin lomo bajo la esfera, no hay bajada", () => {
    expect(bajadaPorElLomo([], { x: 0, z: 0 }, 0)).toEqual([]);
    expect(bajadaPorElLomo(lomo, { x: 500, z: 500 }, 0, 50)).toEqual([]);
  });

  it("enLaBajada recorre el camino por su longitud: 0 el principio, 1 el final, a medias la mitad del recorrido", () => {
    const c = [{ x: 0, y: 10, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }];
    expect(enLaBajada(c, 0)).toEqual({ x: 0, y: 10, z: 0 });
    expect(enLaBajada(c, 1)).toEqual({ x: 10, y: 0, z: 0 });
    expect(enLaBajada(c, 0.5)).toEqual({ x: 0, y: 0, z: 0 });
    expect(enLaBajada(c, 0.75)).toEqual({ x: 5, y: 0, z: 0 });
  });
});
