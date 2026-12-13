import { describe, expect, it } from "vitest";
import { lugaresS2 } from "./emblema-s2";
import { ESFERA } from "./esfera";
import { AGUJERO_NEGRO, NACIMIENTO_EMBLEMA_S2, libreDelSistemaSolar } from "./centro-galactico";
import { enRonda } from "../domain/kraken";

const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const E = ESFERA;
const S = lugaresS2();
const { cuna: CUNA_S2, escalaKraken: ESCALA_KRAKEN, kraken: KRAKEN_TALLA, miradorCuna: MIRADOR_CUNA, miradorKraken: MIRADOR_KRAKEN, rondaCuna: RONDA_CUNA, rondaNave: RONDA_NAVE, acecho: ACECHO_KRAKEN } = S;

describe("D129, D130 (T101): el emblema y el protector del 2 en la nave", () => {
  it("el cangrejo nace en el sitio limpio del agujero negro, y su mirador está dentro (se entra a verlo)", () => {
    expect(CUNA_S2.c).toEqual(AGUJERO_NEGRO.centro);
    expect(CUNA_S2.r).toBe(NACIMIENTO_EMBLEMA_S2.radio);
    expect(d3(MIRADOR_CUNA, CUNA_S2.c)).toBeLessThan(CUNA_S2.r);
  });

  it("el kraken, a la escala de la cuna (~×90): ~380 m, con ojos de ~24 m; cabe en la nave", () => {
    expect(ESCALA_KRAKEN).toBeCloseTo(90, 6);
    expect(KRAKEN_TALLA.total).toBeGreaterThan(300);
    expect(KRAKEN_TALLA.total).toBeLessThan(E.r);
    expect(KRAKEN_TALLA.ojo).toBeGreaterThan(20);
  });

  it("sus anillos y su acecho: dentro de la esfera, fuera del agujero negro (nunca entra en la cuna) y libres del sistema solar", () => {
    const medio = KRAKEN_TALLA.total / 2;
    for (const R of [RONDA_CUNA, RONDA_NAVE])
      for (let i = 0; i < 48; i++) {
        const p = enRonda(R, (i / 48) * ((2 * Math.PI * R.r) / 8), 0);
        // Its whole straight body, along the ring's tangent, inside the sphere.
        for (const s of [-1, 1]) {
          const q = { x: p.x + s * Math.sin(p.yaw) * medio, y: p.y, z: p.z + s * Math.cos(p.yaw) * medio };
          expect(d3(q, E.centre), `${R.r} ${i}`).toBeLessThan(E.r - KRAKEN_TALLA.corona / 2);
        }
        expect(d3(p, AGUJERO_NEGRO.centro)).toBeGreaterThan(AGUJERO_NEGRO.alcance + KRAKEN_TALLA.corona / 2);
        expect(libreDelSistemaSolar(p, medio), `${R.r} ${i}`).toBe(true);
      }
    expect(d3(ACECHO_KRAKEN, E.centre) + KRAKEN_TALLA.total / 2).toBeLessThan(E.r);
    expect(d3(ACECHO_KRAKEN, AGUJERO_NEGRO.centro)).toBeGreaterThan(AGUJERO_NEGRO.alcance + KRAKEN_TALLA.total / 2);
    expect(libreDelSistemaSolar(ACECHO_KRAKEN, KRAKEN_TALLA.total / 2)).toBe(true);
    expect(d3(MIRADOR_KRAKEN, E.centre)).toBeLessThan(E.r - 10);
  });
});
