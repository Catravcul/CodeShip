import { describe, expect, it } from "vitest";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { nivel } from "../data/ejercito";
import { RIVAL } from "../data/partida";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import type { Animal } from "./fauna-campo";
import { Partida, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const guerra = (santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false, nacidos: true });
const guerreros = (p: Partida, b = 0) => p.unidades.filter((u) => u.bando === b && u.profesion === "guerrero");
const adulto = (p: Partida, especie: string, lado = 0): Animal => p.fauna.animales.find((a) => a.especie === especie && !a.cria && a.manada.casa.lado === lado)!;
/** Puts them near an animal, on ground they can stand on. */
const junto = (p: Partida, us: readonly UnidadGuerra[], a: Animal) => {
  for (const u of us) Object.assign(u, p.terreno.pisable(a.x + 6, a.z + 3));
  p.avanza(0.6);
};

describe("el duelo amistoso con los animales del santuario (Berón 2026-12-27)", () => {
  it("nadie les hace caso ni ellos a nadie si no se les reta", () => {
    const p = guerra();
    const leon = adulto(p, "leon");
    junto(p, guerreros(p), leon);
    p.avanza(10);
    expect(p.fauna.animales.every((a) => !a.duelo)).toBe(true);
    expect(guerreros(p).every((u) => u.energia === nivel(1).energia)).toBe(true);
  });
  it("retado, responde; sin energía se tumba, su especie cuenta como vencida una vez, y al rato vuelve entero con los suyos", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const us = guerreros(p);
    const gacela = adulto(p, "gacela-thomson");
    junto(p, us, gacela);
    p.sucesos = [];
    p.mandar(b, us.map((u) => u.id), { id: gacela.id });
    for (let i = 0; i < 300 && !b.vencidos.length; i++) p.avanza(0.1);
    expect(b.vencidos).toEqual(["gacela-thomson"]);
    expect(us.some((u) => u.energia < nivel(1).energia)).toBe(true);
    const v = p.sucesos.filter((s) => s.tipo === "vencido");
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ bando: 0, especie: "gacela-thomson", primera: true });
    // Play is no alarm.
    expect(p.sucesos.some((s) => s.tipo === "ataque")).toBe(false);
    const caido = p.fauna.animales.find((a) => a.duelo?.descansa)!;
    expect(p.duelos.puede(caido)).toBe(false);
    // Its own still answer; once they are left in peace, it rests and gets up.
    for (const u of us) Object.assign(u, { x: b.x, z: b.z, orden: { tipo: "quieto" } });
    p.avanza(DUELO_FAUNA.olvidaS + DUELO_FAUNA.descansaS + 2);
    expect(p.duelos.puede(caido)).toBe(true);
    expect(p.duelos.energia(caido)).toBe(nivel(1).energia);
    expect(p.bandos[1]!.vencidos).toEqual([]);
  });
  it("las crías no juegan: mandados a una, van a un adulto de su grupo", () => {
    const p = guerra();
    const us = guerreros(p);
    const cria = p.fauna.animales.find((a) => a.especie === "leon" && a.cria && a.manada.casa.lado === 0)!;
    // (Beside the grown one they will go to: from behind the kopje nobody sees it.)
    junto(p, us, p.duelos.siguiente(cria)!);
    p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: cria.id });
    const o = us[0]!.orden;
    expect(o.tipo).toBe("atacar");
    const a = p.fauna.animales.find((x) => o.tipo === "atacar" && x.id === o.a)!;
    expect([a.cria, a.manada]).toEqual([false, cria.manada]);
  });
  it("si llega un rival, dejan el duelo y le hacen frente", () => {
    const p = guerra();
    const us = guerreros(p);
    const elefante = adulto(p, "elefante-africano");
    junto(p, us, elefante);
    p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: elefante.id });
    p.avanza(1);
    const otro = guerreros(p, 1)[0]!;
    Object.assign(otro, { x: us[0]!.x + 2, z: us[0]!.z });
    p.avanza(3);
    expect(otro.energia).toBeLessThan(nivel(1).energia);
    expect(us.every((u) => u.descansa > 0 || u.orden.tipo === "quieto")).toBe(true);
  });
  it("vencido de camino a otro hábitat, su grupo lo espera y sigue con él", () => {
    const p = guerra();
    const viajan = p.fauna.manadas.filter((m) => m.visita && m.casa.lado === 0);
    for (const m of viajan) m.falta = 0;
    p.fauna.avanza(0.1);
    for (let i = 0; i < 200; i++) p.fauna.avanza(0.1);
    const uno = p.fauna.animales.find((a) => a.manada === viajan[0] && !a.cria)!;
    p.duelos.siente(uno, 1, 9999);
    const antes = { x: uno.manada.x, z: uno.manada.z };
    p.avanza(DUELO_FAUNA.descansaS / 2);
    expect({ x: uno.manada.x, z: uno.manada.z }).toEqual(antes);
    p.avanza(200);
    expect(Math.hypot(uno.x - uno.manada.x, uno.z - uno.manada.z)).toBeLessThan(45);
  });
  it("dejado en paz, olvida el duelo y se recupera", () => {
    const p = guerra();
    const elefante = adulto(p, "elefante-africano");
    const us = guerreros(p).slice(0, 1);
    junto(p, us, elefante);
    p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: elefante.id });
    p.avanza(4);
    expect(p.duelos.energia(elefante)).toBeLessThan(nivel(1).energia);
    p.mandar(p.bandos[0]!, us.map((u) => u.id), p.bandos[0]!);
    p.avanza(DUELO_FAUNA.olvidaS + 3);
    expect(elefante.duelo).toBeUndefined();
  });
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("a cada especie de %s se la puede vencer donde vive, también a la del agua", (santuario) => {
    const especies = new Set(SANTUARIOS_GUERRA.find((s) => s.escenario === santuario)!.habitats.flatMap((h) => h.fauna.map((f) => f.especie)));
    for (const e of especies) {
      const p = guerra(santuario);
      const b = p.bandos[0]!;
      const us = p.unidades.filter((u) => u.bando === 0);
      const a = adulto(p, e);
      junto(p, us, a);
      for (let i = 0; i < 900 && !b.vencidos.length; i++) {
        for (const u of us) u.energia = 9999; // (an abomination's blow is too much for them)
        if (i % 20 === 0) p.mandar(b, us.map((u) => u.id), { id: a.id });
        p.avanza(0.1);
      }
      expect(b.vencidos, e).toEqual([e]);
    }
  });
  it("el rival también se enfrenta a los animales de su tierra", () => {
    for (const s of SANTUARIOS_GUERRA) {
      const p = guerra(s.escenario);
      const r = new Rival(p, p.bandos[1]!);
      // (the other side, that nobody plays, must not be beaten before the hunts are over)
      p.edificios.find((e) => e.bando === 0 && e.tipo === "principal")!.solidez = 1e9;
      const hay = new Set(s.habitats.flatMap((h) => h.fauna.map((f) => f.especie))).size;
      while (p.tiempo < 600 && p.ganador === undefined && p.bandos[1]!.vencidos.length < Math.min(hay, RIVAL.caza.especies)) (p.avanza(0.5), r.piensa());

      expect(p.bandos[1]!.vencidos.length).toBeGreaterThanOrEqual(3);
    }
  }, 60000);
});
