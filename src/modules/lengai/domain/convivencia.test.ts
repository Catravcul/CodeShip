import { describe, expect, it } from "vitest";
import { PLANO_CONVIVENCIA } from "../data/convivencia-plano";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_CONVIVENCIA as E, SITIOS_CONVIVENCIA } from "./convivencia";
import { EDIFICIO_ESCUELA } from "./escuela";
import { HOGARES_LENGAI } from "./hogares";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_RESIDENCIAS } from "./residencias";
import { KOPJES, MADRIGUERA, TERMITEROS, acacias, llano, lugar, roca, suelo, uCharca } from "./terreno";

type P2 = readonly [number, number];
/** Walks from a point towards others of the model's plan as Paseo does (steps of 10 cm, up to 45 cm of rise). */
function anda(desde: P2, y0: number, ...hasta: P2[]): { bx: number; by: number; y: number; parada: boolean } {
  let [bx, by] = desde;
  let y = y0;
  for (const [tx, ty] of hasta) {
    const n = Math.max(1, Math.ceil(Math.hypot(tx - bx, ty - by) / 0.1));
    const dx = (tx - bx) / n;
    const dy = (ty - by) / n;
    for (let i = 0; i < n; i++) {
      const p = E.aEscena(bx + dx, by + dy);
      const c = E.piso(p.x, p.z, y);
      const g = c === "pared" ? undefined : (c ?? suelo(p.x, p.z));
      if (g === undefined || g - y > 0.45) return { bx, by, y, parada: true };
      bx += dx;
      by += dy;
      y = g;
    }
  }
  return { bx, by, y, parada: false };
}
const donde = (f: { bx: number; by: number; y: number }): string => `parada en ${f.bx.toFixed(1)}, ${f.by.toFixed(1)} a ${f.y.toFixed(1)}`;
const piso = (id: string) => PLANO_CONVIVENCIA.pisos.find((p) => p.id === id)!;

describe("el Centro de Convivencia de la sabana (SAB-005)", () => {
  it("tiene los tres árboles colosales y el árbol de agua, sus cubiertas sobre la fauna y sus tres tramos de escalera", () => {
    expect(PLANO_CONVIVENCIA.troncos.length).toBe(4);
    for (const p of PLANO_CONVIVENCIA.pisos) expect(p.z, p.id).toBeGreaterThan(10);
    expect(PLANO_CONVIVENCIA.sendas.length).toBe(3);
  });

  it("no molesta a la flora ni a la fauna: lejos de los hogares, de los kopjes y de los otros edificios", () => {
    const { en, llano: ll } = E.sitio;
    for (const t of acacias()) expect(E.ocupa(t.x, t.z, t.copa)).toBe(false);
    for (const h of HOGARES_LENGAI) expect(Math.hypot(h.x - en.x, h.z - en.z), h.especie).toBeGreaterThan(ll.r + h.areaM);
    for (const t of TERMITEROS) expect(Math.hypot(t.x - en.x, t.z - en.z), t.id).toBeGreaterThan(ll.funde);
    for (const k of KOPJES) expect(Math.hypot(k.x - en.x, k.z - en.z), k.id).toBeGreaterThan(ll.funde + k.r);
    expect(Math.hypot(MADRIGUERA.x - en.x, MADRIGUERA.z - en.z)).toBeGreaterThan(ll.r + MADRIGUERA.r);
    for (const o of [EDIFICIO_CENTRO, EDIFICIO_ESCUELA, EDIFICIO_MATRIZ, EDIFICIO_RESIDENCIAS])
      expect(Math.hypot(o.sitio.en.x - en.x, o.sitio.en.z - en.z), o.sitio.en.x.toString()).toBeGreaterThan(o.sitio.llano.funde + ll.r);
    for (let a = 0; a < 24; a++)
      for (const r of [0, 30, 60]) {
        const x = en.x + Math.cos(a) * r;
        const z = en.z + Math.sin(a) * r;
        expect(Math.abs(llano(x, z))).toBeLessThan(1e-9);
        expect(roca(x, z)).toBeUndefined();
        expect(uCharca(x, z)).toBeGreaterThan(1.35);
      }
    const patio = E.aEscena(E.sitio.patio.bx, E.sitio.patio.by);
    expect(lugar(patio.x, patio.z)).toBe("claro");
  });

  it("se sube andando desde el patio a la plaza, a la cubierta alta y al pabellón, y se va de la plaza al árbol oeste", () => {
    const [e1, e2, e3] = PLANO_CONVIVENCIA.sendas;
    if (!e1 || !e2 || !e3) throw new Error("faltan escaleras");
    type Senda = { readonly pts: readonly (readonly [number, number, number])[] };
    const pie = (s: Senda): P2 => [s.pts[0]![0], s.pts[0]![1]];
    const cima = (s: Senda): P2 => [s.pts[1]![0], s.pts[1]![1]];
    let f = anda([E.sitio.patio.bx, E.sitio.patio.by], 0, pie(e1), cima(e1));
    expect(f.parada, `escalera 1: ${donde(f)}`).toBe(false);
    expect(f.y).toBeCloseTo(piso("plaza").z, 1);
    f = anda(cima(e1), f.y, [-4, -2], pie(e2), cima(e2));
    expect(f.parada, `escalera 2: ${donde(f)}`).toBe(false);
    expect(f.y).toBeCloseTo(piso("centro-3").z, 1);
    f = anda(cima(e2), f.y, [-3.5, 12], [5, 14], [4.5, 22], [4, 25.5], [2, 28.4], [0, 28.7], pie(e3), cima(e3));
    expect(f.parada, `escalera 3: ${donde(f)}`).toBe(false);
    expect(f.y).toBeCloseTo(piso("centro-4").z, 1);
    const o = piso("oeste");
    f = anda(cima(e1), piso("plaza").z, [-12, 2], [-20, 6], [o.bx, o.by - 3]);
    expect(f.parada, `al oeste: ${donde(f)}`).toBe(false);
    expect(f.y).toBeCloseTo(o.z, 1);
  });

  it("cada sitio del Mapa está en un suelo donde cabe de pie y desde donde se puede andar", () => {
    for (const s of SITIOS_CONVIVENCIA) {
      const c = E.piso(s.x, s.z, s.y);
      expect(c, s.id).not.toBe("pared");
      expect((c as number | undefined) ?? suelo(s.x, s.z), s.id).toBeCloseTo(s.y, 0);
      const { bx, by } = E.aPlano(s.x, s.z);
      const libres = Array.from({ length: 16 }, (_, i) => anda([bx, by], s.y, [bx + Math.cos((i * Math.PI) / 8), by + Math.sin((i * Math.PI) / 8)])).filter((f) => !f.parada);
      expect(libres.length, s.id).toBeGreaterThan(4);
    }
  });
});
