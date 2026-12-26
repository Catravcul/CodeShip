import { describe, expect, it } from "vitest";
import { ESFERA } from "./esfera";
import { buildLayout } from "./layout";
import { obstaculosVuelo } from "./montana";
import { COMPUERTAS_S2, dondeCompuerta } from "./compuertas";
import { AGUJERO_NEGRO, CUERPOS, libreDelSistemaSolar } from "./centro-galactico";
import { MARGEN_RECIBE, RONDA_KRAKEN, guardaKraken, libreEnNave, recepcionKraken, rondaKraken } from "./ronda-kraken";
import { NAVE_KRAKEN, TALLA_KRAKEN, bolasKraken, distanciaAlKraken, krakenEnRonda, radioKraken } from "../domain/kraken";

const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const C = ESFERA.centre;
const R = rondaKraken();
const L = buildLayout(1);
const tuneles = L.areas.filter((a) => /compuerta-.*:tunel$|^planta-nuclear:compuerta$/.test(a.id));
/** Its body along a whole round: every 60 m, at its time there (it swims ~8 m/s) and still. */
const cuerpos = (() => {
  const out: { s: number; K: ReturnType<typeof krakenEnRonda> }[] = [];
  for (let s = 0; s < R.largo; s += 60) out.push({ s, K: krakenEnRonda(R, s, s / 8, s % 120 ? 1 : 0.12) });
  return out;
})();
/** Points along every arm piece (with its radius), its mantle and head as their balls' halves. */
const trozos = (K: ReturnType<typeof krakenEnRonda>) =>
  K.brazos.flatMap((b) => b.slice(0, -1).flatMap((p, i) => [0, 0.5].map((f) => ({ p: { x: p.x + (b[i + 1]!.x - p.x) * f, y: p.y + (b[i + 1]!.y - p.y) * f, z: p.z + (b[i + 1]!.z - p.z) * f }, r: K.grosor[i]! / 2 }))));

describe("D166 (T124): el kraken ronda toda la nave del 2", () => {
  it("su ronda, cerrada y mucho más larga que él (no se muerde la cola), por toda la nave: arriba y abajo del plano de los planetas", () => {
    expect(R.largo).toBeGreaterThan(4 * TALLA_KRAKEN.total);
    const ys = R.p.map((p) => p.y - C.y);
    expect(Math.max(...ys)).toBeGreaterThan(2000);
    expect(Math.min(...ys)).toBeLessThan(-2000);
    expect(RONDA_KRAKEN.source).toMatch(/nuestro/);
  });
  it("pasa cerca de todo lo que guarda: cada burbuja de pisos (los planetas y el Sol), las compuertas y la cuna del emblema", () => {
    const G = guardaKraken(tuneles);
    expect(G.map((g) => g.id)).toEqual(expect.arrayContaining([...CUERPOS.map((c) => c.id), ...COMPUERTAS_S2.map((g) => g.id), "cuna del emblema (agujero negro)"]));
    const cerca = TALLA_KRAKEN.total / 4;
    for (const g of G) {
      let d = Infinity;
      for (const { K } of cuerpos) for (const b of bolasKraken(K)) d = Math.min(d, d3(b, g.c) - b.r - g.r);
      expect(d, g.id).toBeLessThan(cerca);
    }
  }, 60_000);
  it("no atraviesa nada: la pared, el Sol y los planetas con sus pisos, el agujero negro, las compuertas y sus túneles ni el eje", () => {
    const obst = obstaculosVuelo(L);
    const puertas = COMPUERTAS_S2.map((g) => dondeCompuerta({ ...C, r: ESFERA.r }, g));
    let peor = { d: Infinity, que: "" };
    const nota = (d: number, que: string) => d < peor.d && (peor = { d, que });
    for (const { s, K } of cuerpos) {
      const ps = [...trozos(K), ...[K.manto, K.cabeza].map((e) => ({ p: e.c, r: Math.max(...e.semi) }))];
      for (const { p, r } of ps) {
        expect(libreEnNave(p, r, 30), `s ${s}`).toBe(true);
        for (const o of obst) nota(d3(p, o.c) - o.r - r, `${o.id} s ${s}`);
        for (const g of puertas) nota(d3(p, g) - r - 40, `compuerta s ${s}`);
        for (const t of tuneles) nota(d3(p, t.centre) - Math.hypot(t.half.x, t.half.y, t.half.z) - r, `${t.id} s ${s}`);
      }
    }
    expect(peor.d, peor.que).toBeGreaterThan(30);
  }, 60_000);
  it("nunca entra en la columna del eje (NAVE_KRAKEN), esté donde esté", () => {
    for (const { K } of cuerpos.filter((_, i) => i % 3 === 0))
      for (const b of bolasKraken(K)) if (b.y + b.r - C.y > NAVE_KRAKEN.suelo) expect(Math.hypot(b.x - C.x, b.z - C.z) - b.r).toBeGreaterThan(NAVE_KRAKEN.eje);
  }, 60_000);
  it("K2: recibe al cangrejo que nace junto al agujero negro; la larva nada hasta él en línea recta, libre de todo y sin tocarlo", () => {
    const r = recepcionKraken();
    expect(r.d, "junto a la cuna").toBeLessThan(TALLA_KRAKEN.total / 4);
    const K = krakenEnRonda(R, r.s, 0, 0.35);
    const a = AGUJERO_NEGRO.centro;
    const obst = obstaculosVuelo(L).filter((o) => o.id !== "agujero-negro");
    for (let f = 0; f <= 1; f += 0.01) {
      const p = { x: a.x + (r.cria.x - a.x) * f, y: a.y + (r.cria.y - a.y) * f, z: a.z + (r.cria.z - a.z) * f };
      expect(libreEnNave(p, 2, 0) || d3(p, a) < AGUJERO_NEGRO.alcance, `f ${f}`).toBe(true);
      for (const o of obst) expect(d3(p, o.c), o.id).toBeGreaterThan(o.r);
      expect(libreDelSistemaSolar(p, 2, 0)).toBe(true);
      expect(distanciaAlKraken(p, K), `f ${f}`).toBeGreaterThan(MARGEN_RECIBE - 1);
    }
    // Its swim: not far (the kraken comes to it).
    expect(d3(a, r.cria)).toBeLessThan(TALLA_KRAKEN.total);
  }, 60_000);
  it("su línea deja sitio a su cuerpo: cada punto de la ronda, a más de su radio de todo", () => {
    const rad = radioKraken();
    for (const p of R.p) expect(libreEnNave(p, rad), JSON.stringify({ x: p.x - C.x, y: p.y - C.y, z: p.z - C.z })).toBe(true);
  });
});
