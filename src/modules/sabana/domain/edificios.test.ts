import { describe, expect, it } from "vitest";
import { SALAS_INTERIORES, SALAS_INTERIOR_SAB002, SALAS_INTERIOR_SAB006 } from "@modules/lengai/domain/salas-interiores";
import { EDIFICIO_CONVIVENCIA } from "@modules/lengai/domain/convivencia";
import { EDIFICIO_MATRIZ } from "@modules/lengai/domain/matriz";
import { EDIFICIO_RESIDENCIAS } from "@modules/lengai/domain/residencias";
import { EMPLAZAMIENTOS } from "../data/sab-map";
import { EDIFICIOS_SABANA, EDIFICIOS_TRAIDOS, exteriorCerca, PLANO_SAB002, PLANO_SAB006, PUERTAS_SAB002, PUERTAS_SAB006, PUERTA_PLANO_SAB002, SITIO_SAB002, SITIO_SAB006, TRONCOS_SAB006, pisoSab002, pisoSab006, puertaEn, puertaPlanoSab006 } from "./edificios";
import { SALAS_SAB006 } from "@modules/lengai/data/sab006-salas";
import { PLANO_SAB002_MODELO } from "@modules/lengai/data/sab002-plano";
import { SALAS_SAB002 } from "@modules/lengai/data/sab002-salas";
import type { PisoPlano } from "@modules/lengai/domain/edificio-arbol";
import { altura } from "./relieve";

