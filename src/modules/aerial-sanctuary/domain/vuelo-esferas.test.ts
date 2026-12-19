import { describe, expect, it } from "vitest";
import { VUELO_ESFERAS, burbujaDe, caminoDeVuelo, choca, largo, porche, type Burbuja, type P3 } from "./vuelo-esferas";

/** A sphere at (x, y, z) of radius r, its door facing the hall's middle (0, *, 0) on the plan, at its height. */
function esfera(id: string, x: number, y: number, z: number, r: number): Burbuja {
  const h = Math.hypot(x, z);
  const out = { x: -x / h, z: -z / h };
  return { id, c: { x, y, z }, r, puerta: { c: { x: x + out.x * r, y, z: z + out.z * r }, r: 10, out } };
}
const d = (a: P3, b: P3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe("volar entre las esferas de los pisos: burbujas traspasables (D59, D60)", () => {
  const A = esfera("a", 600, 100, 0, 60);
  const B = esfera("b", -600, 100, 0, 60);
  const C = esfera("c", 0, 100, 600, 60);
  const enmedio = esfera("m", 0, 100, 0, 80);
  const todas = [A, B, C, enmedio];
  const sala = { c: { x: 0, y: 0, z: 0 }, r: 1025, minY: -1000 };

  it("dentro de una misma esfera, de una a otra o desde fuera: derecho, atravesando las burbujas por cualquier punto", () => {
    for (const [a, b] of [
      [{ x: 590, y: 85, z: 10 }, { x: 620, y: 93, z: -20 }],
      [{ x: 610, y: 85, z: 0 }, { x: -610, y: 85, z: 0 }],
      [{ x: 0, y: 1, z: -1000 }, { x: 10, y: 85, z: 600 }],
    ] as const)
      expect(caminoDeVuelo(a, b, todas, sala)).toEqual([a, b]);
    expect(burbujaDe(todas, { x: 10, y: 85, z: 600 })).toBe(C);
  });

  it("una bola sin puerta (el panal del centro, mientras lo haya) solo se rodea; desde dentro de ella se sale derecho", () => {
    const panal: Burbuja = { id: "panal", c: { x: 0, y: 90, z: 0 }, r: 100, puerta: { c: { x: 0, y: -1e6, z: 0 }, r: 0, out: { x: 0, z: 1 } } };
    const bs = [A, B, C, panal];
    const w = caminoDeVuelo({ x: 0, y: 90, z: -1000 }, { x: 0, y: 90, z: 1000 }, bs, sala);
    expect(w.length).toBeGreaterThan(2);
    for (let i = 1; i < w.length; i++) expect(choca(w[i - 1]!, w[i]!, [panal]), `${i}`).toBeUndefined();
    expect(largo(w)).toBeGreaterThan(2000);
    const out = caminoDeVuelo({ x: 0, y: 90, z: 10 }, { x: 0, y: 1, z: -1000 }, bs, sala);
    expect(out).toHaveLength(2);
    expect(burbujaDe(bs, { x: 0, y: 90, z: 10 })).toBeUndefined();
  });

  it("el porche de una puerta (donde mira su rellano) queda fuera, más lejos de la piel que el margen", () => {
    for (const q of [A, B, C]) expect(d(porche(q), q.c) - q.r).toBeGreaterThan(VUELO_ESFERAS.margen);
  });
});

describe("volar alrededor de la cumbre (D73, T67): lo que tocaría la montaña o una nube sin puerta sube a la altura de crucero", () => {
  // A cone of a mountain: 500 m at (0, 0), down to the sea at 500 m from it.
  const suelo = (x: number, z: number) => Math.max(0, 500 - Math.hypot(x, z));
  const R = { c: { x: 0, y: 0, z: 0 }, r: 3000, minY: 20, crucero: 560, suelo };
  const a: P3 = { x: -300, y: 210, z: 0 };
  const b: P3 = { x: 600, y: 420, z: 0 };

  it("si la recta cruza el monte: sube en vertical hasta el crucero, cruza por encima y baja en vertical", () => {
    const w = caminoDeVuelo(a, b, [], R);
    expect(w).toHaveLength(4);
    expect(w[1]).toEqual({ x: a.x, y: 560, z: a.z });
    expect(w[2]).toEqual({ x: b.x, y: 560, z: b.z });
    for (let i = 1; i < w.length; i++)
      for (let t = 0; t <= 1; t += 0.05) {
        const p = { x: w[i - 1]!.x + (w[i]!.x - w[i - 1]!.x) * t, y: w[i - 1]!.y + (w[i]!.y - w[i - 1]!.y) * t, z: w[i - 1]!.z + (w[i]!.z - w[i - 1]!.z) * t };
        expect(p.y).toBeGreaterThanOrEqual(suelo(p.x, p.z) - 1e-6);
      }
  });

  it("si la recta va libre por el cielo, recta (de nube a nube vecina)", () => {
    const c: P3 = { x: 600, y: 420, z: 200 };
    expect(caminoDeVuelo(b, c, [], R)).toEqual([b, c]);
  });

  it("una nube sin puerta en medio (la de la abeja): también por encima", () => {
    const nube: Burbuja = { id: "nube", c: { x: 600, y: 300, z: 300 }, r: 100, puerta: { c: { x: 0, y: -1e6, z: 0 }, r: 0, out: { x: 0, z: 1 } } };
    const c: P3 = { x: 600, y: 330, z: 600 };
    const w = caminoDeVuelo(b, c, [nube], R);
    expect(w.map((p) => p.y)).toEqual([420, 560, 560, 330]);
  });
});
