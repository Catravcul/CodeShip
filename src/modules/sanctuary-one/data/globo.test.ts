import { describe, expect, it } from "vitest";
import { ESCALA_EMBLEMA } from "../domain/emblema";
import { ANILLO_ANACONDA, WATER_Y } from "./site";
import { ESFERA, GLOBE, GLOBE_CELL, NECK_R } from "./globo";
import { EGG, ML_ADULTO, RECIEN_NACIDO_M } from "../domain/pulpo";
import { DORMIDO_BOLA, ENVOLTURA, ENVOLTURA_CHORRO, hondo, inclinacion } from "../domain/pulpo-miembro";
import { LOMO, asomaHasta, asomarse, grosorEn, tamanoAnaconda } from "../domain/anaconda";

/**
 * T39 (Berón 2026-12-09, D25: «lo más importante es que el pulpo adulto pueda entrar entero y también la cabeza de la
 * anaconda»; «ahora el pulpo tiene partes fuera del agua cuando baja al mar») and T40 (D29: «vuelve a cuando era una
 * esfera… solo pedí duplicar su ancho»): the globe, a sphere of 560 m, holds the grown octopus asleep and curled, lets
 * it up and down its nozzle and out to the sea with nothing of it out of the water, and has room for the anaconda's head,
 * level, in its middle. With the real sizes of the scene (the grown octopus' mantle, ~161 m).
 */
const U = ML_ADULTO;
/** In the water: the sea (under its surface) or a cell of the globe. */
const wet = (x: number, y: number, z: number): boolean =>
  y <= WATER_Y || GLOBE.layers.some((l) => l.y0 <= y && l.y1 > y && l.cells.has(`${Math.floor(x / GLOBE_CELL)},${Math.floor(z / GLOBE_CELL)}`));
/** Points of a ring of radius r round (x, y, z), level. */
const anillo = (x: number, y: number, z: number, r: number, n = 24) => Array.from({ length: n }, (_, k) => [x + r * Math.cos((2 * Math.PI * k) / n), y, z + r * Math.sin((2 * Math.PI * k) / n)] as const);

/** The octopus upright (pitch 0), its mouth at (x, y, z): every band of its body, ring by ring every 4 m. */
function cuerpoDePie(x: number, y: number, z: number, bandas = ENVOLTURA): (readonly [number, number, number])[] {
  const out: (readonly [number, number, number])[] = [];
  for (const b of bandas) for (let h = b.desde * U; h <= b.hasta * U; h += 4) out.push([x, y + h, z], ...anillo(x, y + h, z, b.r * U));
  return out;
}
/** The octopus by jet, its mouth at p, pitched `pitch` (0 upright … π/2 level) towards yaw `yaw`: its axis and girth, every 8 m. */
function cuerpoChorro(p: { x: number; y: number; z: number }, pitch: number, yaw: number): (readonly [number, number, number])[] {
  // Its axis, mantle-wards: up turned by the pitch towards the yaw.
  const ax = [Math.sin(pitch) * Math.cos(yaw), Math.cos(pitch), Math.sin(pitch) * Math.sin(yaw)];
  const out: (readonly [number, number, number])[] = [];
  for (let s = -ENVOLTURA_CHORRO.detras * U; s <= ENVOLTURA_CHORRO.delante * U; s += 8) {
    const c = [p.x + ax[0]! * s, p.y + ax[1]! * s, p.z + ax[2]! * s];
    // Its girth, as a sphere round each point of its axis (the highest point is what may break the surface).
    const r = ENVOLTURA_CHORRO.r * U;
    out.push([c[0]!, c[1]! + r, c[2]!], [c[0]! + r, c[1]!, c[2]!], [c[0]! - r, c[1]!, c[2]!], [c[0]!, c[1]!, c[2]! + r], [c[0]!, c[1]!, c[2]! - r], [c[0]!, c[1]! - r, c[2]!]);
  }
  return out;
}
const fuera = (pts: readonly (readonly [number, number, number])[]) => pts.filter(([x, y, z]) => !wet(x, y, z));

