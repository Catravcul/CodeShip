import { describe, expect, it } from "vitest";
import { WATER_Y } from "./site";
import { ESFERA, ESFERA_ALTO, GLOBE, GLOBE_CELL, GLOBE_LAYER, MARGEN_AGUA, marCentral } from "./globo";
import { RECIEN_NACIDO_M, SACO, cerdoAt, LIFE } from "../domain/cerdo";
import { rutaHilo } from "../domain/cerdo-feto";
import { asomarse, bajadaPorElLomo, escalaAnaconda, tamanoAnaconda } from "../domain/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { ML_ADULTO } from "../domain/pulpo";
import { buildS1Layout } from "./layout";
import { model } from "./catalog";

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

  it("se ve por encima de cualquier edificio-árbol (Berón 2026-12-16 13:31: «sube el globo de agua, que se vea por encima de cualquier edificio-arbol»): su fondo, más de una capa sobre lo más alto de todos", () => {
    const L = buildS1Layout(1);
    const alto = Math.max(...L.towers.flatMap((t) => t.frame.map((s) => s.y1)), ...L.walls.map((s) => s.y1), ...L.instances.filter((i) => L.towers.some((t) => Math.hypot(i.x - t.x, i.z - t.z) < 120)).map((i) => i.y + model(i.model).size.y * (i.scale ?? 1)));
    expect(alto).toBeGreaterThan(100);
    expect(GLOBE.layers[0]!.y0 - alto).toBeGreaterThan(GLOBE_LAYER);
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

  it("la anaconda lo espera alzada bajo la esfera (Berón 2026-12-16 13:31: «se colocaría bajo el globo para que el cerdo se pose sobre ella y así pueda bajar»): su cabeza bajo el fondo, sin entrar, y su lomo baja de allí al mar", () => {
    const esc = escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO);
    const t = tamanoAnaconda(esc);
    const y = WATER_Y + 1;
    const a = Math.atan2(GLOBE.z, GLOBE.x) + 0.3;
    const fondo = GLOBE.layers[0]!.y0;
    const camino = asomarse(a, { x: 0, z: 0, r: 318 }, GLOBE, y, fondo - 8, t.cabezaLargo, 2, 200, 42, 160, 55, 130);
    // Long enough to rear that high, and never into the sphere.
    expect(t.largo).toBeGreaterThan(3 * fondo);
    expect(Math.max(...camino.map((p) => p.y))).toBeLessThan(fondo);
    // Her back from the snout towards her tail, as the scene keeps it (lomoAhora).
    const lomo = [...camino].reverse().map((p, k) => ({ ...p, s: 2 * k }));
    const b = bajadaPorElLomo(lomo, GLOBE.huevo, y, ESFERA.r);
    // The newborn lands on her right under the sphere's axis, close under its bottom, and walks down to the sea.
    expect(Math.hypot(b[0]!.x - GLOBE.x, b[0]!.z - GLOBE.z)).toBeLessThan(ESFERA.r / 2);
    expect(fondo - b[0]!.y).toBeLessThan(GLOBE_LAYER);
    expect(b[b.length - 1]!.y).toBeLessThanOrEqual(y);
  });

  it("deja libre casi todo el mar del medio para el Ártico (K9: la polinia y su banquisa)", () => {
    const { cells } = marCentral();
    expect(cells.size).toBe(GLOBE.sea.size);
    expect(GLOBE.seaArea).toBeGreaterThan(Math.PI * 120 * 120);
  });
});
