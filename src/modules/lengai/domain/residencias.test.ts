import { describe, expect, it } from "vitest";
import { CAMAS_RESIDENCIAS, PLANO_RESIDENCIAS } from "../data/residencias-plano";
import { Caminos } from "./caminos";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "./escuela";
import { HOGARES_LENGAI } from "./hogares";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_RESIDENCIAS as E, SILLAS_COMEDOR, SITIOS_RESIDENCIAS } from "./residencias";
import { MADRIGUERA, TERMITEROS, acacias, llano, lugar, roca, suelo, uCharca } from "./terreno";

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
const caracol = (id: string) => PLANO_RESIDENCIAS.caracoles.find((c) => c.id === id)!;
function sube(id: string, y0: number): ReturnType<typeof anda> {
  const c = caracol(id);
  const r = (c.r0 + c.r1) / 2;
  const v = c.vueltas - 0.01;
  const n = Math.round(v * 60);
  const en = (i: number): P2 => {
    const a = c.fin - 0.02 - v * Math.PI * 2 * (1 - i / n);
    return [c.bx + Math.cos(a) * r, c.by + Math.sin(a) * r];
  };
  return anda(en(0), y0, ...Array.from({ length: n }, (_, i) => en(i + 1)));
}
const sal = (id: string, f: { bx: number; by: number; y: number }) => {
  const c = caracol(id);
  const p = PLANO_RESIDENCIAS.pisos.find((q) => q.id === id)!;
  const d = Math.hypot(f.bx - p.bx, f.by - p.by);
  // The stair tower's flights (A01's first two): off by the landing bridge onto the deck.
  if (Math.hypot(c.bx - p.bx, c.by - p.by) > 1) return anda([f.bx, f.by], f.y, [p.bx + ((f.bx - p.bx) / d) * (p.r - 2), p.by + ((f.by - p.by) / d) * (p.r - 2)]);
  const a = c.fin + 0.05;
  return anda([f.bx, f.by], f.y, [c.bx + Math.cos(a) * ((c.r0 + c.r1) / 2), c.by + Math.sin(a) * ((c.r0 + c.r1) / 2)]);
};
const DECKS = PLANO_RESIDENCIAS.pisos.filter((p) => /^A0\d-N\d$/.test(p.id));
const VIVIENDAS = PLANO_RESIDENCIAS.pisos.filter((p) => /^V\d\d$/.test(p.id));

