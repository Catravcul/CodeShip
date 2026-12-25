// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's zlib, in a test only
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { EMPLAZAMIENTOS } from "../data/sab-map";
import { ESPECIES, sembrar, subceldaDe, tapaVista, troncoEn } from "./flora";
import { leerHorneado } from "./horneado";
import { hidro } from "./relieve";

const crudo = gunzipSync(readFileSync("public/modelos/sabana-relieve.bin.gz"));
const h = leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength) as ArrayBuffer);
const H = hidro();
const a = sembrar(h, (x, z, s) => H.agua(x, z, s));
const de = (id: string): number => ESPECIES.findIndex((e) => e.id === id);

describe("la flora de la sabana (lámina 03)", () => {
  it("un tronco justo delante tapa la vista; detrás de ella o lejos, no", () => {
    // A baobab standing alone (no other tree within 80 m).
    const todos = Array.from({ length: a.n }, (_, i) => i);
    const b = todos.find((i) => a.especie[i] === de("baobab") && !todos.some((j) => j !== i && Math.hypot(a.x[j]! - a.x[i]!, a.z[j]! - a.z[i]!) < 80))!;
    expect(b).toBeDefined();
    const x = a.x[b]!;
    const z = a.z[b]!;
    const r = ESPECIES[de("baobab")]!.tronco * a.alto[b]!;
    // Looking north: its bark 6 m ahead; the same, seeing only 3 m; and with it 6 m behind her.
    expect(tapaVista(a, x, z + r + 6, x, z - 500, 16)).toBe(true);
    expect(tapaVista(a, x, z + r + 6, x, z - 500, 3)).toBe(false);
    expect(tapaVista(a, x, z - r - 6, x, z - 500, 16)).toBe(false);
    // And beside the way, clear of her shoulders.
    expect(tapaVista(a, x + r + 3, z + r + 6, x + r + 3, z - 500, 16)).toBe(false);
  });
  it("siembra decenas de miles de árboles, siempre los mismos", () => {
    expect(a.n).toBeGreaterThan(15000);
    expect(a.n).toBeLessThan(60000);
    const b = sembrar(h, (x, z, s) => H.agua(x, z, s));
    expect(b.n).toBe(a.n);
    expect(Array.from(b.x.subarray(0, 50))).toEqual(Array.from(a.x.subarray(0, 50)));
  });
  it("cada especie tiene su fuente y su etiqueta, y todas aparecen", () => {
    const cuenta = new Array<number>(ESPECIES.length).fill(0);
    for (let i = 0; i < a.n; i++) cuenta[a.especie[i]!]!++;
    ESPECIES.forEach((e, i) => {
      expect(e.fuente.length, e.id).toBeGreaterThan(20);
      expect(["real", "nuestro"]).toContain(e.etiqueta);
      expect(cuenta[i], e.id).toBeGreaterThan(20);
    });
    // The open savanna's tree is the flat-topped acacia.
    expect(cuenta[de("acacia")]!).toBeGreaterThan(cuenta[de("baobab")]! * 20);
  });
  it("ninguno en el agua ni en el claro de un edificio; todos dentro del mapa y sobre su suelo", () => {
    for (let i = 0; i < a.n; i++) {
      expect(Math.abs(a.x[i]!)).toBeLessThan(h.medio);
      expect(Math.abs(a.z[i]!)).toBeLessThan(h.medio);
      if (i % 7 === 0) expect(H.agua(a.x[i]!, a.z[i]!, a.y[i]!)).toBeUndefined();
      for (const e of EMPLAZAMIENTOS) expect(Math.hypot(a.x[i]! - e.x, a.z[i]! - e.z), e.id).toBeGreaterThan(e.claro * 0.9);
    }
  });
  it("van al doble de su talla real", () => {
    for (let i = 0; i < a.n; i += 13) {
      const e = ESPECIES[a.especie[i]!]!;
      expect(a.alto[i]!).toBeGreaterThanOrEqual(e.alto[0] * 2 - 0.01);
      expect(a.alto[i]!).toBeLessThanOrEqual(e.alto[1] * 2 + 0.01);
    }
  });
  it("la ribera del río principal lleva higueras y palmeras; la cordillera, su bosque; las mesetas, euforbias", () => {
    const cerca = (x: number, z: number, r: number): number[] => {
      const c = new Array<number>(ESPECIES.length).fill(0);
      for (let i = 0; i < a.n; i++) if (Math.hypot(a.x[i]! - x, a.z[i]! - z) < r) c[a.especie[i]!]!++;
      return c;
    };
    const p = H.rios.find((r) => r.def.id === "principal")!;
    const i = Math.floor(p.x.length / 2);
    const rib = cerca(p.x[i]!, p.z[i]!, 120);
    expect(rib[de("ribera")]! + rib[de("palmera")]!).toBeGreaterThan(8);
    const mesa = cerca(-2750, -2650, 500);
    expect(mesa[de("euforbia")]!).toBeGreaterThan(3);
    expect(mesa[de("ribera")]!).toBe(0);
    let monte = 0;
    for (let k = 0; k < a.n; k++) if (a.especie[k] === de("montano")) monte++;
    expect(monte).toBeGreaterThan(500);
  });
  it("están ordenados por subcelda de 250 m, y un tronco es pared", () => {
    expect(a.lado).toBe(32);
    expect(a.inicio[a.lado * a.lado]).toBe(a.n);
    for (let k = 0; k < a.lado * a.lado; k += 37) for (let i = a.inicio[k]!; i < a.inicio[k + 1]!; i++) expect(subceldaDe(a, a.x[i]!, a.z[i]!)).toBe(k);
    let b = -1;
    for (let i = 0; i < a.n && b < 0; i++) if (a.especie[i] === de("baobab")) b = i;
    expect(troncoEn(a, a.x[b]!, a.z[b]!)).toBe(b);
    expect(troncoEn(a, a.x[b]! + a.alto[b]! * 0.19, a.z[b]!)).toBe(b);
    expect(troncoEn(a, a.x[b]! + a.alto[b]! * 0.5, a.z[b]!)).not.toBe(b);
    // A shrub is no wall.
    let m = -1;
    for (let i = 0; i < a.n && m < 0; i++) if (a.especie[i] === de("arbusto")) m = i;
    expect(troncoEn(a, a.x[m]!, a.z[m]!)).not.toBe(m);
  });
});
