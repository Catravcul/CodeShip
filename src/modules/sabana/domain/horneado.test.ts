// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync, readFileSync } from "node:fs";
// @ts-expect-error: node's zlib, in a test only
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { CANAL, FUNDE, alturaEn, codificarHorneado, hornear, leerHorneado, mascaraEn, pendienteEn } from "./horneado";
import { OPCIONES_HORNEADO } from "./horneado-opciones";
import { altura, mascaras, type Mascaras } from "./relieve";
import { h01 } from "./ruido";

describe("hornear un relieve", () => {
  // A small one: a tilted plane with a bump, baked coarse.
  const f = (x: number, z: number): number => 20 + x * 0.01 - z * 0.004 + 30 * Math.exp(-((x - 500) ** 2 + (z + 300) ** 2) / 250000);
  const o = { n: 65, medio: 4000, nLejos: 33, medioLejos: 16000, nMasc: 17, cuanto: 0.02, base: -60 };
  const h = hornear(f, (x, _z, alt, pend, out) => void ((out[0] = x > 0 ? 1 : 0), (out[1] = 0.5), (out[2] = Math.min(1, pend * 10)), (out[3] = alt > 30 ? 1 : 0)), o);

  it("da la altura de la función en los puntos de la rejilla y la interpola entre ellos", () => {
    expect(alturaEn(h, 0, 0)).toBeCloseTo(f(0, 0), 1);
    expect(alturaEn(h, -1000, 2000)).toBeCloseTo(f(-1000, 2000), 1);
    // Between grid points of a plane: the plane (the bump is far from here).
    expect(alturaEn(h, -3000 + 31, 3000 + 17)).toBeCloseTo(f(-3000 + 31, 3000 + 17), 0);
    expect(pendienteEn(h, -3000, 3000, 125)).toBeCloseTo(Math.hypot(0.01, 0.004), 2);
  });
  it("en el borde del mapa la rejilla fina y la lejana casan (no hay escalón en el horizonte)", () => {
    for (const [x, z] of [[4000, 123], [-4000, -2222], [777, 4000], [-3000, -4000]] as const) {
      const dentro = alturaEn(h, x * 0.99999, z * 0.99999);
      const fuera = alturaEn(h, x * 1.00001, z * 1.00001);
      expect(Math.abs(dentro - fuera)).toBeLessThan(0.05);
    }
    expect(FUNDE.hasta).toBeLessThan(o.medio);
    // Far off: the far grid, and beyond it its edge.
    expect(alturaEn(h, 12000, 0)).toBeCloseTo(f(12000, 0), 0);
    expect(alturaEn(h, 99000, 0)).toBeCloseTo(alturaEn(h, 16000, 0), 5);
  });
  it("guarda las máscaras", () => {
    expect(mascaraEn(h, 2000, 0, CANAL.humedad)).toBe(1);
    expect(mascaraEn(h, -2000, 0, CANAL.humedad)).toBe(0);
    expect(mascaraEn(h, 0, 1000, CANAL.dosel)).toBeCloseTo(0.5, 1);
    expect(mascaraEn(h, 500, -300, CANAL.roca)).toBe(1);
  });
  it("se codifica y se lee igual, byte a byte", () => {
    const b = leerHorneado(codificarHorneado(h).buffer as ArrayBuffer);
    expect(b.n).toBe(o.n);
    expect(b.base).toBe(o.base);
    expect(Array.from(b.alt)).toEqual(Array.from(h.alt));
    expect(Array.from(b.lejos)).toEqual(Array.from(h.lejos));
    expect(Array.from(b.masc)).toEqual(Array.from(h.masc));
  });
  it("rechaza un archivo que no es suyo", () => {
    expect(() => leerHorneado(new Uint8Array(64).buffer)).toThrow(/horneado/);
  });
});

describe("el relieve horneado de la sabana (public/modelos/sabana-relieve.bin.gz)", () => {
  const ruta = "public/modelos/sabana-relieve.bin.gz";
  it("está al día con relieve.ts: si cambia el relieve hay que volver a hornear (tools/sabana/hornear.ts)", () => {
    expect(existsSync(ruta)).toBe(true);
    const gz = readFileSync(ruta);
    const crudo = gunzipSync(gz);
    const h = leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength) as ArrayBuffer);
    expect({ n: h.n, medio: h.medio, nLejos: h.nLejos, medioLejos: h.medioLejos, nMasc: h.nMasc, cuanto: h.cuanto, base: h.base }).toEqual(OPCIONES_HORNEADO);
    const paso = (2 * h.medio) / (h.n - 1);
    // On grid points away from the edge (where it melts into the far grid): the function, to the centimetre.
    for (let k = 0; k < 600; k++) {
      const i = 60 + Math.floor(h01(k, 1, 9) * (h.n - 120));
      const j = 60 + Math.floor(h01(k, 2, 9) * (h.n - 120));
      const x = -h.medio + i * paso;
      const z = -h.medio + j * paso;
      expect(Math.abs(alturaEn(h, x, z) - altura(x, z)), `en ${x}, ${z}`).toBeLessThan(0.011);
    }
    // And the far grid.
    const pl = (2 * h.medioLejos) / (h.nLejos - 1);
    for (let k = 0; k < 60; k++) {
      const x = -h.medioLejos + Math.floor(h01(k, 3, 9) * h.nLejos) * pl;
      const z = -h.medioLejos + Math.floor(h01(k, 4, 9) * h.nLejos) * pl;
      if (Math.abs(x) < h.medio && Math.abs(z) < h.medio) continue;
      expect(Math.abs(alturaEn(h, x, z) - altura(x, z)), `lejos en ${x}, ${z}`).toBeLessThan(0.011);
    }
    // The masks, at a few points.
    const m: Mascaras = { humedad: 0, dosel: 0, desnudo: 0, roca: 0 };
    const pm = (2 * h.medio) / (h.nMasc - 1);
    for (let k = 0; k < 80; k++) {
      const x = -h.medio + (30 + Math.floor(h01(k, 5, 9) * (h.nMasc - 60))) * pm;
      const z = -h.medio + (30 + Math.floor(h01(k, 6, 9) * (h.nMasc - 60))) * pm;
      mascaras(x, z, alturaEn(h, x, z), pendienteEn(h, x, z, pm), m);
      expect(Math.abs(mascaraEn(h, x, z, CANAL.humedad) - m.humedad), `humedad en ${x}, ${z}`).toBeLessThan(0.006);
      expect(Math.abs(mascaraEn(h, x, z, CANAL.dosel) - m.dosel), `dosel en ${x}, ${z}`).toBeLessThan(0.006);
    }
    // It is small enough to load on a phone.
    expect(gz.length).toBeLessThan(4 * 1048576);
  });
});