describe("SAB-002 en su sitio de la sabana", () => {
  it("está en el sector D2, hecho, y lejos de los demás edificios (solo un exterior pesado cerca)", () => {
    expect(SITIO_SAB002.sector).toBe("D2");
    expect(SITIO_SAB002.hecho).toBe(true);
    for (const e of EMPLAZAMIENTOS) if (e.id !== "SAB-002") expect(Math.hypot(e.x - SITIO_SAB002.x, e.z - SITIO_SAB002.z), e.id).toBeGreaterThan(900);
  });

  it("su puerta principal está fuera del pie de su rampa, en el suelo llano de su claro", () => {
    const p = PUERTAS_SAB002.find((q) => q.principal)!;
    const pie = PLANO_SAB002_MODELO.sendas.find((q) => q.id === "entrada")!.pts[0];
    const { bx, by } = PLANO_SAB002.aPlano(p.x, p.z);
    expect(Math.hypot(bx - pie[0], by - pie[1])).toBeLessThan(14);
    expect(Math.hypot(bx, by)).toBeGreaterThan(Math.hypot(pie[0], pie[1]));
    expect(Math.hypot(p.x - SITIO_SAB002.x, p.z - SITIO_SAB002.z)).toBeLessThan(SITIO_SAB002.claro);
    expect(Math.abs(altura(p.x, p.z) - altura(SITIO_SAB002.x, SITIO_SAB002.z))).toBeLessThan(0.05);
    expect(pisoSab002(p.x, p.z, 0)).toBeUndefined(); // the clearing's own ground
    expect(puertaEn(p.x, p.z, 0)).toBe(p);
  });

  it("cada sala cerrada tiene su puerta en su terraza, a su altura, y abre una sala que existe", () => {
    const salas = PUERTAS_SAB002.filter((q) => !q.principal);
    expect(salas.map((q) => q.sala)).toEqual(SALAS_INTERIOR_SAB002.map((s) => s.id));
    for (const p of salas) {
      // On the ring of deck outside the room's wall there is floor at the room's height.
      let pisa = 0;
      for (let a = 0; a < 16; a++) {
        const x = p.x + Math.cos(a * 0.3927) * (p.r - 1);
        const z = p.z + Math.sin(a * 0.3927) * (p.r - 1);
        const h = pisoSab002(x, z, p.y);
        if (typeof h === "number" && Math.abs(h - p.y) < 0.6) {
          pisa++;
          expect(puertaEn(x, z, h)?.sala, p.sala).toBe(p.sala);
        }
      }
      expect(pisa, p.sala).toBeGreaterThan(3);
      // Under it, on the ground, it is not offered.
      expect(puertaEn(p.x, p.z, 0)).toBeUndefined();
    }
  });

  it("se anda desde su puerta al pie de la rampa, a la recepción y a sus cinco salas, sin pisar el hueco del chorro", () => {
    // Every place she can walk to from the door (steps of 30 cm, up to 45 cm of rise, as Paseo), by plan cells and heights.
    const PASO = 0.3;
    const p = PUERTAS_SAB002.find((q) => q.principal)!;
    const p0 = PLANO_SAB002.aPlano(p.x, p.z);
    const visto = new Set<string>();
    const llega: [number, number, number][] = [];
    const cola: [number, number, number][] = [[Math.round(p0.bx / PASO), Math.round(p0.by / PASO), 0]];
    while (cola.length) {
      const [i, j, y] = cola.pop()!;
      const k = `${i},${j},${Math.round(y * 2)}`;
      if (visto.has(k)) continue;
      visto.add(k);
      llega.push([i * PASO, j * PASO, y]);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const bx = (i + di) * PASO;
        const by = (j + dj) * PASO;
        if (Math.hypot(bx, by) > 46) continue;
        const e = PLANO_SAB002.aEscena(bx, by);
        const c = PLANO_SAB002.piso(e.x, e.z, y);
        const g = c === "pared" ? undefined : (c ?? 0);
        if (g === undefined || g - y > 0.45 || y - g > 0.45) continue;
        cola.push([i + di, j + dj, g]);
      }
    }
    const piso = (id: string): PisoPlano => PLANO_SAB002_MODELO.pisos.find((q) => q.id === id)!;
    const pisa = (id: string) => llega.some(([x, y, z]) => Math.abs(z - piso(id).z) < 0.3 && Math.hypot(x - piso(id).bx, y - piso(id).by) < piso(id).r - 1);
    const pie = PLANO_SAB002_MODELO.sendas.find((q) => q.id === "entrada")!.pts[1];
    expect(llega.some(([x, y]) => Math.hypot(x - pie[0], y - pie[1]) < 1), "el pie de la rampa").toBe(true);
    expect(pisa("recepcion"), "la recepción").toBe(true);
    for (const s of SALAS_SAB002) expect(pisa(s.id), s.id).toBe(true);
    // The opening the stream falls through, railed: no one stands in it at the reception's height.
    const r = piso("recepcion");
    const [r0, r1, a0, a1] = r.corte!;
    for (const [x, y, z] of llega) {
      const d = Math.hypot(x - r.bx, y - r.by);
      const a = Math.atan2(y - r.by, x - r.bx);
      if (Math.abs(z - r.z) < 1 && d > r0 + 0.1 && d < r1 - 0.1 && a > a0 + 0.02 && a < a1 - 0.02) throw new Error(`pisa el hueco del chorro en ${x}, ${y}`);
    }
  });

  it("su patio no pisa la campana de raíces de ningún tronco", () => {
    const { patio } = PLANO_SAB002.sitio;
    for (const [tx, ty, r] of PLANO_SAB002_MODELO.troncos) expect(Math.hypot(patio.bx - tx, patio.by - ty) - patio.r, `${tx}, ${ty}`).toBeGreaterThan(r);
  });

  // (The central trunk's bell is where the ramp winds round it, on its stilts: the other two are what it must keep off.)
  it("el pie de su rampa arranca fuera de la campana de raíces de los troncos de los lados", () => {
    const [x, y] = PLANO_SAB002_MODELO.sendas.find((s) => s.id === "entrada")!.pts[0]!;
    for (const [tx, ty, r] of PLANO_SAB002_MODELO.troncos.filter(([tx, ty]) => Math.hypot(tx, ty) > 1)) expect(Math.hypot(x - tx, y - ty), `${tx}, ${ty}`).toBeGreaterThan(r);
  });

  it("su puerta del suelo es PUERTA_PLANO_SAB002 (la que usa también el catálogo)", () => {
    const p = PUERTAS_SAB002.find((q) => q.principal)!;
    const { bx, by } = PLANO_SAB002.aPlano(p.x, p.z);
    expect(Math.hypot(bx - PUERTA_PLANO_SAB002.bx, by - PUERTA_PLANO_SAB002.by)).toBeLessThan(0.01);
  });

  it("nada de la sabana tapa el patio al pie de su rampa", () => {
    const { patio } = PLANO_SAB002.sitio;
    for (let a = 0; a < 16; a++)
      for (const d of [0, patio.r / 2, patio.r]) {
        const e = PLANO_SAB002.aEscena(patio.bx + Math.cos(a * 0.3927) * d, patio.by + Math.sin(a * 0.3927) * d);
        // The clearing's ground, or the ramp's foot where it comes in; never roots or rocks.
        const c = PLANO_SAB002.piso(e.x, e.z, 0);
        expect(c === undefined || (typeof c === "number" && c < 0.45), `${a} ${d}: ${c}`).toBe(true);
        expect(Math.abs(altura(e.x, e.z) - altura(SITIO_SAB002.x, SITIO_SAB002.z))).toBeLessThan(0.05);
      }
  });

  it("lejos del edificio no hay puerta ni piso", () => {
    expect(puertaEn(SITIO_SAB002.x + 300, SITIO_SAB002.z, 0)).toBeUndefined();
    expect(pisoSab002(SITIO_SAB002.x + 300, SITIO_SAB002.z, 0)).toBeUndefined();
    expect(PLANO_SAB002.sitio.en.yaw).toBe(SITIO_SAB002.mira);
  });
});

