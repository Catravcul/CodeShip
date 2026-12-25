import { describe, expect, it } from "vitest";
import { ESTACIONES_SABANA } from "../data/sab-map";
import { MARGEN_AGUA, nivelEn } from "./hidro";
import { altura, hidro } from "./relieve";

const H = hidro();
/** A cheap hash, 0 … 1. */
const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

describe("el agua cerca de un punto (lo que moja la orilla)", () => {
  it("donde hay agua, su nivel es el del agua de ese punto, en las dos estaciones", () => {
    let con = 0;
    let lejos = 0;
    for (let i = 0; i < 6000; i++) {
      const x = (h01(i, 1) - 0.5) * 7600;
      const z = (h01(i, 2) - 0.5) * 7600;
      const s = altura(x, z);
      for (const e of ESTACIONES_SABANA) {
        const w = H.agua(x, z, s, e);
        if (w === undefined) continue;
        con++;
        const fija = H.nivelCerca(x, z, MARGEN_AGUA, false);
        const temporal = H.nivelCerca(x, z, MARGEN_AGUA, true);
        const n = Math.max((fija && nivelEn(fija, e)) ?? -Infinity, (temporal && nivelEn(temporal, e)) ?? -Infinity);
        expect(n, `${x},${z}`).toBeGreaterThan(-Infinity);
        // Where two waters meet (a river's mouth, a stream through a marsh) it may be the other one's, a little
        // higher: never under the water there, and that only here and there.
        expect(n, `${x},${z}`).toBeGreaterThanOrEqual(w - 1e-6);
        expect(n - w, `${x},${z}`).toBeLessThan(3);
        if (n - w > 0.05) lejos++;
      }
    }
    expect(con).toBeGreaterThan(200);
    expect(lejos / con).toBeLessThan(0.03);
  });

  it("en la orilla seca del lago da el nivel del lago, y lejos de toda agua, nada", () => {
    const lago = H.cuerpos.find((c) => c.tipo === "lago")!;
    const [cx, cz] = lago.circulos[0]!;
    // Out from its middle until the shore is passed: the first dry point.
    let x = cx;
    while (H.sdf(lago, x, cz) < 3) x += 2;
    const n = H.nivelCerca(x, cz, 30, false)!;
    expect(n.nivel).toBeCloseTo(lago.nivel, 6);
    expect(n.kLago).toBe(1);
    expect(nivelEn(n, ESTACIONES_SABANA[0])).toBeCloseTo(lago.nivel - ESTACIONES_SABANA[0]!.bajaLago, 6);
    // The open plain south of SAB-002: no water for hundreds of metres.
    expect(H.nivelCerca(-1700, -900, 30, false)).toBeUndefined();
    expect(H.nivelCerca(-1700, -900, 30, true)).toBeUndefined();
  });

  it("una charca de temporada no moja nada en la seca", () => {
    const charca = H.cuerpos.find((c) => c.tipo === "charca")!;
    const [cx, cz] = charca.circulos[0]!;
    expect(H.nivelCerca(cx, cz, 30, false)).toBeUndefined();
    const n = H.nivelCerca(cx, cz, 30, true)!;
    expect(n.estacional).toBe(true);
    expect(nivelEn(n, ESTACIONES_SABANA[0])).toBeUndefined();
    expect(nivelEn(n, ESTACIONES_SABANA[1])).toBeCloseTo(charca.nivel, 6);
  });
});
