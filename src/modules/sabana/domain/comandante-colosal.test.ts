// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLOSAL, LECHO, NUCLEO, VIENTRE_MAYOR, VIENTRES_MENORES, crearMadera } from "./comandante-colosal";
import { ESTACIONES_SABANA } from "../data/sab-map";
import { altura, hidro } from "./relieve";

const doc = JSON.parse(readFileSync("public/modelos/comandante/comandante.json", "utf8")) as { nucleo: number[]; vientres: number[][]; madera_solida: number[][]; rios: number[][]; puestas: Record<string, number[][]> };
const H = hidro();

describe("la madera que se toca", () => {
  const M = crearMadera([[0, 0, 0, 2, 0, 20, 0, 2], [0, 15, 0, 1, 20, 15, 0, 1]]);
  it("un tronco es pared; sobre una rama se anda; bajo ella se pasa", () => {
    expect(M.pisa(0, 5, 0)).toBe("pared");
    expect(M.pisa(4, 5, 0)).toBeUndefined();
    expect(M.pisa(10, 16, 0)).toBeCloseTo(16, 1);
    expect(M.pisa(10, 14.6, 0)).toBe("pared");
    expect(M.pisa(10, 40, 0)).toBeCloseTo(16, 1);
    expect(M.pisa(10, 40, 1.2)).toBeUndefined();
    expect(M.techo(10, 5, 0)).toBeCloseTo(14, 1);
    expect(M.techo(10, 16, 0)).toBeUndefined();
    expect(M.dentro(0, 5, 1.5)).toBe(true);
    expect(M.dentro(0, 5, 2.5)).toBe(false);
    expect(M.dentro(0, 5, 2.5, 1)).toBe(true);
  });
});

describe("el Comandante colosal en su lago", () => {
  it("el modelo exportado dice lo mismo que el juego: el núcleo y las seis protecciones", () => {
    const de = (e: { x: number; y: number; z: number; r: number }) => [e.x, e.y, e.z, e.r];
    doc.nucleo.forEach((v, i) => expect(v).toBeCloseTo(de(NUCLEO)[i]!, 1));
    [VIENTRE_MAYOR, ...VIENTRES_MENORES].forEach((e, k) => de(e).forEach((v, i) => expect(doc.vientres[k]![i], `${k}`).toBeCloseTo(v, 1)));
  });
  it("el lago es grande y hondo: las seis protecciones caben bajo el agua, sobre el lecho, todo el año", () => {
    for (const e of ESTACIONES_SABANA)
      for (const v of [NUCLEO, VIENTRE_MAYOR, ...VIENTRES_MENORES]) {
        const [x, z] = [COLOSAL.x + v.x, COLOSAL.z + v.z];
        const g = altura(x, z);
        expect(H.agua(x, z, g, e)).toBeCloseTo(COLOSAL.y, 6);
        expect(COLOSAL.y + v.y + v.r).toBeLessThan(COLOSAL.y - 2);
        expect(COLOSAL.y + v.y - v.r).toBeGreaterThan(g + 1);
      }
    expect(altura(COLOSAL.x, COLOSAL.z)).toBeCloseTo(COLOSAL.y + LECHO, 0);
    // All its roots over water: 90 m out in every direction, deeper than any of them.
    for (let a = 0; a < 6.28; a += 0.3) expect(altura(COLOSAL.x + Math.sin(a) * 90, COLOSAL.z + Math.cos(a) * 90)).toBeLessThan(COLOSAL.y - 25);
  });
  it("rebosa por su arroyo hasta el lago central, siempre cuesta abajo", () => {
    const r = H.rios.find((q) => q.def.id === "arroyo-comandante")!;
    expect(r.nivel[0]).toBeCloseTo(COLOSAL.y, 0);
    for (let i = 1; i < r.nivel.length; i++) expect(r.nivel[i]!).toBeLessThanOrEqual(r.nivel[i - 1]!);
    expect(H.sdf(H.cuerpos.find((c) => c.id === "lago")!, r.x.at(-1)!, r.z.at(-1)!)).toBeLessThan(0);
  });
  it("se llega nadando desde fuera hasta cada protección, sin atravesar madera", () => {
    const M = crearMadera(doc.madera_solida);
    const libre = (x: number, y: number, z: number): boolean => M.pisa(x, y - 0.85, z) !== "pared" && y > LECHO + 1 && y < -1;
    // A flood from open water over a grid of 2 m.
    const P = 2;
    const vistos = new Set<string>();
    const cola: [number, number, number][] = [[0, -10, 100]];
    while (cola.length) {
      const [x, y, z] = cola.pop()!;
      const k = `${x},${y},${z}`;
      if (vistos.has(k) || Math.abs(x) > 60 || z < -60 || z > 100 || !libre(x, y, z)) continue;
      vistos.add(k);
      cola.push([x + P, y, z], [x - P, y, z], [x, y + P, z], [x, y - P, z], [x, y, z + P], [x, y, z - P]);
    }
    for (const v of [VIENTRE_MAYOR, ...VIENTRES_MENORES]) {
      const cerca = [...vistos].some((k) => {
        const [x, y, z] = k.split(",").map(Number) as [number, number, number];
        return Math.hypot(x - v.x, y - v.y, z - v.z) < v.r + 1.5;
      });
      expect(cerca, `${v.x},${v.y}`).toBe(true);
    }
  });
});
