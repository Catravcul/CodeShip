import { describe, expect, it } from "vitest";
import { aligera } from "./ligero";

/** A flat sheet of n × n squares of 1 m, each corner its own colour. */
const hoja = (n: number): { pos: Float32Array; idx: number[]; col: Float32Array } => {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    pos.push(i, 0, j);
    col.push(i / n, j / n, 0);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * (n + 1) + i;
    idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
  }
  return { pos: new Float32Array(pos), idx, col: new Float32Array(col) };
};

describe("la versión ligera de un modelo, para verlo de lejos", () => {
  it("junta las esquinas de cada celda: muchos menos triángulos y el mismo contorno", () => {
    const h = hoja(40);
    const g = aligera(h.pos, h.col, h.idx, 4);
    expect(g.indice.length).toBeLessThan(h.idx.length / 10);
    expect(g.indice.length).toBeGreaterThan(0);
    const xs = Array.from({ length: g.pos.length / 3 }, (_, i) => g.pos[i * 3]!);
    expect(Math.min(...xs)).toBeLessThan(4);
    expect(Math.max(...xs)).toBeGreaterThan(36);
    expect(Math.max(...g.indice)).toBeLessThan(g.pos.length / 3);
  });
  it("con su color medio y sin triángulos repetidos", () => {
    const h = hoja(8);
    const g = aligera(h.pos, h.col, [...h.idx, ...h.idx], 2);
    expect(g.color.every((c) => c >= 0 && c <= 1)).toBe(true);
    const t = new Set<string>();
    for (let i = 0; i < g.indice.length; i += 3) {
      const k = [...g.indice.slice(i, i + 3)].sort((a, b) => a - b).join();
      expect(t.has(k)).toBe(false);
      t.add(k);
    }
  });
});
