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
  it("mide lo que mide en la imagen original (Berón: «las medidas son orientativas, lo importante es que en la captura se vean iguales»)", () => {
    const zs = PLANO_MATRIZ.pisos.filter((p) => !p.id.endsWith("-galeria")).map((p) => p.z);
    expect(Math.min(...zs)).toBeCloseTo(50, 0);
    expect(Math.max(...zs)).toBeCloseTo(121, 0);
    expect(piso("A-n1").z).toBeCloseTo(60, 0);
    expect(piso("A-n4").z).toBeCloseTo(83, 0);
    expect(piso("A-n4").r * 2).toBe(72);
    for (const p of PLANO_MATRIZ.puentes) for (const z of [p.p[2], p.q[2]]) if (z < 70) expect(z).toBeGreaterThanOrEqual(45);
    const xs = PLANO_MATRIZ.pisos.flatMap((p) => [p.bx - p.r, p.bx + p.r]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(300);
    const [a, b, c] = PLANO_MATRIZ.troncos;
    expect(Math.hypot(a![0] - b![0], a![1] - b![1])).toBeCloseTo(114, 0);
    expect(Math.hypot(a![0] - c![0], a![1] - c![1])).toBeCloseTo(114, 0);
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

  it("se sube andando desde la llanura a cada cubierta: caracoles, la puerta de A, los puentes y las cápsulas", () => {
    const rm = (id: string) => (caracol(id).r0 + caracol(id).r1) / 2;
    const pie = (id: string, mas = 0): P2 => {
      const c = caracol(id);
      const a = c.fin - c.vueltas * Math.PI * 2 - 0.03 + mas;
      return [c.bx + Math.cos(a) * rm(id), c.by + Math.sin(a) * rm(id)];
    };
    const en = (id: string, r: number, grados: number): P2 => {
      const p = piso(id);
      return [p.bx + Math.cos((grados * Math.PI) / 180) * r, p.by + Math.sin((grados * Math.PI) / 180) * r];
    };
    /** Round a deck's middle at radius r from one angle to another (degrees), in steps. */
    const arco = (id: string, r: number, de: number, a: number): P2[] => Array.from({ length: 13 }, (_, i) => en(id, r, de + ((a - de) * i) / 12));
    type Paso = ReturnType<typeof anda>;
    const sigue = (id: string, f: Paso, ...pts: P2[]): Paso => {
      const g = anda([f.bx, f.by], f.y, ...pts);
      expect(g.parada, `${id}: ${donde(g)}`).toBe(false);
      return g;
    };
    const subeYsale = (id: string, f: Paso): Paso => {
      const c = caracol(id);
      f = sigue(`${id}, al pie`, f, pie(id));
      const g = sube(id, f.y + ((c.z1 - c.z0) * 0.01) / c.vueltas); // it starts a hundredth of a turn up
      expect(g.parada, `${id}: ${donde(g)}`).toBe(false);
      expect(g.y, id).toBeCloseTo(c.z1, 0);
      const s = sal(id, g);
      expect(s.parada, `${id}, al salir: ${donde(s)}`).toBe(false);
      expect(s.y, id).toBeCloseTo(piso(id).z, 1);
      return s;
    };
    // From the yard in through the gap in A's stems, up its hollow waist to the ring inside the vase, and on up to the hall.
    const hueco = (-18 * Math.PI) / 180; // the gap between its stems and roots where one goes in
    let f = anda([36, -23], 0, [Math.cos(hueco) * 26, Math.sin(hueco) * 26], [Math.cos(hueco) * 17, Math.sin(hueco) * 17], pie("A-n1", -0.1));
    expect(f.parada, `al pie: ${donde(f)}`).toBe(false);
    f = subeYsale("A-n1", f);
    const puerta = (306 * Math.PI) / 180;
    const arriba = ((caracol("A-n1").fin * 180) / Math.PI + 3) % 360;
    f = sigue("anillo", f, en("A-n1", 17, arriba), ...arco("A-n1", 17, arriba, 306), [Math.cos(puerta) * 7.6, Math.sin(puerta) * 7.6]);
    const hall = subeYsale("A-n4", f);
    // Up to the hall's gallery (S06's ring over the floor) by its own stair, between two of the pillars.
    const pieGal = ((Math.atan2(pie("A-n4-galeria")[1], pie("A-n4-galeria")[0]) * 180) / Math.PI + 360) % 360;
    const alHall = ((caracol("A-n4").fin * 180) / Math.PI + 3) % 360;
    subeYsale("A-n4-galeria", sigue("salón a la galería", hall, en("A-n4", 12, alHall), ...arco("A-n4", 12, alHall, alHall + ((((pieGal - alHall) % 360) + 360) % 360) - 360), en("A-n4", 12, pieGal)));
    /** From a pod's way in (its bridge, or its stair from below) round inside its arches to its gallery's stair, and up. */
    const galeriaDe = (id: string, g: Paso, desde: number, r = 11.6, porDelante = false) => {
      const c = caracol(`${id}-galeria`);
      const foot = (((c.fin - c.vueltas * Math.PI * 2) * 180) / Math.PI + 360) % 360;
      const corta = (de: number, a: number) => de + ((((a - de) % 360) + 540) % 360) - 180; // a, unwrapped the short way from de
      if (!porDelante) return subeYsale(`${id}-galeria`, sigue(`${id} a su galería`, g, en(id, r, desde), ...arco(id, r, desde, corta(desde, foot))));
      // Its stair from below comes out towards the back, under the gallery, where the rooms' wall closes the way round:
      // round the front of the room, the side its gallery leaves open.
      const [, , a0, a1] = (piso(`${id}-galeria`) as { corte: readonly [number, number, number, number] }).corte;
      const frente = corta(desde, (((a0 + a1) / 2) * 180) / Math.PI);
      return subeYsale(`${id}-galeria`, sigue(`${id} a su galería`, g, en(id, r, desde), ...arco(id, r, desde, frente), ...arco(id, r, frente, corta(frente, foot))));
    };
    // From the hall out through each door and over its bridge (to the pods beside it and to the landings of the high ones):
    // first straight out from where its stair arrives, then round the hall clear of the stair's well.
    const sale = (caracol("A-n4").fin * 180) / Math.PI + 3;
    for (const p of PLANO_MATRIZ.puentes.filter((q) => Math.abs(q.p[2] - piso("A-n4").z) < 0.5)) {
      const b = (Math.atan2(p.q[1], p.q[0]) * 180) / Math.PI;
      const hasta = ((((b - sale) % 360) + 360) % 360) - 360 + sale; // the way round that goes back from the stair
      const g = sigue(`puente ${b.toFixed(0)}`, hall, en("A-n4", 12, sale), ...arco("A-n4", 12, sale, hasta), en("A-n4", piso("A-n4").r - 3, b), [p.p[0], p.p[1]], [p.q[0], p.q[1]]);
      for (const id of ["A-biblioteca", "A-control"])
        if (Math.hypot(p.q[0] - caracol(id).bx, p.q[1] - caracol(id).by) < 5) {
          const s = subeYsale(id, g);
          galeriaDe(id, s, (Math.atan2(s.by - piso(id).by, s.bx - piso(id).bx) * 180) / Math.PI + 10, 6.5, true); // on past its well's railing
        }
      for (const id of ["A-oeste", "A-este"])
        if (Math.hypot(p.q[0] - piso(id).bx, p.q[1] - piso(id).by) < piso(id).r + 2) galeriaDe(id, g, (Math.atan2(p.q[1] - piso(id).by, p.q[0] - piso(id).bx) * 180) / Math.PI);
    }
    // Over the low bridges to B and C, round their landing, up into the hanging pod, and up its post to the greenhouse deck.
    for (const [t, pod] of [
      ["B", 118],
      ["C", 62],
    ] as const) {
      const n1 = piso(`${t}-n1`);
      const p = PLANO_MATRIZ.puentes.find((q) => Math.hypot(q.q[0] - n1.bx, q.q[1] - n1.by) < 20)!;
      let g = anda([p.p[0], p.p[1]], p.p[2], [p.q[0], p.q[1]]);
      expect(g.parada, `puente a ${t}: ${donde(g)}`).toBe(false);
      const llega = (Math.atan2(p.q[1] - n1.by, p.q[0] - n1.bx) * 180) / Math.PI;
      const c = caracol(`${t}-n2`);
      const a0 = ((c.fin - c.vueltas * Math.PI * 2) * 180) / Math.PI;
      const ida = ((((a0 - llega) % 360) + 540) % 360) - 180;
      g = sigue(`rellano ${t}`, g, ...arco(`${t}-n1`, 12.8, llega, llega + ida));
      g = subeYsale(`${t}-n2`, g);
      g = sigue(`cápsula ${t}`, g, en(`${t}-n2`, 6.5, pod - 20), ...arco(`${t}-n2`, 3.6, pod + 10, pod + 235)); // round its post to the stair's foot
      subeYsale(`${t}-n3`, g);
    }
  });

  it("de ninguna cubierta se cae: la baranda para, salvo donde sale un puente", () => {
    const enCorte = (p: (typeof PLANO_MATRIZ.pisos)[number], bx: number, by: number) => {
      if (!("corte" in p)) return false;
      const [r0, r1, a0, a1] = p.corte;
      const d = Math.hypot(bx - p.bx, by - p.by);
      const a = (((Math.atan2(by - p.by, bx - p.bx) - a0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return d > r0 - 1 && d < r1 + 1 && a < a1 - a0 + 0.2;
    };
    for (const p of PLANO_MATRIZ.pisos)
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const x = p.bx + Math.cos(a) * (p.r - 1);
        const y = p.by + Math.sin(a) * (p.r - 1);
        if (enCorte(p, x, y)) continue;
        const f = anda([x, y], p.z, [p.bx + Math.cos(a) * (p.r + 2), p.by + Math.sin(a) * (p.r + 2)]);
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

  it("se está dentro del árbol en sus cubiertas, puentes y escaleras y en el hueco del tronco de A, no fuera (Berón: el interior se carga al entrar)", () => {
    const en = (bx: number, by: number, y: number) => {
      const p = E.aEscena(bx, by);
      return E.dentro(p.x, p.z, y);
    };
    expect(en(36, -23, 0), "en el patio").toBe(false);
    expect(en(0, -125, 1.6), "junto al lago").toBe(false);
    expect(en(5, -5, 0), "en el hueco de A").toBe(true);
    expect(en(0, 16, 60.05), "en el anillo").toBe(true);
    expect(en(0, 16, 0), "bajo el anillo, en el hueco").toBe(true);
    expect(en(-60.5, 20, 85.05), "en los talleres").toBe(true);
    expect(en(-110, 30, 0), "al pie de B").toBe(false);
  });
});
