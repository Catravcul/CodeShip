import { describe, expect, it } from "vitest";
import { lugaresS2 } from "./emblema-s2";
import { ESFERA } from "./esfera";
import { AGUJERO_NEGRO, NACIMIENTO_EMBLEMA_S2, libreDelSistemaSolar } from "./centro-galactico";
import { distanciaAlKraken, krakenEnNave, salidaCangrejo, ANACONDA_JUEGO, TALLA_KRAKEN } from "../domain/kraken";
import { buildLayout } from "./layout";
import { obstaculosVuelo } from "./montana";
import { compuerta, dondeCompuerta } from "./compuertas";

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

  it("el kraken (T103, D134): tan largo como la anaconda del 1, en la mitad de arriba de la esfera", () => {
    expect(TALLA_KRAKEN.total).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(S.esfera).toEqual({ ...E.centre, r: E.r });
    expect(S.kraken.lomo.y).toBeGreaterThan(E.centre.y + E.r / 2);
  });

  it("no atraviesa nada: ni los pisos, ni el Sol y los planetas, ni las compuertas, ni la esclusa de arriba, en ningún giro", () => {
    const L = buildLayout(1);
    const obst = obstaculosVuelo(L);
    const arriba = dondeCompuerta({ ...E.centre, r: E.r }, compuerta("compuerta-arriba")!);
    const planta = dondeCompuerta({ ...E.centre, r: E.r }, compuerta("compuerta-planta")!);
    const tuneles = L.areas.filter((a) => /compuerta-.*:tunel$|^planta-nuclear:compuerta$/.test(a.id));
    for (const yaw of [0, 0.9, 2.2, 3.7, 5.1]) {
      const K = krakenEnNave(S.esfera, yaw);
      for (const b of K.brazos)
        for (let i = 0; i + 1 < b.length; i++)
          for (const f of [0, 0.5]) {
            const p = { x: b[i]!.x + (b[i + 1]!.x - b[i]!.x) * f, y: b[i]!.y + (b[i + 1]!.y - b[i]!.y) * f, z: b[i]!.z + (b[i + 1]!.z - b[i]!.z) * f };
            const r = K.grosor[i]! / 2;
            expect(d3(p, E.centre) + r).toBeLessThan(E.r);
            expect(libreDelSistemaSolar(p, r), `${yaw} ${i}`).toBe(true);
            for (const o of obst) expect(d3(p, o.c), o.id).toBeGreaterThan(o.r + r);
            for (const g of [arriba, planta]) expect(d3(p, g)).toBeGreaterThan(r + 40);
            for (const t of tuneles) expect(p.y - r, t.id).toBeGreaterThan(t.centre.y + t.half.y + 20);
          }
      // The crab's way out (143 m long when it leaves) clears it and every ball with no door but the black hole's.
      const camino = salidaCangrejo(S.esfera, yaw, CUNA_S2.c, dondeCompuerta({ ...E.centre, r: E.r }, compuerta("compuerta-arriba")!, 40));
      for (let j = 1; j < camino.length; j++)
        for (let f = 0; f <= 1; f += 0.05) {
          const a = camino[j - 1]!;
          const c = camino[j]!;
          expect(distanciaAlKraken({ x: a.x + (c.x - a.x) * f, y: a.y + (c.y - a.y) * f, z: a.z + (c.z - a.z) * f }, K)).toBeGreaterThan(75);
        }
      expect(distanciaAlKraken(MIRADOR_KRAKEN, K)).toBeGreaterThan(60);
    }
    expect(libreDelSistemaSolar(MIRADOR_KRAKEN, 10)).toBe(true);
    expect(d3(MIRADOR_KRAKEN, E.centre)).toBeLessThan(E.r - 10);
  });
});
