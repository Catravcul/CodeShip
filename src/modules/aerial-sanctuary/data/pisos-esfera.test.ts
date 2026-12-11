import { describe, expect, it } from "vitest";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { ESFERAS_CON_PISOS, ESFERAS_PISO, PLANTA_EN_EL_SOL, SOL_PARA_PISOS, burbujaPiso, sinBurbujaPropia, suelosDeEsferas, suelosDelSol, centroEsfera, cubierta, ladoHaciaCentro, radioCubierta, radioPara, rellano, sueloEsfera } from "./pisos-esfera";
import { dentro } from "../domain/vuelo-esferas";
import { CON_PISOS, CUERPOS, ESCALA, SOL, SOL_EJES, sistemaSolarEn, terrazasDe } from "./centro-galactico";
import { ESFERA } from "./esfera";
import { muralEnEstatuas } from "./estatuas";

describe("los pisos en esferas de cristal alrededor del centro (D43, D48)", () => {
  it("una esfera por piso del santuario 1, por la cima de Ciencias y por el piso especial; ninguna repetida", () => {
    for (const t of TOWERS) {
      t.floors.forEach((_, i) => expect(ESFERAS_PISO.filter((d) => d.tower === t.id && d.piso === i).length, `${t.id} ${i}`).toBe(1));
      if (t.cima) expect(ESFERAS_PISO.filter((d) => d.tower === t.id && d.cima).length, t.id).toBe(1);
    }
    expect(ESFERAS_PISO.filter((d) => d.especial).length).toBe(1);
    expect(new Set(ESFERAS_PISO.map((d) => d.id)).size).toBe(ESFERAS_PISO.length);
  });

  it("cada piso mira al centro con el lado que mejor le da (su frente, +z, del santuario 1)", () => {
    expect(ladoHaciaCentro(-90)).toBe(0); // south of the middle: its front north (+z)
    expect(ladoHaciaCentro(180)).toBe(1); // west: +x
    expect(ladoHaciaCentro(90)).toBe(2); // north: −z
    expect(ladoHaciaCentro(0)).toBe(3); // east: −x
  });

  it("su puerta en el cristal, hacia el centro, sobre el suelo; el rellano dentro, sobre el suelo de cristal; el borde abierto solo en la puerta", () => {
    const d = ESFERAS_PISO[0]!;
    const r = radioPara(40, d.hondo);
    const b = burbujaPiso(d, r, 0, 0);
    const c = centroEsfera(d, 0, 0);
    expect(b.c).toEqual(c);
    expect(Math.hypot(b.puerta.c.x - c.x, b.puerta.c.y - c.y, b.puerta.c.z - c.z)).toBeCloseTo(r, 6);
    expect(b.puerta.c.y).toBeGreaterThan(sueloEsfera(d));
    // D79 (T68): inside the Sun it looks at the statues (south), not at the middle.
    expect(b.puerta.out.x).toBeCloseTo(0, 9);
    expect(b.puerta.out.z).toBeCloseTo(-1, 9);
    // D108 (T83): the special floor too, in Saturn.
    const esp = ESFERAS_PISO.find((q) => q.especial)!;
    const be = burbujaPiso(esp, 100, 0, 0);
    expect(be.puerta.out.z).toBeCloseTo(-1, 9);
    const y = sueloEsfera(d);
    const l = rellano(b, y);
    expect(dentro(b, l)).toBe(true);
    // The glass floor: within the sphere's round at its height (each strip's middle), the floor it holds left out.
    const hole = { x0: c.x - 10, x1: c.x + 10, z0: c.z - 10, z1: c.z + 10 };
    const strips = cubierta(b, y, [hole]);
    for (const q of strips) expect(Math.hypot((q.x0 + q.x1) / 2 - c.x, (q.z0 + q.z1) / 2 - c.z)).toBeLessThan(radioCubierta(b, y));
    expect(strips.some((q) => q.x0 < c.x && q.x1 > c.x && q.z0 < c.z && q.z1 > c.z)).toBe(false);
    expect(strips.some((q) => l.x >= q.x0 && l.x <= q.x1 && l.z >= q.z0 && l.z <= q.z1)).toBe(true);
    // D59, D60: no rim of glass; the glass floor covers the whole round at its height, to a hand past the skin (no gap
    // of air at its edge: off it, into the water).
    const R = radioCubierta(b, y);
    for (let a = 0; a < 2 * Math.PI; a += 0.05)
      for (const k of [0.3, 0.6, 0.9, 0.999]) {
        const p = { x: c.x + Math.cos(a) * R * k, z: c.z + Math.sin(a) * R * k };
        if (p.x > hole.x0 && p.x < hole.x1 && p.z > hole.z0 && p.z < hole.z1) continue;
        expect(strips.some((q) => p.x >= q.x0 && p.x <= q.x1 && p.z >= q.z0 && p.z <= q.z1), `${a.toFixed(2)} ${k}`).toBe(true);
      }
    for (const q of strips) for (const [x, z] of [[q.x0, q.z0], [q.x1, q.z1], [q.x0, q.z1], [q.x1, q.z0]] as const) expect(Math.hypot(x - c.x, z - c.z)).toBeLessThan(R + 6);
  });

  it("D108 (T83): las esferas que usan los pisos son las de centro-galactico y estatuas (su sitio, su radio, su cara al sur, sus terrazas)", () => {
    expect(Object.keys(ESFERAS_CON_PISOS)).toEqual(CON_PISOS.map((c) => c.id));
    expect(SOL_PARA_PISOS.radio).toBe(SOL.radio);
    expect(SOL_EJES.x).toEqual({ x: -1, y: 0, z: 0 });
    expect(SOL_EJES.z).toEqual({ x: 0, y: 0, z: -1 });
    expect(ESFERA.centre.y).toBe(0);
    expect(ESCALA.solPlano * ESCALA.solRadio).toBeCloseTo(SOL_PARA_PISOS.plano, 9);
    const at = sistemaSolarEn(0);
    for (const c of CON_PISOS) {
      const E = ESFERAS_CON_PISOS[c.id as keyof typeof ESFERAS_CON_PISOS];
      const m = at.find((b) => b.id === c.id)!;
      expect(E.radio, c.id).toBeCloseTo(c.radio, 2);
      expect(E.plano, c.id).toBeCloseTo(c.mural.z, 2);
      expect(E.c.x, c.id).toBeCloseTo(m.centro.x - ESFERA.centre.x, 2);
      expect(E.c.y, c.id).toBeCloseTo(m.centro.y - ESFERA.centre.y, 2);
      expect(E.c.z, c.id).toBeCloseTo(m.centro.z - ESFERA.centre.z, 2);
      expect(m.ejes, c.id).toEqual(SOL_EJES);
      terrazasDe(c.id).forEach((y, k) => expect(E.terrazas[k]!, `${c.id} ${k}`).toBeCloseTo(y, 2));
      expect(muralEnEstatuas(c.id).pisos.length, c.id).toBe(E.terrazas.length);
    }
    // Every floor and the plant on a terrace of its sphere, with its glass floor on it.
    for (const d of [...ESFERAS_PISO, PLANTA_EN_EL_SOL]) {
      expect(d.esfera, d.id).toBeDefined();
      const E = ESFERAS_CON_PISOS[d.esfera as keyof typeof ESFERAS_CON_PISOS];
      expect(sueloEsfera(d), d.id).toBeCloseTo(E.c.y + E.terrazas[d.terraza!]!, 9);
    }
  });

  it("D108: los pisos repartidos entre el Sol y los planetas por tamaño; ninguno en su propia esfera ni casi todos en el Sol", () => {
    const todos = [...ESFERAS_PISO, PLANTA_EN_EL_SOL];
    const en = (id: string) => todos.filter((d) => d.esfera === id).length;
    expect(Object.fromEntries(CON_PISOS.map((c) => [c.id, en(c.id)]))).toEqual({ sol: 1, jupiter: 8, saturno: 4, urano: 4, neptuno: 4 });
    expect(todos.every((d) => d.esfera !== undefined)).toBe(true);
    // The two biggest floors (the special one and the crown) in the biggest sphere; the Sun, now the smallest of them, the fewest.
    const mayor = [...CON_PISOS].sort((a, b) => b.radio - a.radio)[0]!;
    expect(ESFERAS_PISO.find((d) => d.especial)!.esfera).toBe(mayor.id);
    expect(ESFERAS_PISO.find((d) => d.cima)!.esfera).toBe(mayor.id);
    expect(Math.min(...CON_PISOS.map((c) => c.radio))).toBe(SOL.radio);
    for (const c of CON_PISOS) expect(en("sol"), c.id).toBeLessThanOrEqual(en(c.id));
    // The rocky planets (they go round) hold none.
    for (const c of CUERPOS.filter((q) => !q.quieto)) expect(en(c.id), c.id).toBe(0);
  });

  it("D95 (T76): en el Sol, cada terraza es un suelo de cristal de lado a lado; los pisos dentro, sin burbuja propia", () => {
    // Every floor (and the plant) stands on its terrace's glass, in its sphere's air: no bubble of its own (D108: the
    // special floor too, in Saturn).
    for (const d of [...ESFERAS_PISO, PLANTA_EN_EL_SOL]) expect(sinBurbujaPropia(d), d.id).toBe(true);
    const hole = { x0: -30, x1: 30, z0: 40, z1: 90 };
    const suelos = suelosDelSol(0, 0, (k) => (k === 1 ? [hole] : []));
    expect(suelos.map((s) => s.y)).toEqual([...SOL_PARA_PISOS.terrazas]);
    for (const s of suelos) {
      const R = Math.sqrt(SOL_PARA_PISOS.radio ** 2 - s.y ** 2);
      expect(s.rects.length, `${s.k}`).toBeGreaterThan(10);
      // The whole round of the Sun at the terrace's height, before the statues and behind them, to a hand past its skin.
      for (let a = 0; a < 2 * Math.PI; a += 0.04)
        for (const f of [0, 0.3, 0.6, 0.9, 0.995]) {
          const p = { x: Math.cos(a) * R * f, z: Math.sin(a) * R * f };
          const inHole = s.k === 1 && p.x > hole.x0 && p.x < hole.x1 && p.z > hole.z0 && p.z < hole.z1;
          expect(s.rects.some((q) => p.x >= q.x0 && p.x <= q.x1 && p.z >= q.z0 && p.z <= q.z1), `${s.k} ${a.toFixed(2)} ${f}`).toBe(!inHole);
        }
      for (const q of s.rects) for (const [x, z] of [[q.x0, q.z0], [q.x1, q.z1], [q.x0, q.z1], [q.x1, q.z0]] as const) expect(Math.hypot(x, z)).toBeLessThan(R + 10);
    }
  });

  it("D108 (T83): también los gigantes con pisos: cada terraza un suelo de cristal de lado a lado, en su sitio", () => {
    const suelos = suelosDeEsferas(0, 0);
    expect(suelos.length).toBe(Object.values(ESFERAS_CON_PISOS).reduce((n, e) => n + e.terrazas.length, 0));
    for (const s of suelos.filter((q) => q.e !== "sol")) {
      const E = ESFERAS_CON_PISOS[s.e];
      expect(s.y).toBeCloseTo(E.c.y + E.terrazas[s.k]!, 9);
      const R = Math.sqrt(E.radio ** 2 - E.terrazas[s.k]! ** 2);
      for (let a = 0; a < 2 * Math.PI; a += 0.1)
        for (const f of [0, 0.5, 0.95]) {
          const p = { x: E.c.x + Math.cos(a) * R * f, z: E.c.z + Math.sin(a) * R * f };
          expect(s.rects.some((q) => p.x >= q.x0 && p.x <= q.x1 && p.z >= q.z0 && p.z <= q.z1), `${s.e} ${s.k} ${a.toFixed(1)} ${f}`).toBe(true);
        }
    }
  });
});
