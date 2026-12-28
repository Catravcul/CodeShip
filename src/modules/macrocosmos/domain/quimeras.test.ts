import { describe, expect, it } from "vitest";
import { nivel } from "../data/ejercito";
import { QUIMERA, QUIMERAS, especiesDe, llevaQuimera, quimeraDe } from "../data/quimeras";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import type { Animal } from "./fauna-campo";
import { Partida, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const guerra = (santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false });
const suya = (p: Partida, especie: string): Animal => p.fauna.animales.find((a) => a.quimera && a.manada.especie === especie && a.manada.casa.lado === 0)!;
const junto = (p: Partida, us: readonly UnidadGuerra[], a: Animal) => {
  for (const u of us) Object.assign(u, p.terreno.pisable(a.x + 6, a.z + 3));
  p.avanza(0.6);
};
const reta = (p: Partida, us: readonly UnidadGuerra[], a: Animal, s: number) => {
  p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: a.id });
  for (let i = 0; i < s * 10 && !p.bandos[0]!.vencidos.length && us.some((u) => u.descansa === 0); i++) p.avanza(0.1);
};

describe("las quimeras (Berón 2026-12-28)", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: tiene la suya, mezcla de sus propios animales, con su modelo", async (escenario) => {
    const q = quimeraDe(escenario)!;
    expect(q.mezcla.length).toBeGreaterThanOrEqual(3);
    const hay = especiesDe(escenario);
    for (const m of q.mezcla) expect(hay, `${q.id}: ${m.especie}`).toContain(m.especie);
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    expect(existsSync(`public/modelos/guerra/${q.id}.glb.gz`)).toBe(true);
  });
  it("sus ids no se repiten", () => expect(new Set(QUIMERAS.map((q) => q.id)).size).toBe(QUIMERAS.length));
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: una y solo una en cada grupo de animales, junto a los suyos y sin pisar a nadie; ninguna con el que va solo", (escenario) => {
    const p = guerra(escenario);
    const deClase = new Map(SANTUARIOS_GUERRA.find((s) => s.escenario === escenario)!.habitats.flatMap((h) => h.fauna.map((f) => [`${h.id}|${f.especie}`, f] as const)));
    const habitats = SANTUARIOS_GUERRA.find((s) => s.escenario === escenario)!.habitats;
    for (const m of p.fauna.manadas) {
      const f = deClase.get(`${habitats[m.casa.hueco]!.id}|${m.especie}`)!;
      const qs = p.fauna.animales.filter((a) => a.manada === m && a.quimera);
      expect(qs.length, m.especie).toBe(llevaQuimera(f) ? 1 : 0);
      for (const q of qs) {
        expect(q.especie).toBe(quimeraDe(escenario)!.id);
        expect(p.terreno.habitatEn(q.x, q.z)).toBe(m.casa);
        const cerca = Math.min(...p.fauna.animales.filter((a) => a !== q).map((a) => Math.hypot(a.x - q.x, a.z - q.z)));
        expect(cerca, `${escenario} ${m.especie}`).toBeGreaterThan(2.5);
      }
    }
  });
  it("es de nivel 3, como una insignia: cuatro recién llegados no pueden con ella; diez, o dos insignias, sí", () => {
    expect(QUIMERA.energia).toBe(nivel(3).energia);
    const vence = (n: 1 | 3, cuantos: number): boolean => {
      const p = guerra();
      const q = suya(p, "cebra");
      const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, profesion: string, i: number, jefe?: number) => UnidadGuerra };
      const us = Array.from({ length: cuantos }, (_, i) => nace.call(p, p.bandos[0], n, "guerrero", i, n === 3 ? i : undefined));
      junto(p, us, q);
      reta(p, us, q, 120);
      return p.bandos[0]!.vencidos.length > 0;
    };
    expect([vence(1, 4), vence(1, 10), vence(3, 2)]).toEqual([false, true, true]);
  });
  it("sin retarla no hace caso a nadie, y vencido uno de su manada, nadie va a por ella sin que se le mande", () => {
    const p = guerra();
    const q = suya(p, "gacela-thomson");
    const us = p.unidades.filter((u) => u.bando === 0 && u.nivel === 1);
    const gacela = p.fauna.animales.find((a) => a.manada === q.manada && !a.quimera && !a.cria)!;
    junto(p, us, gacela);
    reta(p, us, gacela, 60);
    expect(p.bandos[0]!.vencidos).toEqual(["gacela-thomson"]);
    p.avanza(120);
    expect(q.duelo).toBeUndefined();
    expect(p.duelos.siguiente(q)).toBe(q);
  });
  it("vencida, descansa y su especie cuenta; quien la retó no sigue con su manada", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const q = suya(p, "leon");
    const us = p.unidades.filter((u) => u.bando === 0);
    junto(p, us, q);
    p.mandar(b, us.map((u) => u.id), { id: q.id });
    for (let i = 0; i < 2000 && !b.vencidos.length; i++) {
      for (const u of us) u.energia = 100;
      p.avanza(0.1);
    }
    expect(b.vencidos).toEqual(["quimera-sabana"]);
    expect(p.duelos.puede(q)).toBe(false);
    p.avanza(5);
    expect(p.fauna.animales.filter((a) => a.duelo && a !== q)).toEqual([]);
  });
  it("el rival no manda a los suyos contra una, aunque sea la única especie que le queda", () => {
    const p = guerra("polo-dragon");
    const b = p.bandos[1]!;
    b.vencidos.push("foca-anillada", "oso-polar", "reno", "zorro-artico");
    const r = new Rival(p, b);
    for (const a of p.fauna.animales) if (a.especie === "morsa") p.duelos.siente(a, 0, 9999);
    while (p.tiempo < 110) {
      for (const a of p.fauna.animales) if (a.especie === "morsa" && a.duelo) a.duelo.descansa = 60;
      p.avanza(0.5);
      r.piensa();
    }
    expect(p.fauna.animales.filter((a) => a.quimera && a.duelo)).toEqual([]);
  });
});
