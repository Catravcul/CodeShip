import { describe, expect, it } from "vitest";
import { abominacionDe } from "../data/abominaciones";
import { nivel } from "../data/ejercito";
import { ABOMINACION, haVencido, idAbominacion, nivelGrupo } from "../data/grupos-fauna";
import { FORMACION } from "../data/heroes";
import { quimeraDe } from "../data/quimeras";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import type { Manada } from "./fauna-campo";
import { deUnaVez, experienciaDuelo, nivelHeroe } from "./heroe";
import { Partida, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const guerra = (santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false });
const grupo = (p: Partida, especie: string): Manada => p.fauna.manadas.find((m) => m.especie === especie && m.casa.lado === 0)!;
/** So many of a level, beside a group and sent to the first of it. */
const retan = (p: Partida, m: Manada, n: 1 | 3 | 5, cuantos: number): readonly UnidadGuerra[] => {
  const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, profesion: string, i: number, jefe?: number) => UnidadGuerra };
  const us = Array.from({ length: cuantos }, (_, i) => nace.call(p, p.bandos[0], n, "guerrero", i, n >= 3 ? i % 2 : undefined));
  const a = m.grupo.find((x) => !x.cria)!;
  // (A final boss is born at level 1 and grows: here, grown already.)
  for (const u of us) Object.assign(u, p.terreno.pisable(a.x + 6, a.z + 3), { nivel: n, energia: nivel(n).energia });
  p.avanza(0.6);
  p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: a.id });
  return us;
};
const todosRendidos = (m: Manada): boolean => m.grupo.every((a) => a.cria || a.duelo?.descansa);
const vence = (especie: string, n: 1 | 3 | 5, cuantos: number): boolean => {
  const p = guerra();
  const m = grupo(p, especie);
  const us = retan(p, m, n, cuantos);
  for (let i = 0; i < 1200 && !todosRendidos(m) && us.some((u) => !u.descansa); i++) p.avanza(0.1);
  return todosRendidos(m);
};

