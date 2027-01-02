import { describe, expect, it } from "vitest";
import { FOSA } from "../data/fondo-hadal";
import { COMPUERTA_LOSA, RELIEVE, TIPOS_TERRENO, alturaFosa, alturaVolcan, escalonado, sueloFondo, tipoTerreno, type TipoTerreno } from "./terreno-fosa";

/** J1 (T132, D170): el relieve de la fosa, con los tipos de terreno de una fosa de verdad (Stewart y Jamieson 2018). */
describe("J1: el terreno de la fosa", () => {
  it("cada tipo, con lo que es, su etiqueta y una fuente de verdad", () => {
    for (const t of TIPOS_TERRENO) {
      expect(t.que.length, t.id).toBeGreaterThan(30);
      expect(t.reality, t.id).toBe("real");
      expect(t.source, t.id).toMatch(/\d{4}/);
    }
  });

  it("todos los tipos están en la escena", () => {
    const vistos = new Set<TipoTerreno>();
    for (let x = -600; x <= 600; x += 5) for (let z = -560; z <= 560; z += 5) vistos.add(tipoTerreno(x, z));
    expect([...vistos].sort()).toEqual(TIPOS_TERRENO.map((t) => t.id).sort());
  });

  it("la llanura de sedimento: casi plana alrededor de la compuerta (lo que hay en ella se posa)", () => {
    for (let x = -120; x <= 120; x += 4)
      for (let z = -80; z <= 80; z += 4) {
        expect(Math.abs(alturaFosa(x, z))).toBeLessThan(1.2);
        expect(tipoTerreno(x, z)).toBe("llanura");
      }
  });

  it("la pared exterior, en escalones: terrazas casi llanas separadas por escarpes empinados", () => {
    let terrazas = 0;
    let enTerraza = false;
    let maxPend = 0;
    for (let z = FOSA.fondoHalfZ + 1; z < FOSA.fondoHalfZ + RELIEVE.anchoPared; z += 1) {
      const p = escalonado((z + 1 - FOSA.fondoHalfZ) / RELIEVE.anchoPared) - escalonado((z - FOSA.fondoHalfZ) / RELIEVE.anchoPared);
      const pend = (p * FOSA.paredAlto) / 1;
      maxPend = Math.max(maxPend, pend);
      const llana = pend < 0.15;
      if (llana && !enTerraza) terrazas++;
      enTerraza = llana;
      expect(pend).toBeGreaterThanOrEqual(0);
    }
    expect(terrazas).toBe(RELIEVE.escalones);
    expect(maxPend).toBeGreaterThan(1);
    expect(escalonado(0)).toBe(0);
    expect(escalonado(1)).toBeCloseTo(1);
  });

  it("la pared interior: la cicatriz del deslizamiento baja la pared y su lengua de derrubios sube el fondo a su pie", () => {
    const D = RELIEVE.deslizamiento;
    const z = -FOSA.fondoHalfZ - 160;
    expect(alturaFosa(D.x, z)).toBeLessThan(alturaFosa(D.x - 3 * D.ancho, z) - 20);
    expect(tipoTerreno(D.x, z)).toBe("deslizamiento");
    const pie = -FOSA.fondoHalfZ + 8;
    expect(alturaFosa(D.x, pie)).toBeGreaterThan(alturaFosa(D.x + 3 * D.ancho, pie) + 1.5);
  });

  it("sin saltos: continuo (menos de 4 m por metro: los escarpes, empinados)", () => {
    for (let x = -700; x <= 700; x += 7)
      for (let z = -560; z <= 560; z += 3) {
        expect(Math.abs(alturaFosa(x, z + 1) - alturaFosa(x, z))).toBeLessThan(4);
        expect(Math.abs(alturaFosa(x + 1, z) - alturaFosa(x, z))).toBeLessThan(4);
      }
  });
});

describe("el suelo de lo que se posa (Berón 2026-12-16: ni flotando ni enterrado)", () => {
  it("más allá de las paredes, una meseta: nada sube por encima de ellas (donde ronda el guardián)", () => {
    for (let x = -3600; x <= 3600; x += 37)
      for (let z = -3600; z <= 3600; z += 41) expect(alturaFosa(x, z), `${x},${z}`).toBeLessThan(FOSA.paredAlto + 8);
  });

  it("el suelo es el terreno, salvo sobre el volcán (su cono) y la compuerta (su losa y sus hojas)", () => {
    expect(sueloFondo(300, 40)).toBe(alturaFosa(300, 40));
    const V = FOSA.volcan;
    expect(sueloFondo(V.x, V.z)).toBeCloseTo(Math.max(alturaFosa(V.x, V.z), V.base + V.alto), 6);
    expect(sueloFondo(V.x + V.r * 0.5, V.z)).toBeGreaterThan(alturaFosa(V.x + V.r * 0.5, V.z) + 20);
    expect(alturaVolcan(V.x + V.r + 1, V.z)).toBe(-Infinity);
    const C = FOSA.compuerta;
    expect(sueloFondo(C.x, C.z)).toBeCloseTo(alturaFosa(C.x, C.z) + COMPUERTA_LOSA.losaM, 6);
    expect(sueloFondo(C.x + C.r * COMPUERTA_LOSA.hojasX, C.z)).toBeCloseTo(alturaFosa(C.x, C.z) + COMPUERTA_LOSA.hojasM, 6);
  });
});
