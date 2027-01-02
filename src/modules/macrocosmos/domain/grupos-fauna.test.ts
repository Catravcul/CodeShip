import { describe, expect, it } from "vitest";
import { abominacionDe } from "../data/abominaciones";
import { nivel } from "../data/ejercito";
import { ABOMINACION, energiaManada, haVencido, idAbominacion, nivelGrupo } from "../data/grupos-fauna";
import { hechizo } from "../data/hechizos";
import { ENTRENA, HECHIZOS_DE_FAUNA } from "../data/hechizos-fauna";
import { FORMACION, HEROE } from "../data/heroes";
import { HABITATS } from "../data/mapa";
import { RIVAL } from "../data/partida";
import { quimeraDe } from "../data/quimeras";
import { SANTUARIOS_GUERRA, TIERRAS_ANTERIORES } from "../data/santuarios-guerra";
import { energiaLlena } from "./duelos-fauna";
import type { Manada } from "./fauna-campo";
import { Partida, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const guerra = (santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false, nacidos: true });
const grupo = (p: Partida, especie: string): Manada => p.fauna.manadas.find((m) => m.especie === especie && m.casa.lado === 0)!;
/** The group of its land's abomination, in its lair. */
const terrible = (p: Partida): Manada => p.fauna.manadas.find((m) => m.con === "abominacion" && m.casa.lado === 0)!;
/** So many of a level, beside a group and sent to the first of it. */
const retan = (p: Partida, m: Manada, n: 1 | 3 | 5 | 7, cuantos: number): readonly UnidadGuerra[] => {
  const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, profesion: string, i: number, jefe?: number) => UnidadGuerra };
  const us = Array.from({ length: cuantos }, (_, i) => nace.call(p, p.bandos[0], Math.min(n, 5), "guerrero", i, n >= 3 ? i % 2 : undefined));
  const a = m.grupo.find((x) => !x.cria)!;
  // (A final boss is born at level 1 and grows: here, grown already.)
  for (const u of us) Object.assign(u, p.terreno.pisable(a.x + 6, a.z + 3), { nivel: n, energia: nivel(n).energia });
  p.avanza(0.6);
  p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: a.id });
  return us;
};
const todosRendidos = (m: Manada): boolean => m.grupo.every((a) => a.cria || a.duelo?.descansa);
const vence = (especie: string, n: 1 | 3 | 5 | 7, cuantos: number, santuario = "sabana", entrenaS = 0): boolean => venceA((p) => grupo(p, especie), n, cuantos, santuario, entrenaS);
const venceA = (cual: (p: Partida) => Manada, n: 1 | 3 | 5 | 7, cuantos: number, santuario: string, entrenaS: number): boolean => {
  const p = guerra(santuario);
  const m = cual(p);
  for (let t = 0; t < entrenaS; t++) p.duelos.avanza(1);
  const us = retan(p, m, n, cuantos);
  for (let i = 0; i < 1200 && !todosRendidos(m) && us.some((u) => !u.descansa); i++) p.avanza(0.1);
  return todosRendidos(m);
};

/** Also the lands of before: one may fight on them. */
const TIERRAS = [...SANTUARIOS_GUERRA, ...TIERRAS_ANTERIORES];

