import { describe, expect, it } from "vitest";
import { FaunaAbisal, OASIS_M, escalaAbisal } from "./fauna-abisal";
import { ALIMENTOS_S2, ESPECIES_S2, S2_POPULATION, faunaS2Plan, largoDibujoS2, personasS2 } from "../data/fauna-s2";
import { morfologia } from "@modules/fauna/data/morfologia";
import { conductasDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { FAUNA_ABISAL } from "@modules/fauna/data/morfologia/santuario2";
import { LEVEL_SHARE } from "@modules/fauna/domain/population";

const ESFERA = { c: { x: 1000, y: 300, z: -500 }, r: 1000 };
/** Una burbuja de aire en medio, como el Sol de la nave. */
const SOL = { x: 1000, y: 380, z: -500, r: 250 };

describe("la fauna abisal del santuario 2 y su cadena alimenticia (T64; T72, D86–D87)", () => {
  it("diez especies reales de la librería, con su catálogo propio, al doble de su tamaño real con el tope de 20 m (T75)", () => {
    expect(ESPECIES_S2.map((e) => e.id).sort()).toEqual([...FAUNA_ABISAL].sort());
    for (const e of ESPECIES_S2) {
      expect(morfologia(e.id), e.id).toBeDefined();
      expect(conductasDe(e.id).length, e.id).toBeGreaterThanOrEqual(5);
      // D87 (T75): ×2, como el 1 y el 3, sin pasar de 20 m (T72 los ponía ×200 con tope de 60 m).
      expect(largoDibujoS2(e.id), e.id).toBeLessThanOrEqual(20);
      expect(escalaAbisal(e.id), e.id).toBe(2);
    }
    expect(largoDibujoS2("isopodo-gigante")).toBeCloseTo(0.72, 6);
    expect(largoDibujoS2("tiburon-duende")).toBeCloseTo(7, 6);
  });

  it("la cadena: productores sin luz (las fuentes y la nieve marina) → presas → meso → ápice; todos comen algo que existe", () => {
    const ids = new Set(ESPECIES_S2.map((e) => e.id));
    const alimentos = new Set(ALIMENTOS_S2.map((a) => a.id));
    for (const e of ESPECIES_S2) {
      if (e.nivel === "presa") {
        expect(e.come?.length, e.id).toBeGreaterThan(0);
        for (const f of e.come!) expect(alimentos.has(f), `${e.id}: ${f}`).toBe(true);
        expect(e.caza, e.id).toBeUndefined();
      } else {
        expect(e.caza?.length, e.id).toBeGreaterThan(0);
        for (const p of e.caza!) expect(ids.has(p), `${e.id}: ${p}`).toBe(true);
      }
    }
    // Cada presa es cazada por alguien; el ápice, por nadie.
    for (const e of ESPECIES_S2.filter((x) => x.nivel === "presa")) expect(ESPECIES_S2.some((x) => x.caza?.includes(e.id)), e.id).toBe(true);
    expect(ESPECIES_S2.filter((x) => x.nivel === "meso").some((m) => ESPECIES_S2.some((x) => x.caza?.includes(m.id)))).toBe(true);
    expect(ESPECIES_S2.filter((x) => x.nivel === "apice").every((a) => !ESPECIES_S2.some((x) => x.caza?.includes(a.id)))).toBe(true);
    // Los productores son quimiosintéticos o caen de arriba (sin luz).
    expect([...alimentos].sort()).toEqual(["carrona", "nieve", "tapete", "zooplancton"]);
    expect(ESPECIES_S2.some((e) => e.come?.includes("tapete"))).toBe(true);
    expect(ESPECIES_S2.some((e) => e.come?.includes("carrona"))).toBe(true);
  });

  it("la regla de animales por persona: personas × K, repartidos 70 / 22 / 8 % por nivel, dos de cada uno al menos", () => {
    expect(personasS2()).toBe(12);
    const plan = faunaS2Plan();
    const total = [...plan.values()].reduce((a, b) => a + b, 0);
    // T75: el ajuste «Animales por persona» de todos los santuarios, 5 por defecto.
    expect(total).toBe(5 * 12);
    for (const e of ESPECIES_S2) expect(plan.get(e.id), e.id).toBeGreaterThanOrEqual(2);
    const nivel = (t: string) => ESPECIES_S2.filter((e) => S2_POPULATION.level[e.id] === t).reduce((a, e) => a + plan.get(e.id)!, 0);
    expect(nivel("presa")).toBeGreaterThan(nivel("meso"));
    expect(nivel("meso")).toBeGreaterThan(nivel("apice"));
    expect(nivel("presa") / total).toBeGreaterThan(LEVEL_SHARE.presa - 0.15);
    // Más personas, más animales.
    expect([...faunaS2Plan(3, 20).values()].reduce((a, b) => a + b, 0)).toBe(60);
  });

  it("viven: siempre en el agua de la esfera y fuera de las burbujas; los del fondo, en el fondo; cazan, comen y nacen", () => {
    const f = new FaunaAbisal(ESFERA, () => [SOL]);
    expect(f.bichos.length).toBe(60);
    // T75: en los oasis de las fuentes (a tamaño real ×2, si no, no se encontrarían en la esfera).
    for (const b of f.bichos) expect(Math.min(...f.fuentes.map((q) => Math.hypot(b.x - q.x, b.z - q.z))), b.id).toBeLessThan(OASIS_M * 1.6);
    expect(f.fuentes.length).toBe(3);
    const pos0 = new Map(f.nadadores().map((q) => [q.id, q]));
    let t = 0;
    // Cuatro días de juego a 20 fotogramas por segundo, 1 día = 10 min.
    const dt = 0.05;
    const dd = dt / 600;
    let comiendo = 0;
    for (let i = 0; i < 4 * 600 * 20; i++) {
      t += dt;
      f.paso(dt, dd, t);
      if (i % 200 !== 0) continue;
      for (const q of f.nadadores()) {
        const d = Math.hypot(q.x - ESFERA.c.x, q.y - ESFERA.c.y, q.z - ESFERA.c.z);
        expect(d, `${q.id} t=${t}`).toBeLessThan(ESFERA.r);
        expect(Math.hypot(q.x - SOL.x, q.y - SOL.y, q.z - SOL.z), `${q.id} en la burbuja`).toBeGreaterThan(SOL.r);
        const e = ESPECIES_S2.find((x) => x.id === q.especie)!;
        if (e.modo === "fondo" || e.modo === "fuente") expect(q.y, q.id).toBeLessThan(ESFERA.c.y - ESFERA.r * 0.6);
        if (q.gesto === "comer") comiendo++;
      }
    }
    const cazas = f.eventos.filter((e) => e.que === "caza");
    expect(cazas.length).toBeGreaterThan(0);
    for (const c of cazas) expect(ESPECIES_S2.find((e) => e.id === c.cazador)?.caza, c.texto).toContain(c.presa);
    expect(f.eventos.some((e) => e.que === "nace")).toBe(true);
    expect(comiendo).toBeGreaterThan(0);
    // Los productores siguen ahí (la cadena se sostiene).
    for (const a of ALIMENTOS_S2) expect(f.kg[a.id], a.id).toBeGreaterThan(0);
    // Se han movido.
    const movidos = f.nadadores().filter((q) => {
      const p = pos0.get(q.id);
      return p && Math.hypot(q.x - p.x, q.z - p.z) > 5;
    });
    expect(movidos.length).toBeGreaterThan(10);
  });
});
