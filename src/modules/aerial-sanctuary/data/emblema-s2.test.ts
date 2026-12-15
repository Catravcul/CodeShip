import { describe, expect, it } from "vitest";
import { lugaresS2 } from "./emblema-s2";
import { ESFERA } from "./esfera";
import { AGUJERO_NEGRO, NACIMIENTO_EMBLEMA_S2, libreDelSistemaSolar } from "./centro-galactico";
import { distanciaAlKraken, krakenEnRonda, ANACONDA_JUEGO, TALLA_KRAKEN } from "../domain/kraken";
import { rondaKraken } from "./ronda-kraken";

const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const E = ESFERA;
const S = lugaresS2();
const { cuna: CUNA_S2, miradorCuna: MIRADOR_CUNA, miradorKraken: MIRADOR_KRAKEN } = S;

describe("D129, D130 (T101): el emblema y el protector del 2 en la nave", () => {
  it("el cangrejo nace en el sitio limpio del agujero negro, y su mirador está dentro (se entra a verlo)", () => {
    expect(CUNA_S2.c).toEqual(AGUJERO_NEGRO.centro);
    expect(CUNA_S2.r).toBe(NACIMIENTO_EMBLEMA_S2.radio);
    expect(d3(MIRADOR_CUNA, CUNA_S2.c)).toBeLessThan(CUNA_S2.r);
  });

  it("el kraken (T103, D134; D164): tan largo como la anaconda del 1; su mirador, en el eje, libre de todo y lejos de su ronda (D166)", () => {
    expect(TALLA_KRAKEN.total).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(S.esfera).toEqual({ ...E.centre, r: E.r });
    expect(libreDelSistemaSolar(MIRADOR_KRAKEN, 10, 0)).toBe(true);
    expect(d3(MIRADOR_KRAKEN, E.centre)).toBeLessThan(E.r - 10);
    const R = rondaKraken();
    for (let s = 0; s < R.largo; s += 250) expect(distanciaAlKraken(MIRADOR_KRAKEN, krakenEnRonda(R, s, s / 8, 1))).toBeGreaterThan(60);
  });

  it("T111 (D145): el mirador de la cuna, cerca del huevo (1,55 m), para que se vea grande", () => {
    expect(d3(MIRADOR_CUNA, CUNA_S2.c)).toBeLessThan(10);
    expect(d3(MIRADOR_CUNA, CUNA_S2.c)).toBeGreaterThan(4);
  });
});
