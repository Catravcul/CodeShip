import { describe, expect, it } from "vitest";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { ataque } from "./ejercito";
import { fichaAnimal, fichaDe, juntos } from "./ficha";
import { gestoRetrato } from "./gesto-retrato";
import { Partida } from "./partida";

const dos = () => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false });
const suya = (p: Partida, b = 0) => p.unidades.find((u) => u.bando === b)!;

describe("la ficha de una unidad (Berón 2026-12-30 17:05)", () => {
  it("dice su energía, su golpe, su alcance y su paso, los mismos que mueven la partida", () => {
    const p = dos();
    const u = suya(p);
    p.ponRol(p.bandos[0]!, [u.id], "adepto");
    const f = fichaDe(p, u);
    expect(f).toMatchObject({ nivel: 1, energia: u.energia, lleno: p.lleno(u), animo: "paz", estados: [] });
    const a = ataque(p.comoBando(p.bandos[0]!), u, "invocacion");
    expect(f.golpe).toBeGreaterThanOrEqual(a.fuerza);
    expect(f.alcanceM).toBe(a.alcanceM);
    expect(f.pasoMs).toBeGreaterThan(0);
  });
  it("vale igual para un rival, y mirar no cambia nada de la partida", () => {
    const p = dos();
    const antes = JSON.stringify(p.unidades);
    for (const u of p.unidades) fichaDe(p, u);
    for (const a of p.fauna.animales) fichaAnimal(p, a);
    expect(JSON.stringify(p.unidades)).toBe(antes);
  });
  it("cuenta lo que le han hecho: frenada anda menos, aturdida lo dice, y al acabarse se borra", () => {
    const p = dos();
    const u = suya(p);
    const libre = fichaDe(p, u);
    Object.assign(u, { frenada: { hasta: p.tiempo + 5, paso: 0.5 }, abrigo: { hasta: p.tiempo + 5, siente: 0.5 } });
    const f = fichaDe(p, u);
    expect(f.pasoMs).toBeLessThan(libre.pasoMs);
    expect(f.siente).toBeLessThan(libre.siente);
    expect(f.estados.map((e) => e.texto)).toEqual(["Frenada", "Protegida"]);
    Object.assign(u, { frenada: { hasta: p.tiempo - 1, paso: 0.5 }, abrigo: { hasta: p.tiempo - 1, siente: 0.5 } });
    expect(fichaDe(p, u)).toEqual(libre);
  });
  it("con un estratega cerca golpea más y siente menos, sin que nadie aprenda por mirarlo", () => {
    const p = dos();
    const [u, guia] = p.unidades.filter((x) => x.bando === 0 && !x.heroe);
    p.ponRol(p.bandos[0]!, p.unidades.filter((x) => x.bando === 0).map((x) => x.id), "medico");
    Object.assign(guia!, { x: u!.x + 2, z: u!.z });
    p.avanza(0.2);
    const sola = fichaDe(p, u!);
    p.ponRol(p.bandos[0]!, [guia!.id], "estratega");
    const antes = JSON.stringify(p.unidades);
    const f = fichaDe(p, u!);
    expect(f.golpe).toBeGreaterThan(sola.golpe);
    expect(f.siente).toBeLessThan(sola.siente);
    expect(JSON.stringify(p.unidades)).toBe(antes);
  });
  it("con poca energía se la ve cansada; si acaba de golpear, peleando", () => {
    const p = dos();
    const u = suya(p);
    u.calma = 0;
    expect(fichaDe(p, u).animo).toBe("pelea");
    u.energia = p.lleno(u) * 0.2;
    expect(fichaDe(p, u).animo).toBe("cansada");
    u.cansada = true;
    expect(fichaDe(p, u).estados.some((e) => e.texto.startsWith("Sin aliento"))).toBe(true);
    u.cansada = false;
  });
  it("de un animal: la energía y el golpe de sus duelos; una cría no golpea y lo dice", () => {
    const p = dos();
    const a = p.fauna.animales.find((x) => !x.cria && !x.grande)!;
    const f = fichaAnimal(p, a);
    expect(f.energia).toBe(f.lleno);
    expect(f.golpe).toBeCloseTo(f.lleno * DUELO_FAUNA.golpe);
    const cria = p.fauna.animales.find((x) => x.cria);
    if (cria) expect(fichaAnimal(p, cria)).toMatchObject({ golpe: 0, estados: [{ texto: "Cría: no juega" }] });
  });
  it("de varios: la energía de todos y la cara del de más categoría", () => {
    const p = dos();
    const us = p.unidades.filter((u) => u.bando === 0).slice(0, 3);
    expect(juntos(p, [])).toBeUndefined();
    Object.assign(us[1]!, { nivel: 3 });
    const j = juntos(p, us)!;
    expect(j.cara).toBe(us.find((u) => u.heroe) ?? us[1]);
    expect(j.energia).toBeCloseTo(us.reduce((n, u) => n + u.energia, 0));
    expect(j.lleno).toBeGreaterThanOrEqual(j.energia);
  });
});

describe("cómo se mueve su cara", () => {
  const vida = (animo: "paz" | "pelea" | "cansada", habla = 0) => Array.from({ length: 400 }, (_, i) => gestoRetrato(i / 30, animo, habla));
  it("parpadea y nunca deja la cabeza quieta ni la gira de más", () => {
    for (const a of ["paz", "pelea", "cansada"] as const) {
      const g = vida(a);
      expect(g.some((x) => x.parpado === 1)).toBe(true);
      expect(new Set(g.map((x) => x.giro[1].toFixed(3))).size).toBeGreaterThan(20);
      for (const x of g) for (const r of x.giro) expect(Math.abs(r)).toBeLessThan(0.45);
    }
  });
  it("habla solo cuando se la elige; cansada, cierra los párpados a medias y deja caer la cabeza", () => {
    expect(vida("paz").every((x) => x.boca === 0)).toBe(true);
    expect(vida("paz", 1).some((x) => x.boca > 0.5)).toBe(true);
    expect(vida("cansada").every((x) => x.parpado >= 0.45 && x.giro[0] > 0.1)).toBe(true);
  });
});
