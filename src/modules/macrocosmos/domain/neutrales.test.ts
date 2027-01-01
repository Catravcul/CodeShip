import { describe, expect, it } from "vitest";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { nivel } from "../data/ejercito";
import { HUMANOS_HEROE } from "../data/heroes";
import { HECHIZOS } from "../data/hechizos";
import { ALIMENTA, NACEN, PACK, ROL_NEUTRAL, TITAN, comidaDe } from "../data/neutrales";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import { energiaLlena } from "./duelos-fauna";
import type { Animal } from "./fauna-campo";
import { Partida, enCampo, esNucleo, solidezDe, type Suceso } from "./partida";

const guerra = (santuario = "sabana", n = 2) => new Partida({ bandos: Array.from({ length: n }, (_, i) => ({ nombre: `B${i}`, santuario, ia: false, heroe: ["neo", "lale"][i] })), conJefes: false });
const de = (p: Partida, lado: number, grande: Animal["grande"]) => p.fauna.animales.filter((a) => a.grande === grande && a.manada.casa.lado === lado);
/** Runs the match until then, and tells what happened of that kind. */
const hasta = <T extends Suceso["tipo"]>(p: Partida, s: number, tipo: T): Extract<Suceso, { tipo: T }>[] => {
  const out: Extract<Suceso, { tipo: T }>[] = [];
  while (p.tiempo < s && p.ganador === undefined) (p.avanza(0.5), out.push(...p.sucesos.splice(0).filter((x): x is Extract<Suceso, { tipo: T }> => x.tipo === tipo)));
  return out;
};
/** On to right before a moment of the match, with nothing done meanwhile. */
const salta = (p: Partida, s: number) => {
  p.tiempo = s;
  for (const t of p.titanes!.todos) t.falta = Math.max(0, TITAN.primeroS - s);
};

