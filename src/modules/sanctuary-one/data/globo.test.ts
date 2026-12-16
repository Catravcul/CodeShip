import { describe, expect, it } from "vitest";
import { WATER_Y } from "./site";
import { ESFERA, ESFERA_ALTO, GLOBE, GLOBE_CELL, MARGEN_AGUA, marCentral } from "./globo";
import { RECIEN_NACIDO_M, SACO, cerdoAt, LIFE } from "../domain/cerdo";
import { rutaHilo } from "../domain/cerdo-feto";
import { asomarse, escalaAnaconda, tamanoAnaconda } from "../domain/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { ML_ADULTO } from "../domain/pulpo";

/**
 * K9 (Berón 2026-12-16 04:17: «el globo de agua se retira y en su lugar se deja una esfera de agua flotante con el tamaño
 * suficiente para que quepa el cerdo hasta nacer»): the floating sphere holds the pig's sac (its biggest before birth)
 * with water round it, rests on the sea, lets the newborn swim straight down out of it into the sea, and is far smaller
 * than the globe was. With the real sizes of the scene (× ESCALA_EMBLEMA).
 */
/** In the water: the sea (under its surface) or a cell of the sphere. */
const wet = (x: number, y: number, z: number): boolean =>
  y <= WATER_Y || GLOBE.layers.some((l) => l.y0 <= y && l.y1 > y && l.cells.has(`${Math.floor(x / GLOBE_CELL)},${Math.floor(z / GLOBE_CELL)}`));
/** Points on an ellipsoid of semi-axes (a, b, c) round p, every ~15°. */
const elipsoide = (p: { x: number; y: number; z: number }, a: number, b: number, c: number) => {
  const out: [number, number, number][] = [];
  for (let u = 0; u <= Math.PI; u += Math.PI / 12)
    for (let v = 0; v < 2 * Math.PI; v += Math.PI / 12) out.push([p.x + a * Math.sin(u) * Math.cos(v), p.y + b * Math.cos(u), p.z + c * Math.sin(u) * Math.sin(v)]);
  return out;
};
const fuera = (pts: readonly (readonly [number, number, number])[]) => pts.filter(([x, y, z]) => !wet(x, y, z));

