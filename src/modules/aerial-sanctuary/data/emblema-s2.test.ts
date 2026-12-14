import { describe, expect, it } from "vitest";
import { CRIADERO_LIMULO_AREA, CRIADERO_LIMULO_POINT, lugaresS2 } from "./emblema-s2";
import { CRIADERO, SALIDA_LIMULO, criaderoLimulo, etapasDelCriadero, salidaLimulo } from "./criadero-limulo";
import { ENTRADA_S2, PASO_ARRIBA } from "./fondo-marino";
import { NACIDAS_LIMULO, adultoLimulo } from "../domain/limulo";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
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

  it("el kraken (T103, D134; T115 pulpo): tan largo como la anaconda del 1, agarrado a la mitad de arriba de la esfera", () => {
    expect(TALLA_KRAKEN.total).toBeCloseTo(ANACONDA_JUEGO.largo, 6);
    expect(S.esfera).toEqual({ ...E.centre, r: E.r });
    expect(S.kraken.manto.c.y).toBeGreaterThan(E.centre.y + E.r / 2);
    expect(S.kraken.boca.y).toBeGreaterThan(E.centre.y + E.r / 2);
  });

  it("no atraviesa nada: ni los pisos, ni el Sol y los planetas, ni las compuertas, ni la esclusa de arriba, en ningún giro", () => {
    const L = buildLayout(1);
    const obst = obstaculosVuelo(L);
    const arriba = dondeCompuerta({ ...E.centre, r: E.r }, compuerta("compuerta-arriba")!);
    const planta = dondeCompuerta({ ...E.centre, r: E.r }, compuerta("compuerta-planta")!);
    const tuneles = L.areas.filter((a) => /compuerta-.*:tunel$|^planta-nuclear:compuerta$/.test(a.id));
    for (const [yaw, t] of [[0, 0], [0.9, 4], [2.2, 9], [3.7, 23], [5.1, 51]] as const) {
      const K = krakenEnNave(S.esfera, yaw, t, 1);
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
      // Its head and mantle, over the planets and inside.
      for (const e of [K.manto, K.cabeza])
        for (const s of [-1, 1])
          for (const a of [0, 1, 2]) {
            const p = { x: e.c.x + e.ejes[a]!.x * e.semi[a]! * s, y: e.c.y + e.ejes[a]!.y * e.semi[a]! * s, z: e.c.z + e.ejes[a]!.z * e.semi[a]! * s };
            expect(d3(p, E.centre)).toBeLessThan(E.r);
            expect(libreDelSistemaSolar(p, 0)).toBe(true);
            for (const g of [arriba, planta]) expect(d3(p, g)).toBeGreaterThan(40);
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

  it("T111 (D145): el mirador de la cuna, cerca del huevo (1,55 m), para que se vea grande", () => {
    expect(d3(MIRADOR_CUNA, CUNA_S2.c)).toBeLessThan(10);
    expect(d3(MIRADOR_CUNA, CUNA_S2.c)).toBeGreaterThan(4);
  });

  it("T111 (D145): al nacer crece fuera del agujero negro, en su criadero del fondo de la nave, libre de todo", () => {
    const L = buildLayout(1);
    const c = criaderoLimulo(L);
    const enCria = etapasDelCriadero(c);
    // At least the larva and its first years fit; the adult when the ship is big enough (T110).
    expect(enCria[0]).toBe(NACIDAS_LIMULO[0]);
    expect(enCria.length).toBeGreaterThan(8);
    const mayor = enCria[enCria.length - 1]!.real * ESCALA_EMBLEMA;
    expect(mayor / 2).toBeLessThanOrEqual(c.r);
    expect(d3(c.c, E.centre)).toBeLessThan(E.r);
    expect(c.c.y).toBeLessThan(E.centre.y - E.r / 3);
    expect(d3(c.c, AGUJERO_NEGRO.centro)).toBeGreaterThan(AGUJERO_NEGRO.alcance + c.r);
    for (const o of obstaculosVuelo(L)) expect(d3(c.c, o.c), o.id).toBeGreaterThan(o.r + c.r);
    for (const t of L.hollow.trees) expect(Math.hypot(c.c.x - t.x, c.c.z - t.z), t.def.id).toBeGreaterThan(CRIADERO.tronco + c.r);
    expect(libreDelSistemaSolar(c.c, c.r)).toBe(true);
    // Its way from the black hole: a straight swim, clear of the trees and the floors.
    for (let f = 0; f <= 1; f += 0.02) {
      const p = { x: CUNA_S2.c.x + (c.c.x - CUNA_S2.c.x) * f, y: CUNA_S2.c.y + (c.c.y - CUNA_S2.c.y) * f, z: CUNA_S2.c.z + (c.c.z - CUNA_S2.c.z) * f };
      expect(d3(p, E.centre)).toBeLessThan(E.r);
      for (const t of L.hollow.trees) expect(Math.hypot(p.x - t.x, p.z - t.z)).toBeGreaterThan(CRIADERO.tronco + 3);
      for (const o of obstaculosVuelo(L)) if (o.id !== "agujero-negro") expect(d3(p, o.c)).toBeGreaterThan(o.r);
    }
    console.info(`criadero: polar ${c.polar}°, r ${Math.round(c.r)} m; crece hasta ${enCria[enCria.length - 1]!.id} (${Math.round(mayor)} m; el adulto, ${Math.round(adultoLimulo())} m)`);
  });
});

describe("T120 (D158): el cangrejo crecido se va por un camino libre hasta la compuerta de arriba, a la vista", () => {
  const L = buildLayout(1);
  const cr = criaderoLimulo(L);
  const sal = salidaLimulo(L, cr);
  const w = sal.camino;
  const muestras = (desde: number, hasta: number) => {
    const out: { x: number; y: number; z: number }[] = [];
    for (let i = desde + 1; i < hasta; i++) {
      const a = w[i - 1]!;
      const b = w[i]!;
      const n = Math.max(1, Math.ceil(d3(a, b) / 15));
      for (let k = 0; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
    }
    return out;
  };
  const adulto = adultoLimulo();
  const mitad = (PASO_ARRIBA.anchoParte * adulto) / 2;
  it("sale de su criadero y acaba dentro del pozo de la compuerta, más allá de la pared", () => {
    expect(d3(w[0]!, cr.suelo)).toBeLessThan(5);
    const fin = w[w.length - 1]!;
    expect(d3(fin, E.centre)).toBeGreaterThan(E.r + adulto / 2);
    expect(sal.r).toBeGreaterThanOrEqual(mitad + SALIDA_LIMULO.margen - 1e-6);
  });
  it("libre de todo, con su medio ancho y su margen alrededor: pisos, burbujas, agujero negro, troncos, Sol y planetas, la pared", () => {
    // Desde que se despega de la pared (su segundo punto) hasta la boca de la compuerta (el penúltimo).
    for (const p of muestras(1, w.length - 1)) {
      expect(d3(p, E.centre)).toBeLessThanOrEqual(E.r - sal.r + 1e-6);
      expect(d3(p, AGUJERO_NEGRO.centro)).toBeGreaterThan(AGUJERO_NEGRO.alcance + mitad);
      for (const o of obstaculosVuelo(L)) expect(d3(p, o.c), o.id).toBeGreaterThan(o.r + mitad);
      for (const t of L.hollow.trees) expect(Math.hypot(p.x - t.x, p.z - t.z), t.def.id).toBeGreaterThan(CRIADERO.tronco + mitad);
      expect(libreDelSistemaSolar(p, mitad)).toBe(true);
    }
  });
  it("libre del kraken, ronde por donde ronde (pase por donde pase, en cualquier momento)", () => {
    const ps = muestras(0, w.length).filter((_, i) => i % 3 === 0);
    for (const yaw of [0, 1, 2.2, Math.PI, 4.4, 5.5])
      for (const t of [0, 47]) {
        const K = krakenEnNave(S.esfera, yaw, t, 1);
        for (const p of ps) expect(distanciaAlKraken(p, K), `yaw ${yaw}`).toBeGreaterThan(mitad);
      }
  });
  it("entra por la compuerta (agrandada para él, T110): su último tramo sube por el eje del pozo", () => {
    const g = compuerta("compuerta-arriba")!;
    const boca = dondeCompuerta({ ...E.centre, r: E.r }, g);
    const a = w[w.length - 2]!;
    const b = w[w.length - 1]!;
    for (const p of [a, b]) expect(Math.hypot(p.x - boca.x, p.z - boca.z) + mitad).toBeLessThan(ENTRADA_S2.pozoR);
    expect(sal.pozo).toBeGreaterThan(0.5);
    expect(sal.pozo).toBeLessThan(1);
  });
});

describe("T120 (D158): el criadero del cangrejo, en el Mapa", () => {
  it("su área abarca el criadero y su mirador está en el agua, fuera de las burbujas, mirándolo de cerca", () => {
    const L = buildLayout(1);
    const cr = criaderoLimulo(L);
    const a = L.areas.find((q) => q.id === CRIADERO_LIMULO_AREA)!;
    expect(a).toBeDefined();
    expect(d3(a.centre, cr.c)).toBeLessThan(1);
    const p = L.graph.points.find((q) => q.id === CRIADERO_LIMULO_POINT)!;
    expect(a.point).toBe(p.id);
    expect(d3(p, E.centre)).toBeLessThan(E.r - 20);
    for (const o of obstaculosVuelo(L)) expect(d3(p, o.c), o.id).toBeGreaterThan(o.r);
    expect(libreDelSistemaSolar(p, 5)).toBe(true);
    expect(d3(p, cr.suelo)).toBeLessThan(cr.r * 3);
  });
});