describe("SAB-006, el Centro de Alimentación, en su sitio de la sabana", () => {
  it("está en el sector G3, hecho, mirando al sur y lejos de los demás edificios", () => {
    expect(SITIO_SAB006.sector).toBe("G3");
    expect(SITIO_SAB006.hecho).toBe(true);
    expect(SITIO_SAB006.mira).toBe(0);
    for (const e of EMPLAZAMIENTOS) if (e.id !== "SAB-006") expect(Math.hypot(e.x - SITIO_SAB006.x, e.z - SITIO_SAB006.z), e.id).toBeGreaterThan(900);
    // Berón: «siendo que los edificios son tan pesados se colocan separados entre sí».
    expect(Math.hypot(SITIO_SAB002.x - SITIO_SAB006.x, SITIO_SAB002.z - SITIO_SAB006.z)).toBeGreaterThan(2500);
  });

  it("su puerta, en el suelo llano bajo el salón, abre una de sus salas; no es un tronco", () => {
    const p = PUERTAS_SAB006.find((q) => q.principal)!;
    expect(PUERTAS_SAB006.filter((q) => q.principal).length).toBe(1);
    expect(Math.hypot(p.x - SITIO_SAB006.x, p.z - SITIO_SAB006.z)).toBeLessThan(15);
    expect(Math.abs(altura(p.x, p.z) - altura(SITIO_SAB006.x, SITIO_SAB006.z))).toBeLessThan(0.05);
    expect(SALAS_INTERIOR_SAB006.some((s) => s.id === p.sala)).toBe(true);
    expect(pisoSab006(p.x, p.z, 0)).toBeUndefined();
    expect(puertaEn(p.x, p.z, 0, PUERTAS_SAB006)).toBe(p);
    // Not from the air over it, and not at SAB-002's.
    expect(puertaEn(p.x, p.z, 20, PUERTAS_SAB006)).toBeUndefined();
    expect(puertaEn(p.x, p.z, 0)).toBeUndefined();
  });

  it("sus tres manzanos son pared: uno detrás (al norte) y dos delante; lejos de ellos, el suelo de su claro", () => {
    expect(TRONCOS_SAB006.length).toBe(3);
    expect(TRONCOS_SAB006.filter((t) => t.z < SITIO_SAB006.z).length).toBe(1);
    for (const t of TRONCOS_SAB006) {
      expect(pisoSab006(t.x, t.z, 0)).toBe("pared");
      // Over its crown she flies.
      expect(pisoSab006(t.x, t.z, 80)).toBeUndefined();
      expect(Math.hypot(t.x - SITIO_SAB006.x, t.z - SITIO_SAB006.z)).toBeLessThan(60);
    }
    expect(pisoSab006(SITIO_SAB006.x + 300, SITIO_SAB006.z, 0)).toBeUndefined();
    expect(PLANO_SAB006.sitio.en.yaw).toBe(SITIO_SAB006.mira);
  });

  /** A point of its model's plan on the map, and the floor there with her feet at y. */
  const en = (bx: number, by: number, y: number): number | "pared" | undefined => {
    const p = PLANO_SAB006.aEscena(bx, by);
    return pisoSab006(p.x, p.z, y);
  };
  /** The same, the clearing's own ground (nothing of the building there) being 0 for her on it. */
  const en0 = (bx: number, by: number, y: number): number | "pared" | undefined => en(bx, by, y) ?? (y < 0.5 ? 0 : undefined);
  const piso = (id: string) => PLANO_SAB006.plano.pisos.find((p) => p.id === id)!;

  it("el lago no se atraviesa, ni sus rocas; la orilla de fuera sí se anda", () => {
    expect(en(0, -37.5, 0)).toBe("pared");
    expect(en(6, -40, 0)).toBe("pared");
    expect(en(-8, -36, 0)).toBe("pared");
    expect(en(0, -60, 0)).toBeUndefined();
  });

  it("se sube andando por el caracol de bajo el salón hasta N0, se sale a su terraza y se sigue por el otro hasta N1", () => {
    const [bajo, alto] = PLANO_SAB006.plano.caracoles!;
    let y = 0;
    for (const c of [bajo!, alto!]) {
      const a0 = c.fin - c.vueltas * Math.PI * 2;
      // Onto its first steps from the deck (or the ground) beside them, then round and up, never more than a step at a time.
      for (let i = 1; i <= 396; i++) {
        const a = a0 + (c.vueltas * Math.PI * 2 * i) / 400;
        const h = en0(c.bx + Math.cos(a) * 2.6, c.by + Math.sin(a) * 2.6, y);
        expect(typeof h, `${c.id} ${i}`).toBe("number");
        expect((h as number) - y, `${c.id} ${i}`).toBeLessThan(0.44);
        expect((h as number) - y, `${c.id} ${i}`).toBeGreaterThan(-0.2);
        y = h as number;
      }
      expect(Math.abs(y - c.z1)).toBeLessThan(0.25);
      // Off its head onto the deck round the well, through the gap in its rail.
      for (const r of [4.3, 5.2, 6.5]) expect(en(c.bx + Math.cos(c.fin - 0.12) * r, c.by + Math.sin(c.fin - 0.12) * r, y), `${c.id} sale ${r}`).toBeCloseTo(c.z1, 1);
      // And the rail elsewhere round the well holds her.
      expect(en(c.bx + Math.cos(c.fin + 1.6) * 4.3, c.by + Math.sin(c.fin + 1.6) * 4.3, y)).toBe("pared");
    }
    // The next stair's foot, from N0's deck: round the well to where it starts.
    const a1 = alto!.fin - alto!.vueltas * Math.PI * 2 + 0.25;
    expect(en(alto!.bx + Math.cos(a1) * 4.6, alto!.by + Math.sin(a1) * 4.6, bajo!.z1)).toBeCloseTo(bajo!.z1, 1);
    expect(en(alto!.bx + Math.cos(a1) * 3.2, alto!.by + Math.sin(a1) * 3.2, bajo!.z1)).toBeGreaterThan(bajo!.z1);
  });

  it("de terraza en terraza por sus pasarelas, y de N1 a los invernaderos y a la terraza alta por sus escaleras", () => {
    // An end of a bridge on a winding stair (the one up to the high terrace hangs out past its rim, a bridge to its foot and
    // another from its head) goes no further: past it the floor climbs.
    const enCaracol = (x: number, y: number): boolean => PLANO_SAB006.plano.caracoles!.some((c) => Math.hypot(x - c.bx, y - c.by) < c.r1 + 0.2);
    expect(PLANO_SAB006.plano.puentes!.filter(({ p, q }) => enCaracol(p[0], p[1]) || enCaracol(q[0], q[1])).length).toBe(2);
    for (const { p, q } of PLANO_SAB006.plano.puentes!) {
      const u0 = enCaracol(p[0], p[1]) ? 0 : -0.15;
      const u1 = enCaracol(q[0], q[1]) ? 1 : 1.15;
      for (let i = 0; i <= 20; i++) {
        const u = u0 + ((u1 - u0) * i) / 20; // from a little inside one deck to a little inside the other
        expect(en(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2]), `pasarela ${p} ${i}`).toBeCloseTo(p[2], 1);
      }
    }
    // Up that winding stair, a step at a time, from its bridge at N1 to the one at the high terrace.
    const sube = PLANO_SAB006.plano.caracoles!.find((c) => c.z1 > 30)!;
    let alto: number = sube.z0;
    for (let i = 0; i <= 400; i++) {
      const a = sube.fin - (sube.vueltas * 2 * Math.PI * (400 - i)) / 400;
      const h = en(sube.bx + ((sube.r0 + sube.r1) / 2) * Math.cos(a), sube.by + ((sube.r0 + sube.r1) / 2) * Math.sin(a), alto);
      expect(typeof h, `caracol alto ${i}`).toBe("number");
      expect(Math.abs((h as number) - alto), `caracol alto ${i}`).toBeLessThan(0.44);
      alto = h as number;
    }
    expect(alto).toBeCloseTo(sube.z1, 1);
    for (const s of PLANO_SAB006.plano.sendas!) {
      const p = s.pts[0]!;
      const q = s.pts[1]!;
      let y: number = p[2];
      for (let i = 0; i <= 60; i++) {
        const h = en(p[0] + ((q[0] - p[0]) * i) / 60, p[1] + ((q[1] - p[1]) * i) / 60, y);
        expect(typeof h, `${s.id} ${i}`).toBe("number");
        expect(Math.abs((h as number) - y), `${s.id} ${i}`).toBeLessThan(0.44);
        y = h as number;
      }
      expect(y, s.id).toBeCloseTo(q[2], 1);
    }
    // A rim's rail holds her; and where two decks of a level overlap there is none: she walks from one to the other.
    const b = piso("arbolB-n1");
    expect(en(b.bx - b.r + 0.2, b.by, b.z)).toBe("pared");
    const g = piso("invernadero-centroO");
    const d = Math.hypot(g.bx - b.bx, g.by - b.by);
    const u = (b.r - 0.25) / d;
    expect(en(b.bx + (g.bx - b.bx) * u - 0.5, b.by + (g.by - b.by) * u + 1.9, b.z)).toBeCloseTo(b.z, 1);
  });

  it("cada sala tiene su puerta en su terraza, y a todas se llega andando desde la puerta del suelo; la del comedor, además, en el suelo", () => {
    expect(PUERTAS_SAB006.length).toBe(SALAS_INTERIOR_SAB006.length + 1);
    // Everywhere she can walk to from the ground door, a step at a time (15 cm: no rail's cell is jumped), never stepping up
    // more than a step nor down a drop. Of the ground, only the way from the door to the stair's foot.
    const PASO = 0.15;
    const inicio = PUERTAS_SAB006.find((p) => p.principal)!;
    const clave = (i: number, j: number, y: number): string => `${i},${j},${Math.round(y)}`;
    const vistos = new Map<string, { x: number; z: number; y: number }>();
    const cola: { i: number; j: number; y: number }[] = [{ i: 0, j: 0, y: 0 }];
    vistos.set(clave(0, 0, 0), { x: inicio.x, z: inicio.z, y: 0 });
    for (let k = 0; k < cola.length; k++) {
      const c = cola[k]!;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const i = c.i + di;
        const j = c.j + dj;
        const x = inicio.x + i * PASO;
        const z = inicio.z + j * PASO;
        if (Math.hypot(x - SITIO_SAB006.x, z - SITIO_SAB006.z) > (c.y < 0.5 ? 12 : 64)) continue;
        let h = pisoSab006(x, z, c.y);
        if (h === undefined && c.y < 0.5) h = 0;
        if (typeof h !== "number" || c.y - h > 0.6) continue;
        const q = clave(i, j, h);
        if (vistos.has(q)) continue;
        vistos.set(q, { x, z, y: h });
        cola.push({ i, j, y: h });
      }
    }
    const alcanzados = [...vistos.values()];
    for (const id of PLANO_SAB006.plano.pisos.map((p) => p.id)) {
      const p = piso(id);
      expect(alcanzados.some((a) => Math.abs(a.y - p.z) < 0.1), `terraza ${id}`).toBe(true);
    }
    for (const s of SALAS_INTERIOR_SAB006) {
      const puertas = PUERTAS_SAB006.filter((p) => p.sala === s.id && !p.principal);
      expect(puertas.length, s.id).toBe(1);
      const p = puertas[0]!;
      expect(p.y, s.id).toBeGreaterThan(15);
      // Where she stands by it on its deck, it is her door (not another room's).
      const junto = alcanzados.filter((a) => Math.abs(a.y - p.y) < 0.1 && Math.hypot(a.x - p.x, a.z - p.z) < p.r - 0.3);
      expect(junto.length, s.id).toBeGreaterThan(80);
      expect(junto.filter((a) => puertaEn(a.x, a.z, a.y, PUERTAS_SAB006)?.sala === s.id).length, s.id).toBeGreaterThan(80);
    }
  });
});

