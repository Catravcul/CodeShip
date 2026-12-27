import { describe, expect, it } from "vitest";
import { COMANDANTE, MAPA } from "../data/mapa";
import { RADIO } from "../data/partida";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import { GRUPOS_REALES } from "@modules/fauna/data/grupos-reales";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { FaunaCampo } from "./fauna-campo";
import { BOSQUE, LIBRE, MONTANA, Terreno, solaresPunto } from "./terreno";

const CUANTOS = [2, 3, 4, 5, 6, 7, 8];
const terrenos = new Map(CUANTOS.map((n) => [n, new Terreno(n)]));
const cada = (f: (t: Terreno, n: number) => void) => terrenos.forEach((t, n) => f(t, n));
const d = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe("el mapa de la guerra (Berón 2026-12-27)", () => {
  it("nadie va recto a la base de otro: hay monte o bosque en medio, y el camino da un rodeo", () => {
    cada((t, n) => t.bases.forEach((b, i) => {
      const otra = t.bases[(i + 1) % n]!;
      expect(t.recto(b.x, b.z, otra.x, otra.z, true), `${n}`).toBe(false);
      const pie = t.distancia(b.x, b.z, otra);
      expect(pie, `${n}`).toBeLessThan(Infinity);
      expect(pie / d(b, otra), `${n}`).toBeGreaterThan(1.05);
    }));
  });
  it("hay más de una vía: cerrado cualquier punto clave, se sigue llegando", () => {
    for (const n of [2, 3, 4, 8]) {
      const t = terrenos.get(n)!;
      for (const p of t.puntos) {
        const sin: Terreno = Object.assign(Object.create(Terreno.prototype), { ...t, celdas: t.celdas.slice(), campos: new Map() });
        for (let j = 0; j < t.lado; j++) for (let i = 0; i < t.lado; i++) if (Math.hypot(t.medio(i) - p.x, t.medio(j) - p.z) < COMANDANTE.claroM) sin.celdas[j * t.lado + i] = MONTANA;
        expect(sin.distancia(t.bases[0]!.x, t.bases[0]!.z, t.bases[1]!), `${n}: ${p.x}, ${p.z}`).toBeLessThan(Infinity);
      }
    }
  }, 20000);
  it("a todo lo abierto se llega andando, y hay montes, bosques y campo de sobra", () => {
    cada((t, n) => {
      const c = t.campoA(t.bases[0]!.x, t.bases[0]!.z);
      const cuenta = [0, 0, 0, 0];
      t.celdas.forEach((v, k) => {
        cuenta[v]!++;
        if (v === LIBRE) expect(c[k]).toBeGreaterThanOrEqual(0);
      });
      const total = (Math.PI * t.radio ** 2) / MAPA.celdaM ** 2;
      expect(cuenta[LIBRE]! / total, `${n}`).toBeGreaterThan(0.3);
      expect(cuenta[LIBRE]! / total, `${n}`).toBeLessThan(0.75);
      expect(cuenta[BOSQUE]! / total, `${n}`).toBeGreaterThan(0.08);
    });
  });
  it("es el mismo para todos: cada bando tiene sus puntos clave igual de lejos", () => {
    cada((t, n) => {
      const cerca = t.bases.map((b, i) => Math.min(...solaresPunto(t.puntos[1 + i]!).map((q) => t.distancia(q.x, q.z, b))));
      expect(Math.max(...cerca) - Math.min(...cerca), `${n}`).toBeLessThan(16);
    });
  });
  it("el comandante del agua es mayor que cualquier edificio, y sus solares caben a su alrededor sin pisarse", () => {
    expect(COMANDANTE.radioM).toBeGreaterThan(Math.max(...Object.values(RADIO)));
    const mayor = Math.max(...Object.entries(RADIO).filter(([k]) => k !== "principal").map(([, r]) => r));
    cada((t, n) => {
      const todos = t.puntos.flatMap(solaresPunto);
      todos.forEach((s, i) => {
        expect(t.libre(s.x, s.z)).toBe(true);
        for (const b of t.bases) expect(d(s, b), `${n}`).toBeGreaterThan(MAPA.claroBaseM + mayor);
        for (const o of todos.slice(i + 1)) expect(d(s, o), `${n}`).toBeGreaterThan(mayor * 2 + 2);
      });
    });
  });
  it("los animales: especies con figura, en grupos reales, siempre en campo abierto", () => {
    for (const s of SANTUARIOS_GUERRA) for (const f of s.fauna) {
      expect(figuraDeEspecie(f.especie), f.especie).toBeDefined();
      const g = GRUPOS_REALES[f.especie]!;
      expect(f.n, f.especie).toBeGreaterThanOrEqual(g.min);
      expect(f.n, f.especie).toBeLessThanOrEqual(g.max);
    }
    const t = terrenos.get(2)!;
    const fauna = new FaunaCampo(t, ["sabana", "polo-dragon"]);
    expect(new Set(fauna.animales.map((a) => a.especie)).size).toBeGreaterThan(5);
    const [a] = fauna.animales;
    const de = { x: a!.x + 3, z: a!.z };
    for (let i = 0; i < 300; i++) {
      fauna.avanza(0.1, [{ ...de, r: 1 }]);
      for (const x of fauna.animales) expect(t.libre(x.x, x.z)).toBe(true);
    }
    expect(d(a!, de)).toBeGreaterThan(8);
    // Beside what stays there, it calms down: no turning back and forth.
    let vueltas = 0;
    for (let i = 0; i < 600; i++) {
      const yaw = a!.yaw;
      fauna.avanza(1 / 60, [{ ...de, r: 9 }]);
      if (i > 300 && Math.cos(a!.yaw - yaw) < 0) vueltas++;
    }
    expect(vueltas).toBeLessThan(3);
  });
});