describe("K9: la esfera de agua flotante, del tamaño del cerdo hasta nacer", () => {
  it("su tamaño sale del cerdo: media bolsa + una celda + el margen de agua (~203 m de radio; el globo tenía 280)", () => {
    expect(ESFERA.r).toBeCloseTo(SACO.largo / 2 + GLOBE_CELL + MARGEN_AGUA, 6);
    expect(SACO.largo).toBeCloseTo(1.5 * RECIEN_NACIDO_M, 6);
    expect(ESFERA.r).toBeGreaterThan(195);
    expect(ESFERA.r).toBeLessThan(0.75 * ESFERA.antes);
    // The pixelated sphere is as wide as it should be (to a cell).
    const widest = Math.max(...GLOBE.layers.map((l) => l.cells.size));
    expect(2 * Math.sqrt((widest * GLOBE_CELL * GLOBE_CELL) / Math.PI)).toBeCloseTo(2 * ESFERA.r, -1.5);
  });

  it("la bolsa entera (326 × 217 m) flota dentro con agua alrededor, y el hilo de los días 12–16 cabe en ella", () => {
    const h = GLOBE.huevo;
    // The sac as drawn (s1-cerdo.ts: ancho/2, ancho/2,4, largo/2), grown by the water margin less a cell's pixel.
    const m = MARGEN_AGUA - GLOBE_CELL / 2;
    expect(fuera(elipsoide(h, SACO.ancho / 2 + m, SACO.ancho / 2.4 + m, SACO.largo / 2 + m))).toEqual([]);
    for (const [x, y, z] of rutaHilo(120)) expect((x / (SACO.ancho / 2)) ** 2 + (y / (SACO.ancho / 2.4)) ** 2 + (z / (SACO.largo / 2)) ** 2).toBeLessThan(1);
    expect(Math.hypot(h.x - GLOBE.x, h.z - GLOBE.z)).toBeLessThan(1);
    expect(h.y).toBeCloseTo(GLOBE.centroY, 6);
  });

  it("flota en el aire sobre el mar (Berón 2026-12-16: «flota»): su fondo, ESFERA_ALTO sobre el agua; nada de boquilla ni de base", () => {
    expect(GLOBE.layers[0]!.y0).toBe(ESFERA_ALTO);
    expect(ESFERA_ALTO - WATER_Y).toBeGreaterThan(2 * GLOBE_CELL);
    expect(GLOBE.neckTop).toBe(GLOBE.layers[0]!.y0);
    for (let n = 1; n < GLOBE.layers.length; n++) expect(GLOBE.layers[n]!.y0).toBe(GLOBE.layers[n - 1]!.y1);
    // Its bottom, a small round disc over the sea (the globe's foot was 6/10 of the middle sea).
    const boca = GLOBE.layers[0]!.cells.size * GLOBE_CELL * GLOBE_CELL;
    expect(boca / GLOBE.seaArea).toBeLessThan(0.15);
    // Every layer is the sphere's own disc (no foot, no nozzle).
    for (const l of GLOBE.layers) {
      const ym = (l.y0 + l.y1) / 2;
      for (const c of l.cells) {
        const [i, j] = c.split(",").map(Number) as [number, number];
        expect(Math.hypot((i + 0.5) * GLOBE_CELL - GLOBE.x, ym - GLOBE.centroY, (j + 0.5) * GLOBE_CELL - GLOBE.z)).toBeLessThanOrEqual(ESFERA.r);
      }
    }
  });

  it("al nacer, el lechón (217 m) baja nadando por el eje desde la bolsa, sale por el fondo y cae al mar (sin agua solo en el hueco de aire)", () => {
    const largo = RECIEN_NACIDO_M;
    const mar = -largo * 0.32;
    for (let k = LIFE.out; k <= LIFE.gone; k += 0.004) {
      const s = cerdoAt(k).sale;
      const y = GLOBE.huevo.y + (mar - GLOBE.huevo.y) * s;
      // Its body round the axis: half its length up and down, a sixth across (s1-cerdo.ts: head down as it dives).
      const pts = [[GLOBE.x, y + largo / 2, GLOBE.z], [GLOBE.x, y - largo / 2, GLOBE.z], [GLOBE.x + largo / 6, y, GLOBE.z], [GLOBE.x, y, GLOBE.z - largo / 6]] as const;
      // Over the sphere's bottom, in its water; under the sea surface, in the sea; between them, the air it drops through.
      expect(fuera(pts.filter(([, py]) => py >= GLOBE.neckTop || py <= WATER_Y)), String(k)).toEqual([]);
    }
  });

  it("la anaconda lo espera en el mar al pie de la esfera (K2): su camino de entrada, cortado donde empezaría a subir, acaba bajo ella", () => {
    const esc = escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO);
    const t = tamanoAnaconda(esc);
    const y = WATER_Y + 1;
    const a = Math.atan2(GLOBE.z, GLOBE.x) + 0.3;
    const camino = asomarse(a, { x: 0, z: 0, r: 318 }, GLOBE, y, GLOBE.centroY, t.cabezaLargo, 2, 200, 42, 160, 55, 130);
    const i = camino.findIndex((p) => p.y > y + 0.5);
    const pie = camino[Math.max(1, i - 1)]!;
    expect(pie.y).toBeLessThanOrEqual(y + 0.5);
    // Her head is in the water under the sphere's edge, where the newborn comes down.
    expect(Math.hypot(pie.x - GLOBE.x, pie.z - GLOBE.z)).toBeLessThan(GLOBE.neckWide / 2 + 40);
  });

  it("deja libre casi todo el mar del medio para el Ártico (K9: la polinia y su banquisa)", () => {
    const { cells } = marCentral();
    expect(cells.size).toBe(GLOBE.sea.size);
    expect(GLOBE.seaArea).toBeGreaterThan(Math.PI * 120 * 120);
  });
});
