import { describe, expect, it } from "vitest";
import { PLANO_MATRIZ } from "../data/matriz-plano";
import { EDIFICIO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "./escuela";
import { HOGARES_LENGAI } from "./hogares";
import { EDIFICIO_MATRIZ as E, SITIOS_MATRIZ } from "./matriz";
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
const piso = (id: string) => PLANO_MATRIZ.pisos.find((p) => p.id === id)!;
const caracol = (id: string) => PLANO_MATRIZ.caracoles.find((c) => c.id === id)!;
/** Up a winding stair round its middle line, all of it, from where it starts. */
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
/** From where a stair arrives, out onto its deck. */
const sal = (id: string, f: { bx: number; by: number; y: number }) => {
  const c = caracol(id);
  const a = c.fin + 0.05;
  return anda([f.bx, f.by], f.y, [c.bx + Math.cos(a) * ((c.r0 + c.r1) / 2), c.by + Math.sin(a) * ((c.r0 + c.r1) / 2)]);
};

describe("la Matriz Fundacional de la sabana", () => {
  it("mide lo que dicen sus cotas: 260 × 200 m y 180 m, con sus siete bandas de 46 a 160 m", () => {
    const zs = PLANO_MATRIZ.pisos.map((p) => p.z);
    expect(Math.min(...zs)).toBeCloseTo(46, 0);
    expect(Math.max(...zs)).toBeCloseTo(160, 0);
    const xs = PLANO_MATRIZ.pisos.flatMap((p) => [p.bx - p.r, p.bx + p.r]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(270);
    const [a, b, c] = PLANO_MATRIZ.troncos;
    expect(Math.hypot(a![0] - b![0], a![1] - b![1])).toBeCloseTo(90.1, 0);
    expect(Math.hypot(a![0] - c![0], a![1] - c![1])).toBeCloseTo(90.1, 0);
  });

  it("no molesta a la flora ni a la fauna: se pisa muy por encima de las acacias, lejos de los hogares y de los otros edificios", () => {
    const { en, llano: ll } = E.sitio;
    const alta = Math.max(...acacias().map((t) => t.alto));
    for (const p of PLANO_MATRIZ.pisos) expect(p.z - alta, p.id).toBeGreaterThan(20);
    for (const t of acacias()) expect(E.ocupa(t.x, t.z, t.copa)).toBe(false);
    for (const h of HOGARES_LENGAI) expect(Math.hypot(h.x - en.x, h.z - en.z), h.especie).toBeGreaterThan(ll.r + h.areaM);
    for (const t of TERMITEROS) expect(Math.hypot(t.x - en.x, t.z - en.z), t.id).toBeGreaterThan(ll.funde);
    expect(Math.hypot(MADRIGUERA.x - en.x, MADRIGUERA.z - en.z)).toBeGreaterThan(ll.r + MADRIGUERA.r);
    for (const o of [EDIFICIO_CENTRO, EDIFICIO_ESCUELA]) expect(Math.hypot(o.sitio.en.x - en.x, o.sitio.en.z - en.z)).toBeGreaterThan(o.sitio.llano.funde + ll.r);
    for (let a = 0; a < 24; a++)
      for (const r of [0, 40, 90, 130]) {
        const x = en.x + Math.cos(a) * r;
        const z = en.z + Math.sin(a) * r;
        expect(Math.abs(llano(x, z))).toBeLessThan(1e-9);
        expect(roca(x, z)).toBeUndefined();
        expect(uCharca(x, z)).toBeGreaterThan(1.35);
      }
    const patio = E.aEscena(E.sitio.patio.bx, E.sitio.patio.by);
    expect(lugar(patio.x, patio.z)).toBe("claro");
  });

  it("se sube andando desde la llanura a cada cubierta: caracoles, y los puentes cubiertos a los árboles de los lados", () => {
    // From the plain to the stair's foot, and up A's stairs one after another.
    let f = anda([-34, 10], 0, [-15.4, 2]);
    expect(f.parada, `al pie: ${donde(f)}`).toBe(false);
    for (const id of ["A-n1", "A-n4", "A-n6", "A-n7"]) {
      const c = caracol(id);
      f = sube(id, c.z0);
      expect(f.parada, `${id}: ${donde(f)}`).toBe(false);
      expect(f.y, id).toBeCloseTo(c.z1, 0);
      const s = sal(id, f);
      expect(s.parada, `${id}, al salir: ${donde(s)}`).toBe(false);
      expect(s.y, id).toBeCloseTo(piso(id).z, 1);
    }
    // Across the bridges, and up the side trees.
    for (const p of PLANO_MATRIZ.puentes) {
      const g = anda([p.p[0], p.p[1]], p.p[2], [p.q[0], p.q[1]]);
      expect(g.parada, `puente ${p.p.join(",")}: ${donde(g)}`).toBe(false);
    }
    for (const id of ["B-n2", "B-n3", "B-n4", "C-n2", "C-n3", "C-n4"]) {
      const c = caracol(id);
      const g = sube(id, c.z0);
      expect(g.parada, `${id}: ${donde(g)}`).toBe(false);
      expect(sal(id, g).parada, `${id}, al salir`).toBe(false);
    }
  });

  it("de ninguna cubierta se cae: la baranda para, salvo donde sale un puente", () => {
    for (const p of PLANO_MATRIZ.pisos)
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const f = anda([p.bx + Math.cos(a) * (p.r - 1), p.by + Math.sin(a) * (p.r - 1)], p.z, [p.bx + Math.cos(a) * (p.r + 2), p.by + Math.sin(a) * (p.r + 2)]);
        expect(f.y, `${p.id} ${i}`).toBeGreaterThan(p.z - 2.5);
      }
  });

  it("cada sitio del Mapa está en un suelo donde cabe de pie y desde donde se puede andar", () => {
    for (const s of SITIOS_MATRIZ) {
      const c = E.piso(s.x, s.z, s.y);
      expect(c, s.id).not.toBe("pared");
      expect((c as number | undefined) ?? suelo(s.x, s.z), s.id).toBeCloseTo(s.y, 0);
      const { bx, by } = E.aPlano(s.x, s.z);
      const libres = Array.from({ length: 16 }, (_, i) => anda([bx, by], s.y, [bx + Math.cos((i * Math.PI) / 8), by + Math.sin((i * Math.PI) / 8)])).filter((f) => !f.parada);
      expect(libres.length, s.id).toBeGreaterThan(4);
    }
  });
});
