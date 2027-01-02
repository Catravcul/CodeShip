import { describe, expect, it } from "vitest";
import { pasosConVuelo } from "./ruta-volando";
import type { Burbuja } from "../domain/vuelo-esferas";

const A: Burbuja = { id: "a", c: { x: 0, y: 100, z: 0 }, r: 50, puerta: { c: { x: 0, y: 90, z: -49 }, r: 10, out: { x: 0, z: -1 } } };
const M: Burbuja = { id: "m", c: { x: 0, y: 100, z: -300 }, r: 60, puerta: { c: { x: 0, y: 90, z: -241 }, r: 10, out: { x: 0, z: 1 } } };

describe("una ruta andada y volada (D42, D43; D59: las esferas, burbujas traspasables)", () => {
  it("entre dos sitios de vuelo, vuela derecho (nadando por el agua de la nave, atravesando las burbujas); lo demás, andando", () => {
    const way = [
      { id: "piso", x: 5, y: 84, z: 10 },
      { id: "rellano", x: 0, y: 84, z: -40, fly: "a" },
      { id: "borde", x: 0, y: 0, z: -600, fly: "tunel" },
      { id: "dentro", x: 0, y: 0, z: -640 },
    ];
    const s = pasosConVuelo(way, [A, M]);
    expect(s[0]).toEqual({ x: 5, y: 84, z: 10 });
    expect(s[1]).toEqual({ x: 0, y: 84, z: -40 });
    expect(s.at(-1)).toEqual({ x: 0, y: 0, z: -640 });
    const flown = s.filter((p) => p.fly);
    expect(flown).toEqual([{ x: 0, y: 0, z: -600, fly: true }]);
  });

  it("sin sitios de vuelo seguidos, ningún paso volado", () => {
    expect(pasosConVuelo([{ id: "a", x: 0, y: 0, z: 0 }, { id: "b", x: 3, y: 0, z: 0, fly: "x" }], [A]).some((p) => p.fly)).toBe(false);
  });
});