describe("el bando neutral de Nevaeh (Berón 2026-12-31)", () => {
  it("quimeras, abominaciones y titanes no están al empezar, y sin ellas cada grupo es solo de animales", () => {
    const p = guerra();
    expect(p.fauna.animales.filter((a) => a.grande && !a.fuera)).toEqual([]);
    expect(Math.max(...p.fauna.manadas.map((m) => m.nivel))).toBeLessThanOrEqual(2);
    for (const a of p.fauna.animales.filter((x) => x.grande)) expect(p.duelos.puede(a)).toBe(false);
  });
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: nacen a su hora, entran por el borde y van a su puesto; el grupo sube de dificultad", (santuario) => {
    const p = guerra(santuario);
    const nacen = [...p.neutrales.nacen];
    expect(nacen.length).toBeGreaterThanOrEqual(6);
    salta(p, NACEN.quimera.primeraS - 1);
    p.avanza(1.5);
    const [q] = nacen[0]!.quienes as [Animal];
    expect(q.fuera).toBe("camino");
    expect(Math.hypot(q.x - q.manada.hogar.x, q.z - q.manada.hogar.z)).toBeGreaterThan(20);
    expect(p.duelos.puede(q)).toBe(false);
    const antes = q.manada.nivel;
    for (let s = 0; s < 90 && q.fuera; s++) p.avanza(1);
    expect(q.fuera).toBeUndefined();
    expect(q.manada.nivel).toBeGreaterThan(antes);
    // The rest, when their time comes.
    salta(p, NACEN.abominacion.primeraS);
    for (let s = 0; s < 90; s++) p.avanza(1);
    expect(p.fauna.animales.filter((a) => a.grande && a.grande !== "titan" && a.fuera)).toEqual([]);
    for (const a of p.fauna.animales) if (a.grande && a.grande !== "titan") expect(p.fauna.pisa(a.manada, a.x, a.z), a.especie).toBe(true);
    expect(p.fauna.manadas.filter((m) => m.nivel === 5)).toHaveLength(2);
  });
  it("a cada santuario le toca un titán de nivel 10, que ataca solo al suyo", () => {
    const p = guerra("sabana", 3);
    expect(p.titanes!.todos.map((t) => t.a.nivel)).toEqual([10, 10, 10]);
    // Only the first one comes.
    p.titanes!.todos.forEach((t) => (t.falta = t.lado ? Infinity : 0));
    const total = (b: number) => p.edificios.filter((e) => e.bando === b).reduce((n, e) => n + e.solidez, 0);
    const antes = [0, 1, 2].map(total);
    const fases = hasta(p, TITAN.duraS + 20, "titan").map((s) => [s.bando, s.fase]);
    expect(fases[0]).toEqual([0, "llega"]);
    expect(total(0)).toBeLessThan(antes[0]!);
    expect([total(1), total(2)]).toEqual(antes.slice(1));
  });
  it("gasta su energía él solo, desaparece y vuelve cuando ha descansado, todos a la vez aunque a uno lo venzan antes", () => {
    const p = guerra();
    p.titanes!.todos.forEach((t) => (t.falta = t.lado ? Infinity : 0));
    // (So that its buildings outlast it.)
    for (const e of p.edificios) e.solidez = 1e9;
    const fases = hasta(p, 2 * (TITAN.duraS + TITAN.descansaS) + 20, "titan").map((s) => s.fase);
    expect(fases.filter((f) => f === "llega")).toHaveLength(3);
  });
  it("los suyos le hacen frente sin que nadie se lo mande; vencido, todos los que lucharon aprenden y se va", () => {
    const p = guerra();
    const t = p.titanes!.todos[0]!;
    t.falta = 0;
    p.avanza(TITAN.bajaS + 1);
    const u = p.unidades.find((x) => x.bando === 0 && enCampo(x) && !x.heroe)!;
    Object.assign(u, p.terreno.pisable(t.a.x + 15, t.a.z));
    p.trampa(p.bandos[0]!, "invencible", true);
    t.a.duelo!.energia = TITAN.energia;
    while (p.tiempo < 60 && !t.a.manada.rivales.has(u.id)) p.avanza(0.5);
    expect(t.a.manada.rivales.has(u.id)).toBe(true);
    t.a.duelo!.energia = 1;
    t.quitado = TITAN.energia * TITAN.merito;
    p.sucesos = [];
    p.avanza(1);
    expect(p.sucesos).toContainEqual(expect.objectContaining({ tipo: "titan", fase: "vencido", bando: 0 }));
    expect([t.a.fuera, u.nivel]).toEqual(["lejos", 2]);
    // No species of the map: it opens nothing.
    expect(p.bandos[0]!.vencidos).toEqual([]);
  });
  it("los titanes atacan también los núcleos: pueden dejar fuera a un santuario", () => {
    const p = guerra();
    p.titanes!.todos.forEach((t) => (t.falta = t.lado ? Infinity : 0));
    for (const e of p.edificios) if (e.bando === 0) e.solidez = 1;
    // (With nobody about to keep it busy: it goes for whoever is at its feet first.)
    for (const u of p.unidades) if (u.bando === 0 && enCampo(u)) u.descansa = 9999;
    hasta(p, TITAN.duraS, "titan");
    expect([p.bandos[0]!.fuera, p.ganador]).toEqual([true, 1]);
  });
  it("tras cada derrota vuelven con más: animales, luego quimeras, luego abominaciones, cada pack a por su santuario", () => {
    const p = guerra("sabana", 3);
    for (const n of [...p.neutrales.nacen]) for (const a of n.quienes) a.fuera = undefined;
    p.neutrales.nacen.length = 0;
    const t = p.titanes!.todos[0]!;
    for (const [asaltos, vienen] of [[0, []], [1, ["animal"]], [2, ["animal", "quimera"]], [3, ["abominacion", "animal", "quimera"]]] as const) {
      for (const o of p.titanes!.todos) Object.assign(o, { asaltos, juntos: false, falta: o.lado ? Infinity : PACK.antesS });
      for (const a of p.fauna.animales) Object.assign(a, { ataca: undefined, rastro: undefined, duelo: undefined });
      p.avanza(0.1);
      const van = p.fauna.animales.filter((a) => a.ataca !== undefined);
      expect([...new Set(van.map((a) => a.grande ?? "animal"))].sort()).toEqual(vienen);
      expect(van.every((a) => a.ataca === 0 && a.manada.casa.lado === 0 && !a.cria)).toBe(true);
    }
    // One sanctuary out: those of its land are shared among the titans left.
    p.bandos[2]!.fuera = true;
    for (const a of p.fauna.animales) Object.assign(a, { ataca: undefined, rastro: undefined, duelo: undefined });
    for (const o of p.titanes!.todos) Object.assign(o, { asaltos: 1, juntos: false, falta: PACK.antesS });
    p.avanza(0.1);
    expect(t.juntos).toBe(true);
    const suyos = p.fauna.animales.filter((a) => a.manada.casa.lado === 2 && a.ataca !== undefined);
    expect(new Set(suyos.map((a) => a.ataca))).toEqual(new Set([0, 1]));
  });
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("%s: el pack llega a la base, golpea, y al irse el titán vuelve a su hábitat", (santuario) => {
    const p = guerra(santuario);
    const t = p.titanes!.todos[0]!;
    p.titanes!.todos[1]!.falta = Infinity;
    Object.assign(t, { asaltos: 1, falta: PACK.antesS });
    p.trampa(p.bandos[0]!, "invencible", true);
    p.avanza(0.1);
    const van = p.fauna.animales.filter((a) => a.ataca === 0);
    expect(van.length).toBeGreaterThan(5);
    const llegan = new Set<number>();
    for (let s = 0; s < 150; s++) {
      p.avanza(1);
      for (const a of van) if (a.duelo && a.duelo.proximo > p.tiempo - 2) llegan.add(a.id);
    }
    expect(llegan.size / van.length).toBeGreaterThan(0.9);
    t.a.duelo!.energia = 1;
    for (let s = 0; s < 330; s++) { t.falta = Math.max(t.falta, 200); p.avanza(1); }
    for (const a of van) {
      expect([a.ataca, a.fuera, a.rastro], a.especie).toEqual([undefined, undefined, undefined]);
      // With its group, wherever that is now (it may be on its way to the pool).
      expect(Math.hypot(a.x - a.manada.x, a.z - a.manada.z), a.especie).toBeLessThan(a.manada.anchoM + 30);
    }
  });
  it("un hechizo los frena y los calla; los de casa se levantan aunque los suyos estén fuera con el titán", () => {
    const p = guerra();
    const m = p.fauna.manadas.find((x) => x.especie === "leon" && x.casa.lado === 0)!;
    const [a, casa] = m.grupo.filter((x) => !x.cria && !x.grande) as [Animal, Animal];
    casa.duelo = { energia: 0, reta: undefined, rivales: new Set(), calma: 0, descansa: 5, proximo: 0 };
    Object.assign(p.titanes!.todos[0]!, { falta: PACK.antesS, asaltos: 1 });
    p.avanza(0.1);
    expect([a.ataca, casa.ataca]).toEqual([0, undefined]);
    a.duelo!.frenada = { hasta: p.tiempo + 5, paso: 0 };
    const { x, z } = a;
    p.avanza(3);
    expect([a.x, a.z]).toEqual([x, z]);
    p.avanza(3);
    expect(Math.hypot(a.x - x, a.z - z)).toBeGreaterThan(1);
    expect(casa.duelo).toBeUndefined();
  });
  it("la gente y las defensas les responden solas; vencido, uno del pack descansa, cuenta como vencido y vuelve a casa", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const a = p.fauna.animales.find((x) => x.especie === "leon" && !x.cria && x.manada.casa.lado === 0)!;
    Object.assign(p.titanes!.todos[0]!, { falta: 1, asaltos: 1 });
    p.avanza(0.1);
    expect(a.ataca).toBe(0);
    const us = p.unidades.filter((u) => u.bando === 0 && enCampo(u));
    const u = us[0]!;
    Object.assign(a, p.terreno.pisable(u.x + 5, u.z));
    a.duelo!.energia = 30;
    for (let s = 0; s < 30 && !a.duelo!.descansa; s++) p.avanza(0.5);
    expect(a.duelo!.descansa).toBeGreaterThan(0);
    expect(b.vencidos).toContain("leon");
  });
  it("si casi nadie le hizo frente, el titán se va cansado, no vencido; un hechizo de un aliado también lo cansa", () => {
    const p = new Partida({ bandos: [0, 1, 2].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false, heroe: ["neo", "lale", "karen"][i], grupo: i === 2 ? 1 : 0 })), conJefes: false });
    p.titanes!.todos.forEach((t) => (t.falta = t.lado ? Infinity : 0));
    p.avanza(TITAN.bajaS + 1);
    const t = p.titanes!.todos[0]!;
    const u = p.unidades.find((x) => x.bando === 1 && x.heroe)!;
    Object.assign(u, { x: t.a.x + 3, z: t.a.z });
    const cual = HECHIZOS.find((h) => h.donde === "propio" && h.efecto.fuerza && h.radioM)!;
    u.hechizos = [cual.id];
    p.trampa(p.bandos[1]!, "recursos", true);
    expect(p.lanzar(p.bandos[1]!, u.id, cual.id).ok).toBe(true);
    expect(t.quitado).toBeGreaterThan(0);
    expect(hasta(p, TITAN.duraS + 20, "titan").filter((s) => s.bando === 0).map((s) => s.fase)).toEqual(["llega", "seVa"]);
  });
  it("con más gente que animales por alimentar, uno da de comer y los demás van con él", () => {
    const p = guerra();
    const us = p.unidades.filter((u) => u.bando === 0 && enCampo(u) && u.plantilla === undefined);
    const [a] = p.fauna.manadas.find((m) => m.especie === "guepardo" && m.casa.lado === 0)!.grupo as [Animal];
    a.duelo = { energia: 0, reta: undefined, rivales: new Set(), calma: 0, descansa: 100, proximo: 0 };
    Object.assign(us[0]!, p.terreno.pisable(a.x + 6, a.z + 3));
    p.avanza(0.6);
    p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: a.id });
    expect(us.map((u) => u.orden.tipo).sort()).toEqual(["alimentar", ...us.slice(1).map(() => "ir")]);
  });
  it("los que nacen a la vez no van uno dentro de otro, ni todas las tierras en el mismo paso", () => {
    const p = guerra("sabana", 3);
    expect(new Set(p.neutrales.nacen.map((n) => n.enS)).size).toBe(p.neutrales.nacen.length);
    salta(p, NACEN.abominacion.primeraS - 0.1);
    const { quienes } = p.neutrales.nacen.find((n) => n.cual === "abominacion" && n.lado === 0)!;
    for (let s = 0; s < 12; s++) p.avanza(1);
    const van = quienes.filter((a) => a.fuera === "camino");
    expect(van.length).toBeGreaterThan(1);
    for (const x of van) for (const y of van) if (x !== y) expect(Math.hypot(x.x - y.x, x.z - y.z)).toBeGreaterThan(8);
  });
  it("vencido el grupo, los que lo retaron le dan de comer y se recupera antes; sin comida, tarda", () => {
    const con = (alimentos: number) => {
      const p = guerra();
      const b = p.bandos[0]!;
      // Only what they feed it counts here: nobody cooks or eats at home meanwhile.
      (p as unknown as { pasoComida(): void }).pasoComida = () => undefined;
      const us = p.unidades.filter((u) => u.bando === 0 && enCampo(u));
      const [a] = p.fauna.manadas.find((m) => m.especie === "guepardo" && m.casa.lado === 0)!.grupo as [Animal];
      for (const u of us) Object.assign(u, p.terreno.pisable(a.x + 6, a.z + 3));
      p.avanza(0.6);
      for (const e of p.edificios) if (e.bando === 0) e.obra = esNucleo(e.tipo) ? 1 : 0.5;
      b.recursos.alimentos = alimentos;
      p.mandar(b, us.map((u) => u.id), { id: a.id });
      while (p.tiempo < 60 && !a.duelo?.descansa) p.avanza(0.1);
      const cayo = p.tiempo;
      while (p.tiempo < 400 && a.duelo) p.avanza(0.5);
      return { tarda: p.tiempo - cayo, queda: b.recursos.alimentos, comen: p.sucesos.filter((s) => s.tipo === "alimentado").length, quietos: us.every((u) => u.orden.tipo === "quieto"), pide: comidaDe(energiaLlena(a)) };
    };
    const si = con(100);
    expect(si).toMatchObject({ comen: 1, quietos: true, queda: 100 - si.pide });
    expect(si.tarda).toBeLessThan(ALIMENTA.descansaS + 15);
    const no = con(0);
    expect(no).toMatchObject({ comen: 0, quietos: true, queda: 0 });
    expect(no.tarda).toBeGreaterThan(DUELO_FAUNA.descansaS - 1);
  });
  it("los grupos neutrales rotan de rol con cada jornada, en paz; las crías y quien va solo no tienen", () => {
    const p = guerra();
    const m = p.fauna.manadas.find((x) => x.especie === "nu")!;
    const roles = () => m.grupo.filter((a) => !a.fuera).map((a) => a.rol);
    const antes = roles();
    expect(new Set(antes).size).toBeGreaterThan(2);
    for (let s = 0; s <= ROL_NEUTRAL.jornadaS; s++) p.duelos.avanza(1);
    roles().forEach((r, i) => expect(r).not.toBe(antes[i]));
    for (const a of p.fauna.animales) if (a.cria || a.manada.grupo.length === 1) expect(a.rol).toBeUndefined();
  });
  it("en su grupo están los del mundo abierto que nadie juega: recorren los hábitats y cambian de rol", () => {
    const p = guerra();
    const { gente } = p.neutrales;
    expect(gente.map((g) => g.id).sort()).toEqual(HUMANOS_HEROE.map((h) => h.id).filter((id) => id !== "neo" && id !== "lale").sort());
    const antes = gente.map((g) => ({ x: g.x, z: g.z, rol: g.rol }));
    for (let s = 0; s < 1200; s++) {
      p.neutrales.avanza(0, 0.2);
      if (s % 50 === 0) for (const g of gente) expect(p.terreno.tipo(g.x, g.z), `${g.id} ${s}`).not.toBe(1);
    }
    expect(gente.filter((g, i) => Math.hypot(g.x - antes[i]!.x, g.z - antes[i]!.z) > 20).length).toBeGreaterThan(gente.length * 0.8);
    expect(gente.filter((g, i) => g.rol !== antes[i]!.rol).length).toBeGreaterThan(gente.length * 0.5);
  });
  it("un titán puede más que nadie del mapa", () => {
    expect(TITAN.energia).toBeGreaterThan(nivel(8).energia);
    expect(TITAN.fuerza).toBeGreaterThan(nivel(5).energia * DUELO_FAUNA.golpe);
  });
});
