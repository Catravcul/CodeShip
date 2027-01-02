import { describe, expect, it } from "vitest";
import { hechizo } from "../data/hechizos";
import { PARTIDA } from "../data/partida";
import { Partida, enCampo, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

/** Four sides, two against two: 0 and 1, 2 and 3. */
const porGrupos = (grupos: readonly (number | undefined)[] = [7, 7, 9, 9]) =>
  new Partida({ bandos: grupos.map((grupo, i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false, ...(grupo === undefined ? {} : { grupo }) })), conJefes: false });
const suya = (p: Partida, b: number) => p.unidades.filter((u) => u.bando === b && enCampo(u));
const principal = (p: Partida, b: number) => p.edificios.find((e) => e.bando === b && e.tipo === "principal")!;
/** Takes a side's main building away, with one blow of somebody else's beside it. */
const derriba = (p: Partida, b: number, quien: UnidadGuerra) => {
  const e = principal(p, b);
  e.solidez = 0.01;
  Object.assign(quien, { x: e.x + 14, z: e.z, energia: 1e6, nivel: 5, orden: { tipo: "atacar", a: e.id } });
  for (let i = 0; i < 60 && !p.bandos[b]!.fuera; i++) p.avanza(0.5);
  expect(p.bandos[b]!.fuera).toBe(true);
};
/** Those two alone in the middle of the field, side by side. */
const juntos = (p: Partida, a: UnidadGuerra, b: UnidadGuerra) => {
  for (const u of p.unidades) if (u !== a && u !== b) u.descansa = 9999;
  const q = p.terreno.pisable(0, 20);
  Object.assign(a, { x: q.x, z: q.z, orden: { tipo: "quieto" } });
  Object.assign(b, { x: q.x + 2, z: q.z, orden: { tipo: "quieto" } });
};

describe("guerras entre grupos de santuarios (Berón 2026-12-31)", () => {
  it("el grupo de cada bando es el primero de los suyos; sin grupo, va solo", () => {
    expect(porGrupos().bandos.map((b) => b.grupo)).toEqual([0, 0, 2, 2]);
    expect(porGrupos([undefined, 0, undefined, 0]).bandos.map((b) => b.grupo)).toEqual([0, 1, 2, 1]);
    const p = porGrupos([undefined, undefined, undefined]);
    expect(p.aliados(0, 1)).toBe(false);
    expect(p.aliados(-1, 0)).toBe(false);
  });

  it("los aliados no se quitan energía ni aunque se les mande; los rivales, sí", () => {
    for (const [otro, gasta] of [[1, false], [2, true]] as const) {
      const p = porGrupos();
      const [a, b] = [suya(p, 0)[0]!, suya(p, otro)[0]!];
      juntos(p, a, b);
      p.avanza(0.5);
      Object.assign(a, { orden: { tipo: "quieto" }, rival: undefined });
      const antes = b.energia;
      p.mandar(p.bandos[0]!, [a.id], { id: b.id });
      expect(a.orden.tipo).toBe(gasta ? "atacar" : "ir");
      p.avanza(4);
      expect(b.energia < antes).toBe(gasta);
    }
  });

  it("un hechizo no toca a los aliados, y lo que cura les llega", () => {
    const p = porGrupos();
    const [a, b] = [suya(p, 0)[0]!, suya(p, 1)[0]!];
    juntos(p, a, b);
    Object.assign(p.bandos[0]!.recursos, { energia: 9e4 });
    a.hechizos = ["esfera-fuego", "savia"];
    expect(a.hechizos.every((h) => hechizo(h))).toBe(true);
    b.energia = 10;
    p.avanza(0.1);
    expect(p.lanzar(p.bandos[0]!, a.id, "esfera-fuego", { x: b.x, z: b.z })).toEqual({ ok: true });
    expect(b.energia).toBeGreaterThanOrEqual(10);
    a.conjura = 0;
    expect(p.lanzar(p.bandos[0]!, a.id, "savia")).toEqual({ ok: true });
    expect(b.energia).toBeGreaterThan(20);
  });

  it("comparten lo que ven, también cuando uno de los dos ha caído", () => {
    const p = porGrupos();
    const [a, b, c] = [principal(p, 0), principal(p, 1), principal(p, 2)];
    expect(p.niebla.ve(0, b.x, b.z) && p.niebla.ve(1, a.x, a.z)).toBe(true);
    expect(p.niebla.ve(0, c.x, c.z)).toBe(false);
    // An ally's building is nobody to remember as a rival's.
    expect([...p.niebla.recuerdos[0]!.values()].filter((r) => p.aliados(r.bando, 0))).toEqual([]);
    derriba(p, 0, suya(p, 2)[0]!);
    p.avanza(2);
    expect(p.niebla.ve(0, b.x, b.z)).toBe(true);
  });

  it("la guerra sigue mientras quede uno del grupo, y gana el grupo que queda", () => {
    const p = porGrupos();
    derriba(p, 0, suya(p, 2)[0]!);
    expect(p.ganador).toBeUndefined();
    expect(p.sigue(p.bandos[0]!)).toBe(true);
    derriba(p, 2, suya(p, 1)[0]!);
    expect(p.ganador).toBeUndefined();
    derriba(p, 3, suya(p, 1)[0]!);
    expect(p.sigue(p.bandos[3]!)).toBe(false);
    // The fallen one's group wins too.
    expect(p.ganador).toBe(p.bandos[0]!.grupo);
  });

  it("la IA acude con la mitad cuando atacan a su aliado, no por quien pasa, y luego vuelve a casa", () => {
    const p = porGrupos();
    const r = new Rival(p, p.bandos[1]!, 0);
    const visita = suya(p, 2)[0]!;
    const casa = p.bandos[0]!;
    // (enough of them: some build at home or train meanwhile)
    Object.assign(p.bandos[1]!.recursos, { energia: 9e4, alimentos: 9e4 });
    p.trampa(p.bandos[1]!, "prisa", true);
    for (let i = 0; i < 5; i++) p.reclutar(p.bandos[1]!, 1);
    p.avanza(60);
    const maestros = suya(p, 1);
    for (const u of maestros) Object.assign(u, { clase: 2, nivel: 2, profesion: "guerrero" });
    const q = p.terreno.pisable(casa.x * (1 - 22 / Math.hypot(casa.x, casa.z)), casa.z * (1 - 22 / Math.hypot(casa.x, casa.z)));
    // (only passing by: it strikes nobody, nor a building while the people are about their day)
    Object.assign(visita, { x: q.x, z: q.z, energia: 1e6, proximo: Infinity, conjura: Infinity });
    p.avanza(1);
    const van = (b: { x: number; z: number }) => maestros.filter((u) => u.orden.tipo === "ir" && Math.hypot(u.orden.grupo.x - b.x, u.orden.grupo.z - b.z) < PARTIDA.casaM + 5);
    const piensa = () => (p.avanza(3), r.piensa());
    r.piensa();
    expect(van(casa)).toHaveLength(0);
    Object.assign(principal(p, 0), { solidez: 100, calma: 0 });
    piensa();
    const n = van(casa).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(Math.ceil(maestros.length / 2));
    visita.descansa = 9999;
    piensa();
    expect(van(casa)).toHaveLength(0);
    expect(van(p.bandos[1]!).length).toBeGreaterThan(0);
  });
});