describe("las Residencias Comunitarias de la sabana (SAB-004)", () => {
  it("tienen la planta de N2: tres árboles en fila (A01, A03 a 40 m y A02 a 68 m), ocho cubiertas y 18 viviendas", () => {
    const [a, b, c] = PLANO_RESIDENCIAS.troncos;
    expect(Math.hypot(a![0] - b![0], a![1] - b![1])).toBeCloseTo(68.0, 1);
    expect(Math.hypot(a![0] - c![0], a![1] - c![1])).toBeCloseTo(40.1, 1);
    expect(Math.hypot(b![0] - c![0], b![1] - c![1])).toBeCloseTo(28.3, 1);
    expect(DECKS.length).toBe(8);
    expect(DECKS.map((p) => Math.round(p.z)).sort((x, y) => x - y)).toEqual([11, 12, 15, 19, 22, 29, 30, 36]);
    expect(VIVIENDAS.length).toBe(18);
    // S04: 64 places, 1/3/4/2 by type; and the dining hall seats everyone who lives here.
    expect(CAMAS_RESIDENCIAS.length).toBe(64);
    expect(SILLAS_COMEDOR.length).toBeGreaterThanOrEqual(17);
  });

  // N2 (Berón 2026-12-22: la lámina manda sobre medidas y reglas) dibuja la pasarela baja a unos 10 m: por debajo quedan
  // ≥ 9,5 m libres (antes, ≥ 15 m): se queda así mientras Berón no la suba; la fauna grande la rodea (hogares.test.ts).
  it("no molestan a la flora ni a la fauna: ≥ 9,5 m libres debajo de cada cubierta, lejos de los hogares y de los otros edificios", () => {
    const { en, llano: ll } = E.sitio;
    for (const p of PLANO_RESIDENCIAS.pisos) expect(p.z - 1.0, p.id).toBeGreaterThanOrEqual(9.5);
    for (const t of acacias()) expect(E.ocupa(t.x, t.z, t.copa)).toBe(false);
    for (const h of HOGARES_LENGAI) expect(Math.hypot(h.x - en.x, h.z - en.z), h.especie).toBeGreaterThan(ll.r + h.areaM);
    for (const t of TERMITEROS) expect(Math.hypot(t.x - en.x, t.z - en.z), t.id).toBeGreaterThan(ll.funde);
    expect(Math.hypot(MADRIGUERA.x - en.x, MADRIGUERA.z - en.z)).toBeGreaterThan(ll.r + MADRIGUERA.r);
    for (const o of [EDIFICIO_CENTRO, EDIFICIO_ESCUELA, EDIFICIO_MATRIZ]) expect(Math.hypot(o.sitio.en.x - en.x, o.sitio.en.z - en.z), o.sitio.en.x.toString()).toBeGreaterThan(o.sitio.llano.funde + ll.r);
    for (let a = 0; a < 24; a++)
      for (const r of [0, 30, 60, 80, ll.r - 2]) {
        const x = en.x + Math.cos(a) * r;
        const z = en.z + Math.sin(a) * r;
        expect(Math.abs(llano(x, z))).toBeLessThan(1e-9);
        expect(roca(x, z)).toBeUndefined();
        expect(uCharca(x, z)).toBeGreaterThan(1.35);
      }
    const patio = E.aEscena(E.sitio.patio.bx, E.sitio.patio.by);
    expect(lugar(patio.x, patio.z)).toBe("claro");
  });

  it("se sube andando desde la llanura a cada cubierta, y se cruza a los otros árboles por los puentes", () => {
    const c0 = caracol("A01-N1");
    const a0 = c0.fin - c0.vueltas * Math.PI * 2 + 0.03;
    const rm = (c0.r0 + c0.r1) / 2;
    let f = anda([E.sitio.patio.bx, E.sitio.patio.by - 4], 0, [c0.bx + Math.cos(a0) * rm, c0.by + Math.sin(a0) * rm]);
    expect(f.parada, `al pie: ${donde(f)}`).toBe(false);
    for (const id of ["A01-N1", "A01-N2", "A01-N3", "A01-N4"]) {
      const c = caracol(id);
      f = sube(id, c.z0);
      expect(f.parada, `${id}: ${donde(f)}`).toBe(false);
      expect(f.y, id).toBeCloseTo(c.z1, 0);
      const g = sal(id, f);
      expect(g.parada, `${id}, al salir: ${donde(g)}`).toBe(false);
    }
    for (const p of PLANO_RESIDENCIAS.puentes) {
      const g = anda([p.p[0], p.p[1]], p.p[2], [p.q[0], p.q[1]]);
      expect(g.parada, `puente ${p.p.join(",")}: ${donde(g)}`).toBe(false);
    }
    for (const id of ["A02-N2", "A02-N3"]) {
      const c = caracol(id);
      const g = sube(id, c.z0);
      expect(g.parada, `${id}: ${donde(g)}`).toBe(false);
      const h = sal(id, g);
      expect(h.parada, `${id}, al salir: ${donde(h)}`).toBe(false);
    }
  });

  it("de cada cubierta se entra por su puerta a cada vivienda, y de ninguna cubierta ni balcón se cae", () => {
    const cam = new Caminos(E);
    for (const v of VIVIENDAS) {
      const camas = CAMAS_RESIDENCIAS.filter((c) => c.piso === v.id);
      for (const c of camas) expect(cam.ruta(cam.pie, { bx: c.ax, by: c.ay, z: v.z }), `${v.id}: sin camino a su cama`).toBeDefined();
    }
    for (const p of PLANO_RESIDENCIAS.pisos)
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const f = anda([p.bx + Math.cos(a) * (p.r - 1), p.by + Math.sin(a) * (p.r - 1)], p.z, [p.bx + Math.cos(a) * (p.r + 2), p.by + Math.sin(a) * (p.r + 2)]);
        expect(f.y, `${p.id} ${i}`).toBeGreaterThan(p.z - 2.5);
      }
  });

  it("cada sitio del Mapa está en un suelo donde cabe de pie y desde donde se puede andar", () => {
    for (const s of SITIOS_RESIDENCIAS) {
      const c = E.piso(s.x, s.z, s.y);
      expect(c, s.id).not.toBe("pared");
      expect((c as number | undefined) ?? suelo(s.x, s.z), s.id).toBeCloseTo(s.y, 0);
      const { bx, by } = E.aPlano(s.x, s.z);
      const libres = Array.from({ length: 16 }, (_, i) => anda([bx, by], s.y, [bx + Math.cos((i * Math.PI) / 8), by + Math.sin((i * Math.PI) / 8)])).filter((f) => !f.parada);
      expect(libres.length, s.id).toBeGreaterThan(4);
    }
  });
});
