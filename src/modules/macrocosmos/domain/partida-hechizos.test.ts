import { describe, expect, it, vi } from "vitest";
import { COMBATE, nivel } from "../data/ejercito";
import { FORMA_LIBERADA, HECHIZOS, HECHIZOS_DE_JEFE, HECHIZO_DE_INSIGNIA, hechizo } from "../data/hechizos";
import { CANSA, PARTIDA } from "../data/partida";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import { anima, especialesDe, furiaDe, hechizosDeRol, pasoDe, sienteDe, type Hechizado } from "./hechizos";
import { Partida, type BandoGuerra, type UnidadGuerra } from "./partida";

const dos = (ia: readonly [boolean, boolean] = [false, false], santuario = "sabana") =>
  new Partida({ bandos: ia.map((x, i) => ({ nombre: `B${i}`, santuario, ia: x })), conJefes: true });
const suya = (p: Partida, b = 0) => p.unidades.filter((u) => u.bando === b);
/** Someone inside each of that side's buildings that has nobody: whoever attends it (Berón 2026-12-31 14:03), come for that. */
const atendidos = (p: Partida, b = 0) => {
  for (const e of p.edificios.filter((x) => x.bando === b && x.obra >= 1 && !p.atiende(x)))
    Object.assign((p as unknown as { nace: (b: BandoGuerra, n: 1, para: undefined, i: number) => UnidadGuerra }).nace(p.bandos[b]!, 1, undefined, 0), { trabaja: e.id, plantilla: e.id, x: e.x, z: e.z, horas: { trabajo: -1e6, libre: 0, despierto: 0 } });
};
/** What each Wendigo casts in these tests: more than it knows in a match, to try every kind of spell. */
const PRUEBA: Readonly<Record<string, readonly string[]>> = {
  "wendigo-sabana": ["esfera-tierra", "cadenas-espinas", "temblor-raices", "corteza"], "wendigo-sabana-ella": ["esfera-fuego", "cadenas-espinas", "savia", "polen"],
  wendigo: ["esfera-agua", "ventisca", "aullido", "hambre"], "wendigo-ella": ["esfera-aire", "ventisca", "manto-escarcha", "astas-hielo"],
};
/** A Wendigo grown to level 5, whole. */
const crecido = (p: Partida, u: UnidadGuerra): UnidadGuerra => (Object.assign(u, { nivel: 5, hechizos: PRUEBA[u.secundario!.id]! }), Object.assign(u, { energia: p.lleno(u) }));
/** The side's final boss of that index, called, grown to its last level and on the field at (0, 32), the middle's open ground, alone with whom the test puts beside it. */
function conJefe(p: Partida, jefe: number, b = 0): UnidadGuerra {
  const bando = p.bandos[b]!;
  Object.assign(bando.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
  bando.investigadas.push("grimorio");
  expect(p.reclutar(bando, 5, "guerrero", jefe)).toEqual({ ok: true });
  p.avanza(PARTIDA.reclutaS[5]! + 1);
  const u = suya(p, b).find((x) => x.secundario)!;
  crecido(p, u);
  for (const o of p.unidades) if (o !== u) o.descansa = 9999;
  // Held where it stands, so each test says who is where.
  Object.assign(u, { x: 0, z: 32, calma: 0, frenada: { hasta: 1e9, paso: 0 } });
  return u;
}
/** One of the other side, awake, there, with that much energy, held and silent until the test lets it go. After placing them, one step of the match (`quieta`) puts everyone where the match looks for them. */
function rival(p: Partida, i: number, x: number, z: number, energia = 1e4, b = 1): UnidadGuerra {
  const o = suya(p, b)[i]!;
  // (a pilot: the warriors feel less of each blow)
  return Object.assign(o, { profesion: "explorador" as const, descansa: 0, x, z, energia, calma: 0, frenada: { hasta: 1e9, paso: 0 }, callada: 1e9 });
}

const quieta = (p: Partida) => p.avanza(PARTIDA.pasoS);

describe("los hechizos de la guerra (Berón 2026-12-27)", () => {
  it("cuántos especiales sabe cada uno (Berón 2026-12-30 15:34): residentes 0, insignias 1, guardianes 2, Wendigos 3 con su forma liberada y héroes 4; los adeptos, la esfera de su santuario", () => {
    expect(new Set(HECHIZOS.map((h) => h.id)).size).toBe(HECHIZOS.length);
    for (const h of HECHIZOS) {
      expect(h.donde !== "lugar" || h.alcanceM! > 0, h.id).toBe(true);
      // A passive one costs nothing and is felt again before what it leaves is over.
      if (h.donde === "pasivo") {
        expect([h.coste, h.duraS], h.id).toEqual([{}, undefined]);
        for (const x of [h.efecto.abriga, h.efecto.anima, h.efecto.frena]) if (x) expect(x.s, h.id).toBeGreaterThan(h.cadaS!);
      } else expect(h.enfriaS, h.id).toBeGreaterThan(0);
      // One that stays is felt more than once.
      if (h.duraS) expect(h.cadaS! > 0 && h.cadaS! < h.duraS, h.id).toBe(true);
    }
    for (const s of SANTUARIOS_GUERRA) {
      expect(hechizo(`esfera-${s.esfera}`), s.escenario).toBeDefined();
      expect(hechizosDeRol(s.escenario, "adepto", 2)).toEqual([`esfera-${s.esfera}`]);
      expect(hechizosDeRol(s.escenario, "guerrero", 2)).toEqual([]);
      expect(hechizosDeRol(s.escenario, "adepto", 1)).toEqual([]);
      const sabe = (quien: 1 | 2 | 3 | 4 | 5 | "heroe", jefe = 0) => ([1, 3, 4, 5, 8] as const).map((n) => new Set(especialesDe(s.escenario, quien, jefe, n)).size);
      for (const n of [1, 2] as const) expect(sabe(n), s.escenario).toEqual([0, 0, 0, 0, 0]);
      for (const [i, x] of s.insignias.entries()) {
        expect(sabe(3, i), x.nombre).toEqual([0, 1, 1, 1, 1]);
        expect(hechizo(HECHIZO_DE_INSIGNIA[x.especie]!), x.nombre).toBeDefined();
      }
      for (const i of [0, 1]) expect(sabe(4, i), `${s.escenario} ${i}`).toEqual([0, 0, 1, 1, 2]);
      // (and its freed form, from the third)
      for (const [i, x] of (s.jefes ?? []).entries()) {
        expect(sabe(5, i), x.nombre).toEqual([0, 1, 1, 2, 2]);
        expect(HECHIZOS_DE_JEFE[x.modelo]).toHaveLength(2);
      }
      expect(sabe("heroe")).toEqual([0, 1, 2, 2, 4]);
      for (const id of [...especialesDe(s.escenario, "heroe", 0, 8), ...[0, 1].flatMap((i) => [...especialesDe(s.escenario, 4, i, 8), ...especialesDe(s.escenario, 5, i, 8)])]) expect(hechizo(id), id).toBeDefined();
    }
    // The pole's carry the blizzard; the savanna's, the chains of thorns.
    for (const i of [0, 1]) expect([especialesDe("polo-dragon", 5, i, 5)[0], especialesDe("sabana", 5, i, 5)[0]]).toEqual(["ventisca", "cadenas-espinas"]);
  });

  it("un hechizo pasivo no se lanza: actúa solo a su alrededor, no se suma a otro igual y se acaba al alejarse", () => {
    const p = dos();
    const b = p.bandos[0]!;
    for (const o of p.unidades) o.descansa = 9999;
    const nace = (n: number, jefe: number) => (p as unknown as { nace(b: unknown, n: number, o: string, i: number, jefe: number): UnidadGuerra }).nace(b, n, "guerrero", 0, jefe);
    const de = (especie: string) => SANTUARIOS_GUERRA[0]!.insignias.findIndex((x) => x.especie === especie);
    const [leon, pangolin] = [nace(3, de("leon")), nace(3, de("pangolin-terrestre"))];
    expect([leon.hechizos, pangolin.hechizos]).toEqual([["rugido"], ["piel-dura"]]);
    const cerca = Object.assign(suya(p)[0]!, { descansa: 0, x: 8, z: 32 });
    Object.assign(leon, { x: 0, z: 32 });
    Object.assign(pangolin, { x: 60, z: 32 });
    expect(p.puedeLanzar(b, leon.id, "rugido")).toEqual({ ok: false, motivo: "no" });
    p.avanza(1.1);
    expect([furiaDe(cerca, p.tiempo), furiaDe(leon, p.tiempo), furiaDe(pangolin, p.tiempo)]).toEqual([1.15, 1.15, 1]);
    expect([sienteDe(pangolin, p.tiempo), sienteDe(cerca, p.tiempo)]).toEqual([0.7, 1]);
    Object.assign(cerca, { x: 60, z: 40 });
    p.avanza(2.5);
    expect(furiaDe(cerca, p.tiempo)).toBe(1);
    expect(b.recursos.energia).toBeGreaterThan(0);
  });

  it("lo que anima: de varios a la vez, lo mejor de cada uno, y cada uno se acaba a su hora", () => {
    const u: Hechizado = {};
    anima(u, { anima: { s: 6, paso: 1.8 } }, 0);
    const pasos = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => {
      anima(u, { anima: { s: 1.2, paso: 1.2, fuerza: 1.15 } }, t);
      return pasoDe(u, t);
    });
    expect(pasos).toEqual([1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 1.2, 1.2, 1.2]);
    expect([furiaDe(u, 8), furiaDe(u, 10), pasoDe(u, 10)]).toEqual([1.15, 1, 1]);
  });

  it("una esfera se lanza a un sitio a su alcance: gasta a los rivales que coge, se paga y tarda en volver a estar lista", () => {
    const p = dos();
    const w = conJefe(p, 0);
    const b = p.bandos[0]!;
    const h = hechizo("esfera-tierra")!;
    expect(w.hechizos[0]).toBe(h.id);
    const dentro = rival(p, 0, 20, 32);
    const borde = rival(p, 1, 20 + h.radioM - 0.5, 32);
    const fuera = rival(p, 2, 20 + h.radioM + 3, 32);
    quieta(p);
    expect(p.lanzar(b, w.id, "ventisca", { x: 20, z: 32 })).toEqual({ ok: false, motivo: "no" });
    expect(p.lanzar(b, dentro.id, h.id, { x: 20, z: 32 })).toEqual({ ok: false, motivo: "no" });
    expect(p.lanzar(b, w.id, h.id, { x: h.alcanceM! + 2, z: 32 })).toEqual({ ok: false, motivo: "lejos" });
    expect(p.lanzar(b, w.id, h.id)).toEqual({ ok: false, motivo: "lejos" });
    p.sucesos = [];
    expect(p.lanzar(b, w.id, h.id, { x: 20, z: 32 })).toEqual({ ok: true });
    // A Wendigo's strongest blow is a twentieth of its energy by its share of the body; the rock spends that many times it.
    const golpe = nivel(5).energia * COMBATE.golpe * 0.8 * h.efecto.fuerza!;
    expect(1e4 - dentro.energia).toBeCloseTo(golpe);
    expect(1e4 - borde.energia).toBeCloseTo(golpe);
    expect(fuera.energia).toBe(1e4);
    expect(p.sucesos.find((s) => s.tipo === "conjuro")).toMatchObject({ bando: 0, hechizo: h.id, a: [20, 32] });
    expect(p.puedeLanzar(b, w.id, h.id, { x: 20, z: 32 })).toEqual({ ok: false, motivo: "enfria" });
    // Another of its spells waits only a moment.
    expect(p.puedeLanzar(b, w.id, "corteza")).toEqual({ ok: false, motivo: "enfria" });
    p.avanza(1.1);
    expect(p.puedeLanzar(b, w.id, "corteza")).toEqual({ ok: true });
    b.recursos.energia = 0;
    expect(p.puedeLanzar(b, w.id, "corteza")).toEqual({ ok: false, motivo: "energia" });
    b.recursos.energia = 100;
    expect(p.lanzar(b, w.id, "corteza")).toEqual({ ok: true });
    expect(b.recursos.energia).toBeCloseTo(100 - hechizo("corteza")!.coste.energia!, 0);
    p.avanza(h.enfriaS);
    expect(p.puedeLanzar(b, w.id, h.id, { x: 20, z: 32 })).toEqual({ ok: true });
  });

  it("a quien aturde no puede golpear, y a quien ata no puede andar, mientras dura", () => {
    const p = dos();
    const w = conJefe(p, 0);
    const b = p.bandos[0]!;
    const o = rival(p, 0, 1.5, 32, 1e6);
    Object.assign(w, { energia: 1e6, proximo: 1e9 });
    o.callada = undefined;
    quieta(p);
    // Earth stuns: beside the Wendigo, it does not strike it while that lasts.
    expect(p.lanzar(b, w.id, "esfera-tierra", { x: 1.5, z: 32 })).toEqual({ ok: true });
    const antes = w.energia;
    p.avanza(hechizo("esfera-tierra")!.efecto.calla! - 0.3);
    expect(w.energia).toBe(antes);
    p.avanza(3);
    expect(w.energia).toBeLessThan(antes);
    // Thorns hold: told to go, it stays while they last, and then it goes.
    p.avanza(2);
    const cadenas = hechizo("cadenas-espinas")!;
    Object.assign(o, { x: 12, z: 32, energia: 1e6, frenada: undefined, callada: 1e9 });
    quieta(p);
    const turnos = vi.spyOn(p as unknown as { surte: () => void }, "surte");
    expect(p.lanzar(b, w.id, cadenas.id, { x: 12, z: 32 })).toEqual({ ok: true });
    expect(p.zonas).toHaveLength(1);
    p.mandar(p.bandos[1]!, [o.id], { x: 12, z: -32 });
    p.avanza(cadenas.duraS! - 0.5);
    expect(Math.hypot(o.x - 12, o.z - 32)).toBeLessThan(1);
    // Felt once a second while it stays.
    expect(1e6 - o.energia).toBeGreaterThan(nivel(5).energia * COMBATE.golpe * 0.8 * cadenas.efecto.fuerza! * (cadenas.duraS! - 1.5));
    p.avanza(4);
    expect(p.zonas).toHaveLength(0);
    // One turn a second while it stays, the one of its cast among them: none as it ends.
    expect(turnos).toHaveBeenCalledTimes(cadenas.duraS! / cadenas.cadaS!);
    expect(Math.hypot(o.x - 12, o.z - 32)).toBeGreaterThan(5);
  });

  it("los hechizos sobre uno mismo y los suyos: recobrar energía, golpear más fuerte, sentir menos y devolver energía a los de alrededor", () => {
    // The pole's Wendigo: its hunger gives it energy back and makes its sphere spend more.
    const p = dos([false, false], "polo-dragon");
    const w = conJefe(p, 0);
    const b = p.bandos[0]!;
    const lleno = p.lleno(w);
    const o = rival(p, 0, 20, 32);
    quieta(p);
    w.energia = lleno * 0.2;
    expect(p.lanzar(b, w.id, "hambre")).toEqual({ ok: true });
    expect(w.energia).toBeCloseTo(lleno * (0.2 - CANSA.hechizo + hechizo("hambre")!.efecto.recobra!));
    p.avanza(1.1);
    expect(p.lanzar(b, w.id, "esfera-agua", { x: 20, z: 32 })).toEqual({ ok: true });
    expect(1e4 - o.energia).toBeCloseTo(nivel(5).energia * COMBATE.golpe * 0.8 * hechizo("esfera-agua")!.efecto.fuerza! * hechizo("hambre")!.efecto.furia!.fuerza);

    // The savanna's: his bark makes him feel less; her sap gives energy back to her own round her, not to the rival.
    const q = dos();
    const el = conJefe(q, 0);
    expect(q.lanzar(q.bandos[0]!, el.id, "corteza")).toEqual({ ok: true });
    const pega = rival(q, 0, 1.5, 32, 1e5);
    pega.callada = undefined;
    el.proximo = 1e9;
    const antes = el.energia;
    q.avanza(1.3);
    const golpe = nivel(1).energia * COMBATE.golpe;
    expect(antes - el.energia).toBeGreaterThan(0);
    expect(antes - el.energia).toBeLessThan(golpe * 0.8 * 0.5);
    expect(pega.descansa).toBe(0);

    const r = dos();
    const ella = conJefe(r, 1);
    const amigo = Object.assign(suya(r, 0).find((u) => u.nivel === 1)!, { descansa: 0, x: 4, z: 34, energia: 10, calma: 0 });
    const otro = rival(r, 0, 5, 30, 10);
    otro.descansa = 0;
    Object.assign(otro, { orden: { tipo: "quieto" } });
    quieta(r);
    amigo.energia = 10;
    otro.energia = 10;
    expect(r.lanzar(r.bandos[0]!, ella.id, "savia")).toEqual({ ok: true });
    expect(amigo.energia).toBeCloseTo(10 + r.lleno(amigo) * hechizo("savia")!.efecto.cura!);
    expect(otro.energia).toBeLessThanOrEqual(10);
  });

  it("la misma esfera, en manos de un maestro hechicero, gasta mucho menos que en las de un Wendigo, y la lanza él solo", () => {
    const p = dos();
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
    b.grado = 3;
    b.investigadas.push("cuidado-animales", "yoga");
    b.vencidos.push("leon", "cebra", "nu", "elefante-africano", "jirafa");
    p.construir(b, "convivencia");
    p.avanza(40);
    atendidos(p);
    expect(p.reclutar(b, 2, "adepto")).toEqual({ ok: true });
    p.avanza(PARTIDA.reclutaS[2]! + 1);
    const m = suya(p).find((u) => u.nivel === 2)!;
    expect(m.hechizos).toEqual(["esfera-tierra", "transformacion"]);
    for (const o of p.unidades) if (o !== m) o.descansa = 9999;
    Object.assign(m, { x: 0, z: 32, calma: 0 });
    const o = rival(p, 0, 12, 32);
    p.sucesos = [];
    p.avanza(1.5);
    const esfera = p.sucesos.find((s) => s.tipo === "conjuro");
    expect(esfera).toMatchObject({ bando: 0, hechizo: "esfera-tierra" });
    // A master sorcerer's strongest blow: a twentieth of its level's energy by its share of invocation.
    const deMaestro = nivel(2).energia * COMBATE.golpe * 0.9 * hechizo("esfera-tierra")!.efecto.fuerza!;
    const deWendigo = nivel(5).energia * COMBATE.golpe * 0.8 * hechizo("esfera-tierra")!.efecto.fuerza!;
    expect(1e4 - o.energia).toBeGreaterThanOrEqual(deMaestro - 1e-6);
    expect(deMaestro * 5).toBeLessThan(deWendigo);
  });

  it("el Wendigo del rival lanza los suyos sin que nadie se lo diga; el de un jugador espera la orden", () => {
    for (const ia of [true, false]) {
      const p = dos([ia, false]);
      const w = conJefe(p, 0);
      rival(p, 0, 10, 32, 1e6);
      rival(p, 1, 12, 33, 1e6);
      p.sucesos = [];
      p.avanza(6);
      const lanzados = p.sucesos.filter((s) => s.tipo === "conjuro" && s.bando === 0);
      expect(lanzados.length > 0, `ia ${ia}`).toBe(ia);
      expect(w.descansa).toBe(0);
    }
  });
});