describe("los edificios-árbol que ya están en la sabana", () => {
  it("cada sitio hecho tiene su edificio (puertas, piso y mirador), y solo ellos", () => {
    expect(EDIFICIOS_SABANA.map((e) => e.sitio.id).sort()).toEqual(EMPLAZAMIENTOS.filter((e) => e.hecho).map((e) => e.id).sort());
    for (const e of EDIFICIOS_SABANA) {
      expect(e.puertas.filter((p) => p.principal).length, e.sitio.id).toBe(1);
      for (const p of e.puertas) expect(p.edificio, e.sitio.id).toBe(e.sitio.id);
      // Its viewpoint: in its clearing, south of it, on its flat ground, looking at it.
      const d = Math.hypot(e.mirador.x - e.sitio.x, e.mirador.z - e.sitio.z);
      expect(d, e.sitio.id).toBeGreaterThan(60);
      expect(d, e.sitio.id).toBeLessThan(e.sitio.claro);
      expect(e.mirador.z, e.sitio.id).toBeGreaterThan(e.sitio.z);
      expect(e.piso(e.mirador.x, e.mirador.z, 0), e.sitio.id).toBeUndefined();
    }
  });
  it("solo se trae y se dibuja un exterior a la vez: el del edificio más cercano, a menos del radio medio (Berón: «tan pesados, se colocan separados entre sí»)", () => {
    const R = 1500;
    const de = (id: string) => EMPLAZAMIENTOS.find((e) => e.id === id)!;
    const a = de("SAB-002");
    const b = de("SAB-003");
    expect(exteriorCerca(a.x, a.z + 300, R)).toBe("SAB-002");
    expect(exteriorCerca(b.x, b.z + 190, R)).toBe("SAB-003");
    // Between the two, 2 km apart: the nearer one only (both are within the radius there).
    const en = (t: number) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
    expect(Math.hypot(en(0.4).x - b.x, en(0.4).z - b.z)).toBeLessThan(R);
    expect(exteriorCerca(en(0.4).x, en(0.4).z, R)).toBe("SAB-002");
    expect(exteriorCerca(en(0.6).x, en(0.6).z, R)).toBe("SAB-003");
    // On the line between them she keeps the one she has, until the other is clearly nearer (no flicker).
    expect(exteriorCerca(en(0.505).x, en(0.505).z, R, "SAB-002")).toBe("SAB-002");
    expect(exteriorCerca(en(0.495).x, en(0.495).z, R, "SAB-003")).toBe("SAB-003");
    expect(exteriorCerca(en(0.53).x, en(0.53).z, R, "SAB-002")).toBe("SAB-003");
    // Far from all of them, none; a site with no building yet does not count.
    expect(exteriorCerca(0, 0, R)).toBeUndefined();
    const sin = EMPLAZAMIENTOS.find((e) => !e.hecho)!;
    expect(exteriorCerca(sin.x, sin.z, 600)).toBeUndefined();
    // And over the whole map, whichever it gives is the nearest building, within the radius.
    for (let x = -3900; x <= 3900; x += 300)
      for (let z = -3900; z <= 3900; z += 300) {
        const id = exteriorCerca(x, z, R);
        const ds = EDIFICIOS_SABANA.map((e) => Math.hypot(x - e.sitio.x, z - e.sitio.z));
        if (id === undefined) expect(Math.min(...ds)).toBeGreaterThanOrEqual(R);
        else expect(Math.hypot(x - de(id).x, z - de(id).z)).toBe(Math.min(...ds));
      }
  });
  it("ninguna puerta de un edificio se ofrece en otro", () => {
    for (const a of EDIFICIOS_SABANA) for (const b of EDIFICIOS_SABANA) if (a !== b) for (const p of a.puertas) expect(puertaEn(p.x, p.z, p.y, b.puertas), `${a.sitio.id} en ${b.sitio.id}`).toBeUndefined();
  });

  it("SAB-006: el punto de la puerta de cada sala (el aro del catálogo) está sobre la terraza de su sala, y abre esa sala", () => {
    for (const d of SALAS_SAB006) {
      const { bx, by } = puertaPlanoSab006(d);
      const p = PLANO_SAB006.aEscena(bx, by);
      expect(PLANO_SAB006.piso(p.x, p.z, d.z), d.id).toBeCloseTo(d.z, 1);
      expect(puertaEn(p.x, p.z, d.z, PUERTAS_SAB006)?.sala, d.id).toBe(`sab-006:${d.id}`);
    }
  });
  it("SAB-006: a la puerta del suelo se llega andando desde fuera del claro, por los cuatro lados", () => {
    const door = PUERTAS_SAB006.find((q) => q.principal)!;
    const S = 0.25;
    const R = 80;
    const n = Math.round((2 * R) / S);
    const di = Math.round((door.x - SITIO_SAB006.x + R) / S);
    const dj = Math.round((door.z - SITIO_SAB006.z + R) / S);
    for (const [i0, j0] of [[n / 2, n - 2], [2, n / 2], [n - 2, n / 2], [n / 2, 2]] as const) {
      const seen = new Uint8Array(n * n);
      const q = [i0 * n + j0];
      seen[q[0]!] = 1;
      let llega = false;
      while (q.length && !llega) {
        const k = q.pop()!;
        const i = Math.floor(k / n);
        const j = k % n;
        if (Math.hypot(i - di, j - dj) * S < 2) llega = true;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const ii = i + a;
          const jj = j + b;
          if (ii < 0 || jj < 0 || ii >= n || jj >= n || seen[ii * n + jj]) continue;
          seen[ii * n + jj] = 1;
          if (pisoSab006(SITIO_SAB006.x - R + ii * S, SITIO_SAB006.z - R + jj * S, 0) !== "pared") q.push(ii * n + jj);
        }
      }
      expect(llega, `desde ${i0},${j0}`).toBe(true);
    }
  });
});