describe("los grupos de animales (Berón 2026-12-30)", () => {
  it.each(TIERRAS)("$escenario: los hay de solo animales, con quimera y, uno solo, con abominación", (s) => {
    const con = s.habitats.flatMap((h) => h.fauna.map((f) => f.con));
    expect(con.filter((c) => c === "abominacion")).toHaveLength(1);
    expect(con.filter((c) => c === "quimera").length).toBeGreaterThanOrEqual(2);
    // Enough of the easy ones to begin with, before going for a chimera.
    const faciles = new Set(s.habitats.flatMap((h) => h.fauna.filter((f) => !f.con).map((f) => f.especie)));
    expect(faciles.size).toBeGreaterThanOrEqual(RIVAL.caza.antes);
    // One alone is no group: nobody goes with it.
    for (const h of s.habitats) for (const f of h.fauna) if (f.con) expect(f.n, f.especie).toBeGreaterThan(1);
    expect(abominacionDe(s.escenario)!.id).toBe(idAbominacion(s.escenario));
  });
  it.each(TIERRAS)("$escenario: la abominación tiene su guarida, solo para ella y los suyos (Berón 2026-12-31)", (s) => {
    const suya = HABITATS.huecos.findIndex((h) => h.nucleo === "guarida");
    s.habitats.forEach((h, q) => expect(h.fauna.map((f) => f.con === "abominacion"), h.id).toEqual(q === suya ? [true] : h.fauna.map(() => false)));
  });
  it.each(TIERRAS)("$escenario: quien va con un grupo es de esa tierra, está con los suyos y no pisa a nadie", ({ escenario, habitats }) => {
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
  it.each(TIERRAS)("$escenario: en su guarida, la abominación no queda tapada por lo que hay en medio", ({ escenario }) => {
    const p = guerra(escenario);
    for (let i = 0; i < 120; i++) {
      p.fauna.avanza(1);
      for (const a of p.fauna.animales) if (a.grande === "abominacion") {
        const { x, z, nucleoM } = a.manada.casa;
        expect(a.z > z || Math.abs(a.x - x) > nucleoM, `${i}`).toBe(true);
      }
    }
  });
  it("la dificultad es del grupo: 1 y 2, solo animales; 3 y 4, con quimera; 5, con abominación", () => {
    for (const s of SANTUARIOS_GUERRA) for (const h of s.habitats) for (const f of h.fauna)
      expect(f.con === "abominacion" ? [5] : f.con ? [3, 4] : [1, 2], `${s.escenario} ${f.especie}`).toContain(nivelGrupo(f, energiaManada(f)));
    const p = guerra();
    expect([...["guepardo", "cebra", "jirafa", "nu"].map((e) => grupo(p, e)), terrible(p)].map((m) => m.nivel)).toEqual([1, 2, 3, 4, 5]);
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
  it.each(TIERRAS)("$escenario: el héroe del rival también encuentra a quién retar", ({ escenario }) => {
    const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: escenario, ia: true, heroe: "fausto" })), conJefes: false, nacidos: true });
    const b = p.bandos[1]!;
    const r = new Rival(p, b);
    const h = p.heroeDe(b)!;
    // (With nothing left to learn inside: it would train first.)
    h.heroe!.formadas.push(...FORMACION.map((f) => f.id));
    let reta = false;
    while (p.tiempo < 600 && p.ganador === undefined && !reta) (p.avanza(0.5), r.piensa(), (reta = h.orden.tipo === "atacar" && !!p.blanco(h.orden.a)?.a));
    expect(reta).toBe(true);
  }, 30000);
  it("cada clase pide más gente: tres recién llegados, los fáciles; una veintena o dos insignias, con quimera; dos jefes finales crecidos, la abominación, que ni las seis insignias solas pueden", () => {
    expect([vence("facoquero", 1, 3), vence("cebra", 1, 3), vence("cebra", 1, 8)]).toEqual([true, false, true]);
    // (Fifteen were enough before the chimeras freed themselves and struck all round.)
    expect([vence("jirafa", 1, 5), vence("jirafa", 1, 19), vence("jirafa", 3, 2)]).toEqual([false, true, true]);
    expect(([[1, 18], [3, 3], [3, 6], [5, 2]] as const).map(([n, k]) => venceA(terrible, n, k, "sabana", 0))).toEqual([false, false, false, true]);
  }, 30000);
  it.each(TIERRAS)("$escenario: ya entrenados del todo, dos de nivel 5 pueden con alguna quimera y dos de nivel 7 con la abominación", ({ escenario, habitats }) => {
    const con = (c: string) => [...new Set(habitats.flatMap((h) => h.fauna.filter((f) => f.con === c).map((f) => f.especie)))];
    expect(con("quimera").some((e) => vence(e, 5, 2, escenario, HEROE.niveles[2]! / ENTRENA.porS + 1))).toBe(true);
    expect(venceA(terrible, 7, 2, escenario, HEROE.niveles[4]! / ENTRENA.porS + 1)).toBe(true);
  }, 60000);
  it("a quien se rinde con un hechizo no le llega además el golpe", () => {
    const p = guerra();
    const m = grupo(p, "jirafa");
    const q = m.grupo.find((a) => a.grande)!;
    const [u] = retan(p, m, 1, 1);
    Object.assign(u!, { x: q.x + 1, z: q.z, energia: 1, orden: { tipo: "quieto" } });
    p.duelos.siente(q, u!.id, 1);
    q.duelo!.proximo = 0;
    p.sucesos.length = 0;
    p.duelos.avanza(0.1);
    expect(p.sucesos.filter((s) => s.tipo === "rendido")).toHaveLength(1);
  });
  it("la que lanza una cura que se queda solo la sigue sintiendo si no se va de allí", () => {
    const p = guerra("oasis");
    const m = p.fauna.manadas.find((x) => x.casa.lado === 0 && x.con === "abominacion")!;
    const a = m.grupo.find((x) => x.grande === "abominacion")!;
    p.duelos.siente(a, 1, 2000);
    const antes = a.duelo!.energia;
    p.duelos.ampara(a, hechizo("arbol-agua")!, a.x + 40, a.z, true);
    expect(a.duelo!.energia).toBe(antes);
    p.duelos.ampara(a, hechizo("arbol-agua")!, a.x, a.z, true);
    expect(a.duelo!.energia).toBeGreaterThan(antes);
  });
  it.each(TIERRAS)("$escenario: la quimera lleva un hechizo, como una insignia, y la abominación tres, como un Wendigo; los animales, ninguno", ({ escenario }) => {
    const { quimera, abominacion } = HECHIZOS_DE_FAUNA[escenario]!;
    expect([new Set(quimera).size, new Set(abominacion).size]).toEqual([1, 3]);
    for (const id of [...quimera, ...abominacion]) expect(hechizo(id), id).toBeDefined();
    for (const a of guerra(escenario).fauna.animales) expect(a.hechizos.length, a.especie).toBe(a.grande === "abominacion" ? 3 : a.grande ? 1 : 0);
  });
  it.each(TIERRAS)("$escenario: retadas, lanzan todos sus hechizos, y ningún edificio los siente", ({ escenario }) => {
    for (const cual of ["quimera", "abominacion"] as const) {
      const p = guerra(escenario);
      const m = p.fauna.manadas.find((x) => x.casa.lado === 0 && x.con === cual)!;
      const grande = m.grupo.find((a) => a.grande === cual)!;
      const [u] = retan(p, m, 5, 1);
      const solidez = p.edificios.map((e) => e.solidez);
      const lanzados = new Set<string>();
      p.sucesos.length = 0;
      for (let i = 0; i < 600 && lanzados.size < grande.hechizos.length; i++) {
        // (Hurt enough to need its healing.)
        u!.energia = 1e9;
        if (grande.duelo) grande.duelo.energia = 1000 * (cual === "abominacion" ? 1.5 : 0.3);
        p.avanza(0.1);
        for (const s of p.sucesos.splice(0)) if (s.tipo === "conjuro" && grande.hechizos.includes(s.hechizo)) lanzados.add(s.hechizo);
      }
      expect([...lanzados].sort(), cual).toEqual([...grande.hechizos].sort());
      expect(p.edificios.map((e) => e.solidez)).toEqual(solidez);
    }
  });
  it("un hechizo de un ser del mapa no toca a quien no lo retó, y uno que se queda deja de sentirse al volver la paz", () => {
    const p = guerra("oasis");
    const m = p.fauna.manadas.find((x) => x.casa.lado === 0 && x.con === "quimera")!;
    const q = m.grupo.find((a) => a.grande)!;
    const [u, otro] = [p.unidades.find((x) => x.bando === 0)!, p.unidades.find((x) => x.bando === 1)!];
    for (const x of [u, otro]) Object.assign(x, { x: q.x, z: q.z, energia: 90 });
    p.avanza(0.1);
    const antes = [u.energia, otro.energia];
    p.conjura(q, hechizo("vapor")!, 20, q.x, q.z);
    expect([u.energia, otro.energia]).toEqual(antes);
    m.rivales.add(u.id);
    p.conjura(q, hechizo("vapor")!, 20, q.x, q.z);
    expect([u.energia < antes[0]!, otro.energia]).toEqual([true, antes[1]]);
  });
  it("en paz, el de mayor nivel entrena a los suyos hasta su nivel: hasta 3 con quimera, hasta 5 con abominación, quimeras incluidas; las crías y los grupos sin nadie, no", () => {
    const p = guerra();
    const niveles = (e: string | Manada) => (typeof e === "string" ? grupo(p, e) : e).grupo.map((a) => (a.cria ? "cría" : a.nivel));
    const pasa = (s: number) => { for (let i = 0; i < s; i++) p.duelos.avanza(1); };
    const de = energiaLlena(terrible(p).grupo[0]!);
    pasa(HEROE.niveles[1]! / ENTRENA.porS + 1);
    expect([new Set(niveles("cebra")), new Set(niveles("jirafa"))]).toEqual([new Set([1]), new Set([2, 3])]);
    expect(energiaLlena(terrible(p).grupo[0]!)).toBeGreaterThan(de);
    pasa(HEROE.niveles[4]! / ENTRENA.porS + 1);
    expect([new Set(niveles("jirafa")), new Set(niveles("elefante-africano")), new Set(niveles(terrible(p)))]).toEqual([new Set([3]), new Set([3, "cría"]), new Set([5, "cría"])]);
    pasa(1000);
    expect(Math.max(...p.fauna.animales.map((a) => a.nivel))).toBe(5);
  });
  it("la que descansa de un duelo no entrena, y al crecer el grupo sube su marca en el mapa", () => {
    const p = guerra();
    const m = grupo(p, "jirafa");
    const q = m.grupo.find((a) => a.grande)!;
    expect(m.nivel).toBe(3);
    q.duelo = { energia: 0, reta: undefined, rivales: new Set(), calma: 0, descansa: 1e9, proximo: 0 };
    for (let i = 0; i < HEROE.niveles[2]! / ENTRENA.porS + 1; i++) p.duelos.avanza(1);
    expect(m.grupo[0]!.nivel).toBe(1);
    q.duelo = undefined;
    for (let i = 0; i < HEROE.niveles[2]! / ENTRENA.porS + 1; i++) p.duelos.avanza(1);
    expect([m.grupo[0]!.nivel, m.nivel]).toEqual([3, nivelGrupo(m, m.grupo.reduce((n, a) => n + (a.grande ? 0 : energiaLlena(a)), 0))]);
  });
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
    // (At that tier those who join are masters. Enough of them for the hunt and for the posts of the producers and the terminal it fills meanwhile.)
    for (let i = 0; i < 30; i++) nace.call(p, b, i % 2 ? 2 : 1, "guerrero", i);
    const r = new Rival(p, b);
    // (It goes; whether it wins at once is the luck of the duel: with 20 to 36 of them, now yes, now no.)
    const reta = () => p.fauna.animales.some((a) => a.grande === "quimera" && a.manada.casa.lado === b.lado && a.duelo);
    while (p.tiempo < 180 && !reta()) (p.avanza(0.5), r.piensa());
    expect(reta()).toBe(true);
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