describe("el globo esfera: el pulpo adulto dormido, enroscado, y la cabeza de la anaconda (T39, T40: D25–D29)", () => {
  it("con los tamaños reales del juego: el pulpo adulto mide ~161 m de manto, ~690 m a chorro y ~230 m de ancho dormido (~270 al enroscarse)", () => {
    expect(U).toBeGreaterThan(155);
    expect((ENVOLTURA_CHORRO.delante + ENVOLTURA_CHORRO.detras) * U).toBeGreaterThan(690);
    expect(2 * Math.max(...ENVOLTURA.map((b) => b.r)) * U).toBeGreaterThan(265);
  });

  it("duerme entero dentro, en el eje, enroscado (~340 m de alto y ~230 de ancho en una esfera de 560): también al enroscarse, con los brazos aún en la boquilla", () => {
    const pts = cuerpoDePie(GLOBE.x, GLOBE.duermeY, GLOBE.z);
    expect(fuera(pts).slice(0, 3).map(([x, y, z]) => [Math.round(Math.hypot(x - GLOBE.x, z - GLOBE.z)), Math.round(y - GLOBE.centroY)])).toEqual([]);
    const alto = (DORMIDO_BOLA.hasta - DORMIDO_BOLA.desde) * U;
    const ancho = 2 * DORMIDO_BOLA.r * U;
    expect(alto).toBeLessThan(345);
    expect(ancho).toBeLessThan(235);
    expect(2 * ESFERA.r).toBe(560);
    // Curled, its ball (its lowest coil … the top of its mantle) is inside the sphere's height, with room (the figure
    // itself, vertex by vertex, in adapters/three/s1-pulpo.test.ts).
    expect(GLOBE.duermeY + DORMIDO_BOLA.hasta * U).toBeLessThan(GLOBE.topY - 20);
    expect(GLOBE.duermeY + DORMIDO_BOLA.desde * U).toBeGreaterThan(GLOBE.centroY - ESFERA.r + 100);
  });

  it("la boquilla es más ancha que él a chorro y que el cuello de la anaconda: sube y baja sin estrujarse", () => {
    expect(GLOBE.neckWide / 2).toBeGreaterThan(ENVOLTURA_CHORRO.r * U + GLOBE_CELL / 2);
    expect(NECK_R).toBeGreaterThan(ENVOLTURA_CHORRO.r * U);
  });

  it("sube y baja entero por el eje, de pie, desde lo hondo bajo la boquilla hasta su cama: nunca fuera del agua", () => {
    const abajo = hondo(U, WATER_Y);
    for (let y = abajo; y <= GLOBE.duermeY; y += 8) {
      const pts = cuerpoDePie(GLOBE.x, y, GLOBE.z, [{ desde: -ENVOLTURA_CHORRO.detras, hasta: ENVOLTURA_CHORRO.delante, r: ENVOLTURA_CHORRO.r }]);
      expect(fuera(pts).slice(0, 3), String(y)).toEqual([]);
    }
  });

  it("abajo gira hacia donde va sin asomar nada, y nada hasta el mar abierto (donde flota bajo la superficie) sin asomar", () => {
    const abajo = { x: GLOBE.x, y: hondo(U, WATER_Y), z: GLOBE.z };
    for (let pitch = 0; pitch <= Math.PI / 2 + 1e-9; pitch += Math.PI / 16)
      for (let yaw = 0; yaw < Math.PI * 2; yaw += Math.PI / 4) expect(fuera(cuerpoChorro(abajo, pitch, yaw)).slice(0, 2), `${pitch} ${yaw}`).toEqual([]);
    // Out to where it hovers (its mantle just under the surface), in every direction.
    const flota = WATER_Y - 1.45 * U;
    for (let yaw = 0; yaw < Math.PI * 2; yaw += Math.PI / 6) {
      const to = { x: GLOBE.x + 400 * Math.cos(yaw), y: flota, z: GLOBE.z + 400 * Math.sin(yaw) };
      const pitch = inclinacion(to.x - abajo.x, to.y - abajo.y, to.z - abajo.z);
      for (let t = 0; t <= 1; t += 0.1) {
        const p = { x: abajo.x + (to.x - abajo.x) * t, y: abajo.y + (to.y - abajo.y) * t, z: abajo.z + (to.z - abajo.z) * t };
        expect(fuera(cuerpoChorro(p, pitch, yaw)).slice(0, 2), `${yaw} ${t}`).toEqual([]);
      }
    }
    expect(flota + ENVOLTURA_CHORRO.delante * U).toBeLessThan(WATER_Y);
  });

  it("el huevo de pulpo cuelga dentro, en el centro, solo (T40: nunca a la vez que el pulpo ni que la anaconda)", () => {
    const h = GLOBE.huevo;
    const A = (RECIEN_NACIDO_M * EGG.length) / 2;
    const B = (RECIEN_NACIDO_M * EGG.width) / 2;
    const pts: (readonly [number, number, number])[] = [];
    for (let y = -A; y <= A + 0.17 * RECIEN_NACIDO_M; y += 4) pts.push(...anillo(h.x, h.y + y, h.z, B * Math.sqrt(Math.max(0, 1 - (Math.min(A, Math.abs(y)) / A) ** 2))));
    expect(fuera(pts).slice(0, 3)).toEqual([]);
    expect(Math.hypot(h.x - GLOBE.x, h.z - GLOBE.z)).toBeLessThan(1);
    // Egg and curled octopus together would not fit: the rule (domain/anaconda.ts puedeEntrar) keeps them apart.
    expect(2 * A + 0.17 * RECIEN_NACIDO_M + (DORMIDO_BOLA.hasta - DORMIDO_BOLA.desde) * U).toBeGreaterThan(2 * ESFERA.r);
  });

  it("la anaconda (a la escala del cerdo, D85) sube el cuello por la boquilla y asoma la cabeza a nivel en el centro, sin salirse del agua", () => {
    const esc = ESCALA_EMBLEMA;
    const t = tamanoAnaconda(esc);
    const y = WATER_Y + LOMO;
    const a = Math.atan2(GLOBE.z, GLOBE.x) + 0.3;
    const camino = asomarse(a, { x: 0, z: 0, r: 318 }, GLOBE, y, GLOBE.centroY, t.cabezaLargo, 2);
    // What of her is over the sea fits through the nozzle (her girth there is less than its width); at the emblem
    // scale (D85) all of her does, and her whole body is shorter than the way up, so she leaves her ring to rise.
    const dentro = camino.filter((p) => p.y > WATER_Y);
    expect(asomaHasta(GLOBE.neckWide, esc)).toBeGreaterThanOrEqual(Math.min(t.largo, dentro.length * 2));
    // Every bit of her over the sea is in the globe's water: her head in the middle and her neck down the nozzle.
    let s = 0;
    for (let i = camino.length - 1; i > 0; i--) {
      const p = camino[i]!;
      s += 2;
      if (p.y <= WATER_Y + 1) break;
      const r = (grosorEn(s / t.largo) * t.grosor) / 2;
      // Her back's line, her body under it (level) or round it (upright): a ring and the point under it.
      expect(fuera([...anillo(p.x, p.y - r, p.z, r, 12), [p.x, p.y - 2 * r, p.z]]).slice(0, 2), `${Math.round(p.y)} r ${Math.round(r)}`).toEqual([]);
    }
    expect(camino[camino.length - 1]!.y).toBeCloseTo(GLOBE.centroY, 0);
  });
});
