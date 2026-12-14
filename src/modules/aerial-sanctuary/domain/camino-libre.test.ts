import { describe, expect, it } from "vitest";
import { caminoLibre, largoCamino, tramoLibre } from "./camino-libre";

describe("T120: un camino libre entre obstáculos (A* y estirado)", () => {
  const bolas = [
    { x: 0, y: 0, z: 0, r: 40 },
    { x: 60, y: 30, z: 0, r: 25 },
  ];
  const libre = (p: { x: number; y: number; z: number }) => Math.hypot(p.x, p.y, p.z) < 150 && bolas.every((b) => Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) > b.r + 5);
  it("derecho cuando nada estorba", () => {
    const a = { x: -100, y: 80, z: 0 };
    const b = { x: 100, y: 80, z: 0 };
    expect(caminoLibre(a, b, libre, { paso: 10, centro: { x: 0, y: 0, z: 0 }, alcance: 150 })).toEqual([a, b]);
  });
  it("rodea las bolas: cada tramo libre, los mismos extremos y no mucho más largo que lo derecho", () => {
    const a = { x: -100, y: 0, z: 0 };
    const b = { x: 110, y: 20, z: 0 };
    expect(tramoLibre(a, b, libre, 3)).toBe(false);
    const w = caminoLibre(a, b, libre, { paso: 10, centro: { x: 0, y: 0, z: 0 }, alcance: 150 })!;
    expect(w[0]).toEqual(a);
    expect(w[w.length - 1]).toEqual(b);
    for (let i = 1; i < w.length; i++) expect(tramoLibre(w[i - 1]!, w[i]!, libre, 2)).toBe(true);
    expect(largoCamino(w)).toBeLessThan(1.6 * Math.hypot(210, 20));
  });
  it("sin salida, undefined", () => {
    const encerrado = (p: { x: number; y: number; z: number }) => Math.hypot(p.x, p.y, p.z) < 20 || Math.hypot(p.x, p.y, p.z) > 60;
    expect(caminoLibre({ x: 0, y: 0, z: 0 }, { x: 100, y: 0, z: 0 }, encerrado, { paso: 5, centro: { x: 0, y: 0, z: 0 }, alcance: 120 })).toBeUndefined();
  });
});
