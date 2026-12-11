import { describe, expect, it } from "vitest";
import { VUELO_ESFERAS, burbujaDe, caminoDeVuelo, choca, cristal, largo, porche, type Burbuja, type P3 } from "./vuelo-esferas";

/** A sphere at (x, y, z) of radius r, its door facing the hall's middle (0, *, 0) on the plan, at its height. */
function esfera(id: string, x: number, y: number, z: number, r: number): Burbuja {
  const h = Math.hypot(x, z);
  const out = { x: -x / h, z: -z / h };
  return { id, c: { x, y, z }, r, puerta: { c: { x: x + out.x * r, y, z: z + out.z * r }, r: 10, out } };
}
const d = (a: P3, b: P3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe("volar entre las esferas de los pisos (D42, D43, D48)", () => {
  const A = esfera("a", 600, 100, 0, 60);
  const B = esfera("b", -600, 100, 0, 60);
  const C = esfera("c", 0, 100, 600, 60);
  const enmedio = esfera("m", 0, 100, 0, 80);
  const todas = [A, B, C, enmedio];
  const sala = { c: { x: 0, y: 0, z: 0 }, r: 1025, minY: 3 };

  it("dentro de una misma esfera, derecho", () => {
    const a = { x: 590, y: 85, z: 10 };
    const b = { x: 620, y: 93, z: -20 };
    expect(caminoDeVuelo(a, b, todas, sala)).toEqual([a, b]);
  });

  it("de una esfera a otra: sale por su puerta y su porche, rodea lo que hay en medio y entra por la puerta de la otra", () => {
    const a = { x: 610, y: 85, z: 0 };
    const b = { x: -610, y: 85, z: 0 };
    const w = caminoDeVuelo(a, b, todas, sala);
    expect(w[0]).toEqual(a);
    expect(w[1]).toEqual(A.puerta.c);
    expect(w[2]).toEqual(porche(A));
    expect(w.at(-3)).toEqual(porche(B));
    expect(w.at(-2)).toEqual(B.puerta.c);
    expect(w.at(-1)).toEqual(b);
    // Between the porches it keeps clear of every sphere (the one in the middle included).
    for (let i = 3; i < w.length - 3; i++) expect(choca(w[i - 1]!, w[i]!, todas), `${i}`).toBeUndefined();
    expect(w.length).toBeGreaterThan(6);
    // Every step out of and into a sphere crosses its glass only through its door.
    for (let i = 1; i < w.length; i++) expect(cristal(w[i - 1]!, w[i]!, todas), `${i}`).toBeUndefined();
    // Never under the lake, never out of the hall.
    for (const p of w) {
      expect(p.y).toBeGreaterThanOrEqual(sala.minY);
      expect(d(p, sala.c)).toBeLessThan(sala.r);
    }
  });

  it("desde fuera de todas (el borde de un túnel) a un piso: rodea y entra por su puerta", () => {
    const a = { x: 0, y: 1, z: -1000 };
    const b = { x: 10, y: 85, z: 600 };
    const w = caminoDeVuelo(a, b, todas, sala);
    expect(burbujaDe(todas, b)).toBe(C);
    expect(w.at(-2)).toEqual(C.puerta.c);
    for (let i = 1; i < w.length; i++) expect(cristal(w[i - 1]!, w[i]!, todas), `${i}`).toBeUndefined();
    for (let i = 2; i < w.length - 2; i++) expect(choca(w[i - 1]!, w[i]!, todas), `${i}`).toBeUndefined();
    expect(largo(w)).toBeGreaterThan(d(a, b));
  });

  it("a un punto justo fuera de una puerta (donde un maestro se encoge) llega sin atravesar el cristal", () => {
    const fuera = { x: A.puerta.c.x + A.puerta.out.x * 8, y: A.puerta.c.y, z: A.puerta.c.z };
    const w = caminoDeVuelo({ x: -610, y: 85, z: 0 }, fuera, todas, sala);
    expect(w.at(-1)).toEqual(fuera);
    for (let i = 1; i < w.length; i++) expect(cristal(w[i - 1]!, w[i]!, todas), `${i}`).toBeUndefined();
  });

  it("volando a mano, el cristal la para salvo en la puerta", () => {
    const dentroA = { x: 600, y: 100, z: 0 };
    // Through the glass, at its back: stopped.
    expect(cristal(dentroA, { x: 700, y: 100, z: 0 }, todas)).toBe(A);
    expect(cristal({ x: 600, y: 300, z: 0 }, { x: 600, y: 140, z: 0 }, todas)).toBe(A);
    // Through the door: free.
    expect(cristal(dentroA, { x: 500, y: 100, z: 0 }, todas)).toBeUndefined();
    expect(cristal({ x: 520, y: 100, z: 0 }, { x: 560, y: 100, z: 0 }, todas)).toBeUndefined();
    // Not crossing anything: free.
    expect(cristal({ x: 0, y: 300, z: 0 }, { x: 10, y: 300, z: 0 }, todas)).toBeUndefined();
  });

  it("una bola sin puerta (el panal del centro) solo se rodea; desde dentro de ella se sale derecho", () => {
    const panal: Burbuja = { id: "panal", c: { x: 0, y: 90, z: 0 }, r: 100, puerta: { c: { x: 0, y: -1e6, z: 0 }, r: 0, out: { x: 0, z: 1 } } };
    const bs = [A, B, C, panal];
    const w = caminoDeVuelo({ x: 0, y: 1, z: -1000 }, { x: 610, y: 85, z: 0 }, bs, sala);
    for (let i = 1; i < w.length - 3; i++) expect(choca(w[i - 1]!, w[i]!, [panal]), `${i}`).toBeUndefined();
    const out = caminoDeVuelo({ x: 0, y: 90, z: 10 }, { x: 0, y: 1, z: -1000 }, bs, sala);
    expect(out[1]).not.toEqual(panal.puerta.c);
    expect(burbujaDe(bs, { x: 0, y: 90, z: 10 })).toBeUndefined();
  });

  it("el porche queda fuera, más lejos del cristal que el margen", () => {
    for (const q of [A, B, C]) expect(d(porche(q), q.c) - q.r).toBeGreaterThan(VUELO_ESFERAS.margen);
  });
});