describe("la Matriz, las Residencias y la Convivencia, traídas de la sabana de Lengai a su sitio", () => {
  const TRES = [
    { id: "SAB-003", sector: "B2", de: EDIFICIO_MATRIZ, nombre: "Matriz Fundacional", salas: 9 },
    { id: "SAB-004", sector: "B4", de: EDIFICIO_RESIDENCIAS, nombre: "Residencias Comunitarias", salas: 8 },
    { id: "SAB-005", sector: "F7", de: EDIFICIO_CONVIVENCIA, nombre: "Centro de Convivencia", salas: 15 },
  ] as const;
  const traido = (id: string) => EDIFICIOS_TRAIDOS.find((t) => t.sitio.id === id)!;
  const enSitio = (id: string) => EDIFICIOS_SABANA.find((e) => e.sitio.id === id)!;

  it("cada uno está en su sector, hecho, con la entrada al sur, y lo que tiene en el suelo cabe en su claro llano", () => {
    expect(EDIFICIOS_TRAIDOS.map((t) => t.sitio.id)).toEqual(TRES.map((t) => t.id));
    for (const { id, sector, de } of TRES) {
      const t = traido(id);
      expect([t.sitio.sector, t.sitio.hecho, t.sitio.mira], id).toEqual([sector, true, 0]);
      expect(t.plano.plano, id).toBe(de.plano);
      expect(t.plano.sitio.en, id).toEqual({ x: t.sitio.x, z: t.sitio.z, yaw: 0 });
      expect(de.plano.suelo.r, id).toBeLessThanOrEqual(t.sitio.claro);
      for (const [tx, ty, r] of de.plano.troncos) expect(Math.hypot(tx, ty) + r, id).toBeLessThan(t.sitio.claro);
      // (the ground is level out to its clearing's edge: relieve.test.ts «cada edificio tiene su claro llano y seco»)
      for (const [dx, dz] of [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]] as const) expect(Math.abs(altura(t.sitio.x + dx * t.sitio.claro, t.sitio.z + dz * t.sitio.claro) - altura(t.sitio.x, t.sitio.z)), id).toBeLessThan(0.05);
    }
  });

  it("se pisa lo mismo que en Lengai, movido a su sitio: cada cubierta, y el suelo con sus raíces y su agua", () => {
    for (const { id, de } of TRES) {
      const t = traido(id);
      const igual = (bx: number, by: number, y: number): void => {
        const a = t.plano.aEscena(bx, by);
        const b = de.aEscena(bx, by);
        const alli = de.piso(b.x, b.z, y);
        for (const aqui of [t.plano.piso(a.x, a.z, y), enSitio(id).piso(a.x, a.z, y)]) {
          if (typeof alli === "number") expect(aqui, `${id} ${bx},${by} a ${y}`).toBeCloseTo(alli, 6);
          else expect(aqui, `${id} ${bx},${by} a ${y}`).toBe(alli);
        }
      };
      let pisados = 0;
      for (const p of de.plano.pisos)
        for (const d of [0.0131, 0.4317, 0.8291, 1.0713])
          for (let i = 0; i < 8; i++) {
            const bx = p.bx + Math.cos(i * 0.785 + 0.3) * p.r * d;
            const by = p.by + Math.sin(i * 0.785 + 0.3) * p.r * d;
            igual(bx, by, p.z);
            const a = t.plano.aEscena(bx, by);
            if (t.plano.piso(a.x, a.z, p.z) === p.z) pisados++;
          }
      expect(pisados, id).toBeGreaterThan(de.plano.pisos.length * 6);
      let paredes = 0;
      const R = de.plano.suelo.r;
      // (off the cells' edges, where the last bit of the turn would decide)
      for (let bx = -R + 0.137; bx <= R; bx += R / 23)
        for (let by = -R + 0.137; by <= R; by += R / 23) {
          igual(bx, by, 0);
          const a = t.plano.aEscena(bx, by);
          if (t.plano.piso(a.x, a.z, 0) === "pared") paredes++;
        }
      expect(paredes, id).toBeGreaterThan(20);
    }
  });

  it("su puerta, en el suelo de su claro y fuera de lo que para, abre una de sus salas; se llega a ella andando desde fuera del claro por los cuatro lados", () => {
    for (const { id, nombre } of TRES) {
      const e = enSitio(id);
      const door = e.puertas.find((p) => p.principal)!;
      expect(door.y, id).toBe(0);
      expect(e.piso(door.x, door.z, 0), id).toBeUndefined();
      expect(Math.hypot(door.x - e.sitio.x, door.z - e.sitio.z), id).toBeLessThan(e.sitio.claro);
      expect(SALAS_INTERIORES.find((s) => s.id === door.sala)?.edificio, id).toBe(nombre);
      expect(puertaEn(door.x, door.z, 0, e.puertas), id).toBe(door);
      const R = e.sitio.claro;
      const S = R / 200;
      const n = Math.round((2 * R) / S);
      const di = Math.round((door.x - e.sitio.x + R) / S);
      const dj = Math.round((door.z - e.sitio.z + R) / S);
      for (const [i0, j0] of [[n / 2, n - 2], [2, n / 2], [n - 2, n / 2], [n / 2, 2]] as const) {
        const seen = new Uint8Array(n * n);
        const q = [i0 * n + j0];
        seen[q[0]!] = 1;
        let llega = false;
        while (q.length && !llega) {
          const k = q.pop()!;
          const i = Math.floor(k / n);
          const j = k % n;
          if (Math.hypot(i - di, j - dj) * S < 2) llega = true;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
            const ii = i + a;
            const jj = j + b;
            if (ii < 0 || jj < 0 || ii >= n || jj >= n || seen[ii * n + jj]) continue;
            seen[ii * n + jj] = 1;
            if (e.piso(e.sitio.x - R + ii * S, e.sitio.z - R + jj * S, 0) === undefined) q.push(ii * n + jj);
          }
        }
        expect(llega, `${id} desde ${i0},${j0}`).toBe(true);
      }
    }
  });

  it("desde su puerta se llega andando al pie de su subida y se sube por ella (pasos de 10 cm, nunca más de un escalón)", () => {
    for (const { id, de } of TRES) {
      const t = traido(id);
      const e = enSitio(id);
      const door = t.modelo[0]!;
      // The way, in its plan: its door, its yard, and up its first stair (a winding one from its foot, or its first flight).
      const ruta: [number, number][] = [[door.x, -door.z], [de.sitio.patio.bx, de.sitio.patio.by]];
      const c = de.plano.caracoles?.find((q) => q.z0 === 0);
      if (c) {
        const rm = (c.r0 + c.r1) / 2;
        const sube = Math.min(c.vueltas - 0.02, (10 / (c.z1 - c.z0)) * c.vueltas);
        for (let v = 0.005; v <= sube; v += 1 / 90) {
          const ang = c.fin - (c.vueltas - v) * Math.PI * 2;
          ruta.push([c.bx + Math.cos(ang) * rm, c.by + Math.sin(ang) * rm]);
        }
      } else {
        const s1 = de.plano.sendas!.find((q) => q.pts[0]![2] < 0.5)!;
        ruta.push([s1.pts[0]![0], s1.pts[0]![1]], [s1.pts[1]![0], s1.pts[1]![1]]);
      }
      let [bx, by] = ruta[0]!;
      let y = 0;
      for (const [tx, ty] of ruta.slice(1)) {
        const n = Math.max(1, Math.ceil(Math.hypot(tx - bx, ty - by) / 0.1));
        const dx = (tx - bx) / n;
        const dy = (ty - by) / n;
        for (let i = 0; i < n; i++) {
          const p = t.plano.aEscena(bx + dx, by + dy);
          const h = e.piso(p.x, p.z, y);
          const g = h === "pared" ? undefined : (h ?? 0);
          if (g === undefined || g - y > 0.45) throw new Error(`${id}: parada en ${bx.toFixed(1)}, ${by.toFixed(1)} a ${y.toFixed(1)} (${String(h)})`);
          bx += dx;
          by += dy;
          y = g;
        }
      }
      expect(y, id).toBeGreaterThan(9);
    }
  });

  it("cada sala tiene su puerta arriba, en su cubierta: donde se está ante ella hay suelo y es su puerta", () => {
    for (const { id, nombre, salas } of TRES) {
      const t = traido(id);
      const suyas = SALAS_INTERIORES.filter((s) => s.edificio === nombre).map((s) => s.id);
      expect(suyas.length, id).toBe(salas);
      const arriba = t.puertas.filter((p) => !p.principal);
      expect([...new Set(arriba.map((p) => p.sala))].sort(), id).toEqual([...suyas].sort());
      // The model's doors (the catalogue's: where she stands at each, in the building's own space): the ground one first.
      expect(t.modelo.length, id).toBe(t.puertas.length);
      expect(t.modelo[0]!.sala, id).toBeUndefined();
      const p0 = t.plano.aEscena(t.modelo[0]!.x, -t.modelo[0]!.z);
      const door = t.puertas.find((p) => p.principal)!;
      expect(Math.hypot(p0.x - door.x, p0.z - door.z), id).toBeLessThan(0.01);
      t.modelo.slice(1).forEach((m, i) => {
        const p = arriba[i]!;
        expect(m.sala, id).toBe(p.sala);
        expect(m.y, `${id} ${p.sala}`).toBeGreaterThan(9);
        const a = t.plano.aEscena(m.x, -m.z);
        expect(t.plano.piso(a.x, a.z, m.y), `${id} ${p.sala} ${i}`).toBeCloseTo(m.y, 1);
        expect(puertaEn(a.x, a.z, m.y, t.puertas), `${id} ${p.sala} ${i}`).toBe(p);
      });
    }
  });

  it("su mirador deja ver sus árboles enteros: más lejos cuanto más alto, y mirando a su mitad", () => {
    const ALTOS: Readonly<Record<string, number>> = { "SAB-003": 180, "SAB-004": 52, "SAB-005": 45 };
    for (const { id } of TRES) {
      const e = enSitio(id);
      const d = Math.hypot(e.mirador.x - e.sitio.x, e.mirador.z - e.sitio.z);
      // Its top within the view: the camera's upper edge, its pitch and half its 50° of view (Paseo).
      expect(Math.atan2(ALTOS[id]!, d), id).toBeLessThan((e.mirador.pitch ?? 0.22) + 0.45);
    }
  });
});
