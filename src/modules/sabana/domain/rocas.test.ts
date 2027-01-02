// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's zlib, in a test only
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { alturaEn, leerHorneado, pendienteEn } from "./horneado";
import { KOPJES, hidro } from "./relieve";
import { altoRoca, bloquesKopjes, medioAltoBloque, pedregal, ponerRocas, radioBloque, type Bloque } from "./rocas";

const crudo = gunzipSync(readFileSync("public/modelos/sabana-relieve.bin.gz"));
const h = leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength) as ArrayBuffer);
const H = hidro();
const seco = (x: number, z: number): boolean => H.agua(x, z, alturaEn(h, x, z)) === undefined;

describe("los bloques de los kopjes", () => {
  const b = bloquesKopjes();
  it("cada kopje tiene los suyos, sobre el cerro o sueltos a su pie, siempre los mismos", () => {
    expect(bloquesKopjes()).toEqual(b);
    for (const k of KOPJES) {
      const suyos = b.filter((q) => Math.hypot(q.x - k.x, q.z - k.z) < k.r * 1.5);
      expect(suyos.length, k.id).toBeGreaterThan(60);
      // The big ones are up the hill, not strewn over the plain.
      for (const q of suyos.filter((s) => s.s > 3)) expect(Math.hypot(q.x - k.x, q.z - k.z)).toBeLessThan(k.r * 0.85);
    }
    expect(b.every((q) => KOPJES.some((k) => Math.hypot(q.x - k.x, q.z - k.z) < k.r * 1.5))).toBe(true);
  });
});

describe("el pedregal al pie de los cantiles", () => {
  const p = pedregal(h, seco);
  it("hay piedras caídas, en suelo que se pisa, con un cantil cerca y ninguna en el agua", () => {
    expect(p.length).toBeGreaterThan(400);
    expect(p.length).toBeLessThan(4000);
    for (const q of p) {
      expect(pendienteEn(h, q.x, q.z, 3)).toBeLessThanOrEqual(0.55);
      expect(seco(q.x, q.z)).toBe(true);
    }
    // A sample of them: steep ground within 90 m (where they fell from).
    for (let i = 0; i < p.length; i += 9) {
      const q = p[i]!;
      let cantil = false;
      for (let a = 0; a < 16 && !cantil; a++) for (let d = 10; d <= 90 && !cantil; d += 10) cantil = pendienteEn(h, q.x + Math.cos((a * Math.PI) / 8) * d, q.z + Math.sin((a * Math.PI) / 8) * d, 4) > 0.6;
      expect(cantil, `${q.x},${q.z}`).toBe(true);
    }
  });
  it("casi todas son pequeñas y alguna es un bloque", () => {
    expect(p.filter((q) => q.s < 1).length / p.length).toBeGreaterThan(0.6);
    expect(p.some((q) => q.s > 1.8)).toBe(true);
  });
});

describe("lo que de una roca se pisa", () => {
  const uno: Bloque = { x: 100, z: -50, s: 2, ex: 1, ey: 1, ez: 1, rx: 0, ry: 0, rz: 0, sobre: 0.2, forma: 0, tono: 1, de: "kopje" };
  const r = ponerRocas([uno, { ...uno, x: 101, s: 4 }], () => 10);
  it("en su centro, su cima; hacia el borde baja; fuera, suelo desnudo", () => {
    expect(altoRoca(ponerRocas([uno], () => 10), 100, -50)).toBeCloseTo(10 + 2 * 0.2 + medioAltoBloque(uno), 5);
    const borde = altoRoca(ponerRocas([uno], () => 10), 100 + radioBloque(uno) * 0.9, -50)!;
    expect(borde).toBeLessThan(10 + 0.4 + medioAltoBloque(uno) * 0.5);
    expect(altoRoca(ponerRocas([uno], () => 10), 100 + radioBloque(uno) + 0.01, -50)).toBeUndefined();
    expect(altoRoca(r, 300, 300)).toBeUndefined();
  });
  it("donde se apilan, la más alta; y una grande se encuentra desde cualquiera de las celdas que pisa", () => {
    expect(altoRoca(r, 100.5, -50)!).toBeGreaterThan(10 + 0.8 + medioAltoBloque({ ...uno, s: 4 }) * 0.9);
    expect(altoRoca(r, 101 + 3.4, -50 + 0.5)).toBeDefined();
    expect(altoRoca(r, 101 - 3.4, -50 - 0.5)).toBeDefined();
  });
});
