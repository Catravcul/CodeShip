import { describe, expect, it } from "vitest";
import { ANILLO_ANACONDA, WATER_Y } from "./site";
import { CABEZA, GLOBE, GLOBE_CELL, NECK_R } from "./globo";
import { EGG, ML_ADULTO, RECIEN_NACIDO_M } from "../domain/pulpo";
import { ENVOLTURA, ENVOLTURA_CHORRO, hondo, inclinacion } from "../domain/pulpo-miembro";
import { asomaHasta, entrada, escalaAnaconda, grosorEn, tamanoAnaconda } from "../domain/anaconda";

/**
 * T39 (Berón 2026-12-09, D25: «lo más importante es que el pulpo adulto pueda entrar entero y también la cabeza de la
 * anaconda»; «ahora el pulpo tiene partes fuera del agua cuando baja al mar»): the globe, an octopus' head, holds the
 * grown octopus whole asleep, lets it up and down its nozzle and out to the sea with nothing of it out of the water, and
 * has room for the anaconda's head in its middle. With the real sizes of the scene (the grown octopus' mantle, ~161 m).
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

describe("el globo cabeza de pulpo: el pulpo adulto entero y la cabeza de la anaconda (T39, D25–D27)", () => {
  it("con los tamaños reales del juego: el pulpo adulto mide ~161 m de manto, ~690 m a chorro y ~425 m de ancho dormido", () => {
    expect(U).toBeGreaterThan(155);
    expect((ENVOLTURA_CHORRO.delante + ENVOLTURA_CHORRO.detras) * U).toBeGreaterThan(690);
    expect(2 * Math.max(...ENVOLTURA.map((b) => b.r)) * U).toBeGreaterThan(425);
  });

  it("duerme entero dentro, en el eje: los brazos enroscados en la cabeza del globo y el manto en su manto, también al acomodarse", () => {
    const pts = cuerpoDePie(GLOBE.x, GLOBE.duermeY, GLOBE.z);
    expect(fuera(pts).slice(0, 3)).toEqual([]);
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

  it("el huevo de pulpo cuelga dentro, junto al manto del pulpo dormido y por encima de sus brazos, sin tocarlo", () => {
    const h = GLOBE.huevo;
    const A = (RECIEN_NACIDO_M * EGG.length) / 2;
    const B = (RECIEN_NACIDO_M * EGG.width) / 2;
    const pts: (readonly [number, number, number])[] = [];
    for (let y = -A; y <= A + 0.17 * RECIEN_NACIDO_M; y += 4) pts.push(...anillo(h.x, h.y + y, h.z, B * Math.sqrt(Math.max(0, 1 - (Math.min(A, Math.abs(y)) / A) ** 2))));
    expect(fuera(pts).slice(0, 3)).toEqual([]);
    expect(Math.hypot(h.x - GLOBE.x, h.z - GLOBE.z) - B).toBeGreaterThan(0.47 * U);
    expect(h.y - A).toBeGreaterThan(GLOBE.duermeY - 1.2 * U);
  });

  it("la anaconda (su cabeza tan ancha como el manto de él o más) sube la cabeza hasta el centro del globo por la boquilla, sin salirse", () => {
    const esc = escalaAnaconda(0.6 * U);
    const t = tamanoAnaconda(esc);
    const y = WATER_Y - 0.15 * t.grosor;
    const a = Math.atan2(GLOBE.z - ANILLO_ANACONDA.z, GLOBE.x - ANILLO_ANACONDA.x);
    const camino = entrada(a, ANILLO_ANACONDA, GLOBE, y, GLOBE.centroY, 2, t.grosor * 0.5);
    // How far in she goes: all the way to the middle (her body is not thicker than the nozzle up to there).
    let largo = 0;
    for (let i = 1; i < camino.length; i++) largo += Math.hypot(camino[i]!.x - camino[i - 1]!.x, camino[i]!.y - camino[i - 1]!.y, camino[i]!.z - camino[i - 1]!.z);
    const dentro = camino.filter((p) => p.y > WATER_Y);
    expect(asomaHasta(GLOBE.neckWide, esc)).toBeGreaterThan(dentro.length * 2);
    // Every bit of her over the sea is in the globe's water: her head in the middle and her neck down the nozzle.
    let s = 0;
    for (let i = camino.length - 1; i > 0; i--) {
      const p = camino[i]!;
      s += 2;
      if (p.y <= WATER_Y + 1) break;
      const r = (grosorEn(s / t.largo) * t.grosor) / 2;
      expect(fuera(anillo(p.x, p.y, p.z, r, 12)).slice(0, 2), `${Math.round(p.y)} r ${Math.round(r)}`).toEqual([]);
    }
    expect(largo).toBeGreaterThan(GLOBE.centroY);
    expect(GLOBE.centroY).toBeGreaterThan(GLOBE.neckTop + t.cabezaLargo);
  });

  it("es una cabeza de pulpo, sin brazos: una cabeza ancha con dos ojos y el manto encima, más alto que ancho", () => {
    expect(CABEZA.manto.ry).toBeGreaterThan(CABEZA.cabeza.ry);
    expect(GLOBE.topY - GLOBE.neckTop).toBeGreaterThan(GLOBE.across);
  });
});