describe("la forma liberada de los Wendigos, hechizo pasivo (Berón 2026-12-27 12:11)", () => {
  it("sale en su forma humana; al bajar de la mitad de su energía se libera solo: la recobra entera y golpea el doble; pasado el combate, vuelve", () => {
    const p = dos();
    const w = conJefe(p, 0);
    const b = p.bandos[0]!;
    const lleno = p.lleno(w);
    const o = rival(p, 0, 20, 32, 1e6);
    quieta(p);
    expect(w.liberado).toBeFalsy();
    const esfera = () => {
      Object.assign(o, { energia: 1e6, calma: 0 });
      expect(p.lanzar(b, w.id, "esfera-tierra", { x: 20, z: 32 })).toEqual({ ok: true });
      const gasta = 1e6 - o.energia;
      p.avanza(hechizo("esfera-tierra")!.enfriaS + 0.1);
      return gasta;
    };
    const humano = esfera();
    // Over the limit, whoever it has before it, it stays as it is.
    w.energia = lleno * (FORMA_LIBERADA.limite + 0.05);
    p.avanza(1);
    expect(w.liberado).toBeFalsy();
    p.sucesos = [];
    // Tired of its own doings, in peace, neither: only a fight frees it.
    w.energia = lleno * (FORMA_LIBERADA.limite - 0.05);
    w.calma = 99;
    p.avanza(0.2);
    expect(w.liberado).toBeFalsy();
    w.energia = lleno * (FORMA_LIBERADA.limite - 0.05);
    w.calma = 0;
    p.avanza(0.2);
    expect(w.liberado).toBe(true);
    expect(w.energia).toBe(lleno);
    expect(p.sucesos.filter((x) => x.tipo === "liberado")).toEqual([{ tipo: "liberado", bando: 0, id: w.id, x: w.x, z: w.z }]);
    expect(esfera()).toBeCloseTo(humano * FORMA_LIBERADA.poder);
    // Nobody strikes it and it strikes nobody: the calm lasts, and it is a man again, ready for another time.
    w.proximo = 0;
    w.conjura = 0;
    p.avanza(FORMA_LIBERADA.calmaS + 1);
    expect(w.liberado).toBe(false);
    expect(esfera()).toBeCloseTo(humano);
  });
  it("un golpe que lo dejaría a cero lo libera en vez de rendirlo; liberado no recobra otra vez, y a cero se rinde y vuelve humano", () => {
    const p = dos();
    const w = conJefe(p, 1);
    const lleno = p.lleno(w);
    const pega = rival(p, 0, 1.5, 32, 1e6);
    Object.assign(pega, { nivel: 5, callada: undefined });
    w.proximo = 1e9;
    w.energia = 1;
    for (let i = 0; i < 30 && !w.liberado; i++) p.avanza(0.1);
    expect(w.liberado).toBe(true);
    expect(w.descansa).toBe(0);
    expect(w.energia).toBeGreaterThan(lleno * 0.5);
    // Freed, under the limit again: nothing comes back; spent, it gives up.
    w.energia = lleno * 0.1;
    p.avanza(0.3);
    expect(w.energia).toBeLessThanOrEqual(lleno * 0.1);
    w.energia = 1;
    for (let i = 0; i < 30 && w.descansa === 0; i++) p.avanza(0.1);
    expect(w.descansa).toBeGreaterThan(0);
    expect(w.liberado).toBeFalsy();
  });
  it("liberado no vuelve a su forma humana hasta recuperarse (Berón 13:49): sigue así, en paz, hasta tener la energía entera; el héroe, aunque llegue al nivel 5, no se libera", () => {
    const p = dos();
    const w = conJefe(p, 0);
    const lleno = p.lleno(w);
    quieta(p);
    Object.assign(w, { energia: lleno * 0.3, calma: 0 });
    p.avanza(0.2);
    expect(w.liberado).toBe(true);
    // The fight spent it: the calm of the freed form passes and it is freed still, getting its energy back.
    Object.assign(w, { energia: lleno * 0.2, proximo: 0, conjura: 0, calma: 0 });
    p.avanza(FORMA_LIBERADA.calmaS + 4);
    expect(w.liberado).toBe(true);
    expect(w.energia).toBeGreaterThan(lleno * 0.2);
    expect(w.energia).toBeLessThan(lleno);
    // Whole again: a man once more, and under the limit another time, it frees itself again.
    p.avanza(0.8 / PARTIDA.recuperaS + 1);
    expect(w.energia).toBe(lleno);
    expect(w.liberado).toBe(false);
    Object.assign(w, { energia: lleno * 0.3, calma: 0 });
    p.avanza(0.2);
    expect(w.liberado).toBe(true);
    const h = suya(p).find((u) => u.heroe);
    if (h) {
      Object.assign(h, { descansa: 0, nivel: 5, x: 30, z: 32 });
      h.energia = p.lleno(h) * 0.2;
      p.avanza(0.3);
      expect(h.liberado).toBeFalsy();
    }
  });
});