describe("los grupos de animales (Berón 2026-12-30)", () => {
  it.each(SANTUARIOS_GUERRA)("$escenario: los hay de solo animales, con quimera y, uno solo, con abominación", (s) => {
    const con = s.habitats.flatMap((h) => h.fauna.map((f) => f.con));
    expect(con.filter((c) => c === "abominacion")).toHaveLength(1);
    expect(con.filter((c) => c === "quimera").length).toBeGreaterThanOrEqual(2);
    // Enough of the easy ones for the masters, who ask for so many species.
    const faciles = new Set(s.habitats.flatMap((h) => h.fauna.filter((f) => !f.con).map((f) => f.especie)));
    expect(faciles.size).toBeGreaterThanOrEqual(nivel(2).animales!);
    // One alone is no group: nobody goes with it.
    for (const h of s.habitats) for (const f of h.fauna) if (f.con) expect(f.n, f.especie).toBeGreaterThan(1);
    expect(abominacionDe(s.escenario)!.id).toBe(idAbominacion(s.escenario));
  });
  it.each(SANTUARIOS_GUERRA)("$escenario: quien va con un grupo es de esa tierra, está con los suyos y no pisa a nadie", ({ escenario, habitats }) => {
    const p = guerra(escenario);
    for (const m of p.fauna.manadas) {
      const f = habitats[m.casa.hueco]!.fauna.find((x) => x.especie === m.especie)!;
      const grandes = m.grupo.filter((a) => a.grande);
      expect(m.grupo).toHaveLength(f.n + (f.con === "abominacion" ? 1 + ABOMINACION.quimeras : f.con ? 1 : 0));
      expect(grandes.map((a) => a.especie)).toEqual(f.con === "quimera" ? [quimeraDe(escenario)!.id] : f.con ? [idAbominacion(escenario), ...Array.from({ length: ABOMINACION.quimeras }, () => quimeraDe(escenario)!.id)] : []);
      // The chimeras of an abomination, by its side: one sees them together.
      if (f.con === "abominacion") for (const q of grandes.slice(1)) expect(Math.hypot(q.x - grandes[0]!.x, q.z - grandes[0]!.z), escenario).toBeLessThan(20);
      for (const q of grandes) {
        expect(p.terreno.habitatEn(q.x, q.z)).toBe(m.casa);
        const cerca = Math.min(...p.fauna.animales.filter((a) => a !== q).map((a) => Math.hypot(a.x - q.x, a.z - q.z)));
        expect(cerca, m.especie).toBeGreaterThan(2.5);
      }
    }
  });
  it("la dificultad es del grupo: 1 y 2, solo animales; 3 y 4, con quimera; 5, con abominación", () => {
    for (const s of SANTUARIOS_GUERRA) for (const h of s.habitats) for (const f of h.fauna)
      expect(f.con === "abominacion" ? [5] : f.con ? [3, 4] : [1, 2], `${s.escenario} ${f.especie}`).toContain(nivelGrupo(f));
    const p = guerra();
    expect(["guepardo", "cebra", "jirafa", "nu", "leon"].map((e) => grupo(p, e).nivel)).toEqual([1, 2, 3, 4, 5]);
    expect(ABOMINACION.energia).toBe(nivel(5).energia);
  });
  it("retado uno, responde el grupo entero, quien va con él también; las crías y los demás grupos, no", () => {
    const p = guerra();
    const m = grupo(p, "elefante-africano");
    p.avanza(5);
    expect(p.fauna.animales.some((a) => a.duelo)).toBe(false);
    p.duelos.siente(m.grupo[0]!, p.unidades.find((u) => u.bando === 0)!.id, 1);
    expect(m.grupo.filter((a) => a.duelo).map((a) => a.id)).toEqual(m.grupo.filter((a) => !a.cria).map((a) => a.id));
    expect(m.grupo.some((a) => a.cria)).toBe(true);
    expect(p.fauna.animales.filter((a) => a.duelo && a.manada !== m)).toEqual([]);
  });
  it("van todos a por quien los retó, y se calman juntos cuando se va", () => {
    const p = guerra();
    const m = grupo(p, "cebra");
    const [u] = retan(p, m, 1, 1);
    const golpes = new Set<number>();
    const { duelos } = p;
    const de = (duelos as unknown as { p: { responde(id: number, f: number, a: { id: number }): void } }).p;
    const antes = de.responde.bind(de);
    de.responde = (id, f, a) => (golpes.add(a.id), (u!.energia = 100), antes(id, f, a));
    p.avanza(8);
    expect(golpes.size).toBe(m.grupo.length);
    Object.assign(u!, { x: p.bandos[0]!.x, z: p.bandos[0]!.z, orden: { tipo: "quieto" } });
    p.avanza(12);
    expect(m.grupo.filter((a) => a.duelo && !a.duelo.descansa)).toEqual([]);
    expect(m.rivales.size === 0 || m.grupo.some((a) => a.duelo?.descansa)).toBe(true);
  });
  it("en los grupos más anchos también vienen todos, aunque se rete al de la punta", () => {
    const p = guerra();
    for (const m of p.fauna.manadas.filter((x) => x.casa.lado === 0 && x.donde !== "agua" && x.grupo.some((a) => a.grande))) {
      const grande = m.grupo.find((a) => a.grande)!;
      const lejos = (a: { x: number; z: number }) => Math.hypot(a.x - grande.x, a.z - grande.z);
      const punta = m.grupo.filter((a) => !a.cria && !a.grande).sort((x, y) => lejos(y) - lejos(x))[0]!;
      const u = p.unidades.find((x) => x.bando === 0)!;
      Object.assign(u, p.terreno.pisable(punta.x + (punta.x - grande.x) * 0.1, punta.z + (punta.z - grande.z) * 0.1), { orden: { tipo: "quieto" }, energia: 1e9 });
      const antes = lejos(u);
      p.duelos.siente(punta, u.id, 1);
      p.duelos.avanza(0.1);
      expect(grande.duelo!.reta, m.especie).toBe(u.id);
      for (let i = 0; i < 50; i++) p.duelos.avanza(0.1);
      expect(lejos(u), m.especie).toBeLessThan(Math.max(antes - 5, 12));
    }
  });
  it("en paz el grupo, olvida a quien lo retó, aunque quede uno descansando", () => {
    const p = guerra();
    const m = grupo(p, "cebra");
    p.duelos.siente(m.grupo[0]!, 1, 9999);
    expect(m.rivales.size).toBe(1);
    p.avanza(12);
    expect(m.grupo[0]!.duelo!.descansa).toBeGreaterThan(0);
    expect(m.rivales.size).toBe(0);
  });
  it("vencer a una abominación sube un nivel, no cuatro", () => {
    expect(nivelHeroe(experienciaDuelo(ABOMINACION.energia, 0))).toBeGreaterThan(3);
    for (const e of [0, 100, 300, 500]) expect(nivelHeroe(e + deUnaVez(e, experienciaDuelo(ABOMINACION.energia, 0)))).toBe(nivelHeroe(e) + 1);
    expect(deUnaVez(0, 20)).toBe(20);
  });
  it.each(SANTUARIOS_GUERRA)("$escenario: el héroe del rival también encuentra a quién retar", ({ escenario }) => {
    const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: escenario, ia: true, heroe: "fausto" })), conJefes: false });
    const b = p.bandos[1]!;
    const r = new Rival(p, b);
    // (With nothing left to learn inside: it would train first.)
    p.heroeDe(b)!.heroe!.formadas.push(...FORMACION.map((f) => f.id));
    while (p.tiempo < 600 && p.ganador === undefined && !p.heroeDe(b)?.heroe?.duelos.size) (p.avanza(0.5), r.piensa());
    expect(p.heroeDe(b)!.heroe!.duelos.size).toBeGreaterThan(0);
  }, 30000);
  it("cada clase pide más gente: tres recién llegados, los fáciles; una docena o dos insignias, con quimera; un jefe final crecido, la abominación, que ni las seis insignias solas pueden", () => {
    expect([vence("facoquero", 1, 3), vence("cebra", 1, 3), vence("cebra", 1, 8)]).toEqual([true, false, true]);
    expect([vence("jirafa", 1, 5), vence("jirafa", 1, 14), vence("jirafa", 3, 2)]).toEqual([false, true, true]);
    expect([vence("leon", 1, 18), vence("leon", 3, 3), vence("leon", 3, 6), vence("leon", 5, 1)]).toEqual([false, false, false, true]);
  }, 30000);
  it("vencer a una quimera abre las insignias y a una abominación, los guardianes; de cualquier tierra, y además de lo de siempre", () => {
    expect([haVencido(["leon", "quimera-reino"], "quimera"), haVencido(["quimera-reino"], "abominacion"), haVencido(["abominacion-fondo"], "abominacion"), haVencido([], "quimera")]).toEqual([true, false, true, false]);
    const p = guerra();
    const b = p.bandos[0]!;
    b.recursos = { energia: 9999, biomasa: 9999, materiaTecnica: 9999, alimentos: 9999, conocimiento: 9999 };
    const motivo = (n: 3 | 4) => { const r = p.puedeUnirse(b, n); return r.ok ? "" : r.motivo; };
    expect([motivo(3), motivo(4)]).toEqual(["grado", "grado"]);
    b.grado = 3;
    expect([motivo(3), motivo(4)]).toEqual(["quimera", "abominacion"]);
    b.vencidos.push("quimera-oasis");
    expect([motivo(3), motivo(4)]).toEqual(["", "abominacion"]);
    b.vencidos.push("abominacion-sabana");
    expect(motivo(4)).toBe("");
  });
  it("el rival va a por una quimera cuando le toca, con gente de sobra", () => {
    const p = guerra("polo-dragon");
    const b = p.bandos[1]!;
    b.grado = 2;
    b.vencidos.push("foca-anillada", "oso-polar", "zorro-artico");
    const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, profesion: string, i: number) => UnidadGuerra };
    for (let i = 0; i < 16; i++) nace.call(p, b, 1, "guerrero", i);
    const r = new Rival(p, b);
    while (p.tiempo < 180 && !haVencido(b.vencidos, "quimera")) (p.avanza(0.5), r.piensa());
    expect(haVencido(b.vencidos, "quimera")).toBe(true);
  });
  it("el rival no manda a los suyos donde hay una quimera o una abominación si no le toca", () => {
    const p = guerra("polo-dragon");
    const b = p.bandos[1]!;
    b.vencidos.push("foca-anillada", "oso-polar", "zorro-artico");
    const r = new Rival(p, b);
    // (Without its hero, who measures itself with them on its own.)
    while (p.tiempo < 110) (p.avanza(0.5), r.piensa());
    expect(p.fauna.animales.filter((a) => a.grande && a.duelo)).toEqual([]);
  });
});
