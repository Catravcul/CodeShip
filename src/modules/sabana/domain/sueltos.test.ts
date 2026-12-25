// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's zlib, in a test only
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { SAB_MAP } from "../data/sab-map";
import { ESPECIES, sembrar, troncoEn } from "./flora";
import { CANAL, alturaEn, leerHorneado, mascaraEn, pendienteEn } from "./horneado";
import { hidro } from "./relieve";
import { TERMITERO, TRONCO_CAIDO, altoSuelto, ponerSueltos, termiteros, troncosCaidos, type Termitero, type Tronco } from "./sueltos";

const crudo = gunzipSync(readFileSync("public/modelos/sabana-relieve.bin.gz"));
const h = leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength) as ArrayBuffer);
const H = hidro();
const seco = (x: number, z: number): boolean => H.agua(x, z, alturaEn(h, x, z)) === undefined;
const arb = sembrar(h, (x, z, s) => H.agua(x, z, s));

describe("los termiteros", () => {
  const t = termiteros(h, seco);
  it("hay unos cientos repartidos por el pasto, siempre los mismos, en suelo seco y llano", () => {
    expect(termiteros(h, seco)).toEqual(t);
    expect(t.length).toBeGreaterThan(300);
    expect(t.length).toBeLessThan(1600);
    for (const q of t) {
      expect(seco(q.x, q.z)).toBe(true);
      expect(pendienteEn(h, q.x, q.z, 4)).toBeLessThanOrEqual(0.22);
      // Termites do not build where the ground floods, nor on rock.
      expect(mascaraEn(h, q.x, q.z, CANAL.humedad)).toBeLessThanOrEqual(0.45);
      expect(mascaraEn(h, q.x, q.z, CANAL.roca)).toBeLessThanOrEqual(0.3);
    }
  });

  it("guardan sus distancias (los grandes se reparten de forma regular) y tienen la talla real al doble", () => {
    let cerca = Infinity;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) cerca = Math.min(cerca, Math.hypot(t[i]!.x - t[j]!.x, t[i]!.z - t[j]!.z));
    expect(cerca).toBeGreaterThan(50);
    for (const q of t) {
      expect(q.alto).toBeGreaterThanOrEqual(TERMITERO.alto[0] * SAB_MAP.escalaVida - 1e-6);
      expect(q.alto).toBeLessThanOrEqual(TERMITERO.alto[1] * SAB_MAP.escalaVida + 1e-6);
      // As wide as it is tall, more or less (2,4 m of base for 2,1 m of height).
      expect((2 * q.radio) / q.alto).toBeGreaterThan(0.9);
      expect((2 * q.radio) / q.alto).toBeLessThan(1.4);
    }
    // Most are of the usual size, a few much taller.
    const medio = t.map((q) => q.alto).sort((a, b) => a - b)[Math.floor(t.length / 2)]!;
    expect(medio).toBeLessThan(TERMITERO.tipico * SAB_MAP.escalaVida * 1.15);
  });
});

describe("los troncos caídos", () => {
  const t = troncosCaidos(arb, h, seco);
  it("hay uno por cada tantos árboles de tronco, junto a un árbol de su especie, sin pisar otro tronco ni el agua", () => {
    expect(troncosCaidos(arb, h, seco)).toEqual(t);
    let pueden = 0;
    for (let i = 0; i < arb.n; i++) if (TRONCO_CAIDO.caen.includes(ESPECIES[arb.especie[i]!]!.id)) pueden++;
    expect(t.length).toBeGreaterThan(pueden / TRONCO_CAIDO.unoDe / 3);
    expect(t.length).toBeLessThan((pueden / TRONCO_CAIDO.unoDe) * 1.3);
    for (const q of t) {
      expect(q.largo).toBeLessThanOrEqual(TRONCO_CAIDO.largoMax);
      expect(q.largo).toBeGreaterThan(2);
      const ux = Math.cos(q.giro);
      const uz = Math.sin(q.giro);
      for (const s of [-0.5, -0.25, 0, 0.25, 0.5]) {
        const x = q.x + ux * q.largo * s;
        const z = q.z + uz * q.largo * s;
        expect(seco(x, z)).toBe(true);
        expect(troncoEn(arb, x, z)).toBe(-1);
      }
    }
    // A sample: a tree that sheds trunks stands within reach of each.
    for (let k = 0; k < t.length; k += 7) {
      const q = t[k]!;
      let hay = false;
      for (let i = 0; i < arb.n && !hay; i++) hay = TRONCO_CAIDO.caen.includes(ESPECIES[arb.especie[i]!]!.id) && Math.hypot(arb.x[i]! - q.x, arb.z[i]! - q.z) < 25;
      expect(hay, `${q.x},${q.z}`).toBe(true);
    }
  });
});

describe("lo que se pisa de ellos", () => {
  const termitero: Termitero = { tipo: "termitero", x: 100, z: 50, radio: 2, alto: 4, giro: 0, tono: 1, forma: 0 };
  // A log lying along the east–west line, on ground that rises one in ten eastwards.
  const tronco: Tronco = { tipo: "tronco", x: -40, z: 20, largo: 8, radio: 0.5, giro: 0, tono: 1, forma: 0 };
  const s = ponerSueltos([termitero, tronco], (x) => 10 + 0.1 * (x + 40) * (x < 0 ? 1 : 0));

  it("un termitero: su cima en el centro, nada fuera de su base", () => {
    expect(altoSuelto(s, 100, 50)).toBeCloseTo(10 + 4, 5);
    expect(altoSuelto(s, 101.9, 50)!).toBeLessThan(10.5);
    expect(altoSuelto(s, 102.1, 50)).toBeUndefined();
    // Half way out it is still far too high to step onto.
    expect(altoSuelto(s, 101, 50)!).toBeGreaterThan(10 + 0.45);
    // Its spire is a thick finger: a step from the middle it is still most of its height.
    expect(altoSuelto(s, 100.4, 50)!).toBeGreaterThan(10 + 3.2);
  });

  it("un tronco: su lomo a lo largo, con la cuesta del suelo, y nada más allá de sus cabos ni de su grosor", () => {
    const lomo = TRONCO_CAIDO.sobre + 1;
    expect(altoSuelto(s, -40, 20)).toBeCloseTo(10 + 0.5 * lomo, 5);
    expect(altoSuelto(s, -37, 20)).toBeCloseTo(10.3 + 0.5 * lomo, 5);
    expect(altoSuelto(s, -43, 20)).toBeCloseTo(9.7 + 0.5 * lomo, 5);
    expect(altoSuelto(s, -35.9, 20)).toBeUndefined();
    expect(altoSuelto(s, -40, 20.51)).toBeUndefined();
    expect(altoSuelto(s, -40, 20.4)!).toBeLessThan(altoSuelto(s, -40, 20)!);
    // It is its length that runs east–west, not its girth.
    expect(altoSuelto(s, -40, 23)).toBeUndefined();
  });

  it("un tronco girado se pisa a lo largo de su eje", () => {
    const g: Tronco = { ...tronco, x: 0, z: 0, giro: Math.PI / 2 };
    const r = ponerSueltos([g], () => 0);
    expect(altoSuelto(r, 0, 3.5)).toBeDefined();
    expect(altoSuelto(r, 3.5, 0)).toBeUndefined();
  });

  it("suelo desnudo: nada", () => {
    expect(altoSuelto(s, 500, 500)).toBeUndefined();
  });
});
