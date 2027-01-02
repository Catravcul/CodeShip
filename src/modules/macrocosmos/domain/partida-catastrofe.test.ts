import { describe, expect, it } from "vitest";
import { BASE_CATASTROFE, CAMBIO, DEFENSA_CATASTROFE, FORMA, extravioDe } from "../data/catastrofe";
import { nivel as nivelDe } from "../data/ejercito";
import { PARTIDA } from "../data/partida";
import { CATASTROFE } from "../data/santuarios-guerra";
import { especialesDe } from "./hechizos";
import { Partida, vuela, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

/** A match with side 0's catastrophe on the field, and side 1's people as far as they can be. */
function conTormenta(): { readonly p: Partida; readonly c: UnidadGuerra; readonly otros: readonly UnidadGuerra[] } {
  const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false });
  const b = p.bandos[0]!;
  Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
  b.grado = 3;
  b.vencidos.push("abominacion-sabana");
  p.trampa(b, "prisa", true);
  expect(p.construir(b, "residencias")).toEqual({ ok: true });
  p.avanza(20);
  for (const u of p.unidades) if (u.bando === 0) u.descansa = 9999;
  expect(p.reclutar(b, 4, "guerrero", CATASTROFE)).toEqual({ ok: true });
  expect(p.puedeUnirse(b, 4, "guerrero", CATASTROFE)).toEqual({ ok: false, motivo: "tope" });
  p.avanza(3);
  const c = p.unidades.find((u) => u.nivel === 4)!;
  // Its buildings do not defend themselves: only the catastrophe strikes here.
  for (const e of p.edificios) e.proximo = 1e9;
  return { p, c, otros: p.unidades.filter((u) => u.bando === 1) };
}

/** Puts the rivals round a place in the open, at rest and unable to strike back. */
function pon(otros: readonly UnidadGuerra[], x: number, z: number, lejos: readonly number[]): void {
  otros.forEach((u, i) => {
    if (lejos[i] === undefined) return void (u.descansa = 9999);
    Object.assign(u, { x: x + lejos[i]!, z, energia: 1e6, calma: 0, proximo: 1e9, orden: { tipo: "quieto" } });
  });
}

describe("la catástrofe natural en la partida", () => {
  it("es el segundo guardián: nace gigante del Comandante, uno de cada, y el dragón no cambia de forma", () => {
    const { p, c } = conTormenta();
    expect(c.forma).toBe("gigante");
    expect(vuela(c)).toBe(false);
    const b = p.bandos[0]!;
    expect(p.reclutar(b, 4, "guerrero")).toEqual({ ok: true });
    p.avanza(3);
    const d = p.unidades.find((u) => u.nivel === 4 && u !== c)!;
    expect(d.jefe).toBe(0);
    expect(d.forma).toBeUndefined();
    expect(vuela(d)).toBe(true);
    expect(p.cambiarForma(b, d.id)).toBe(false);
    expect(p.cambiarForma(p.bandos[1]!, c.id)).toBe(false);
  });
  it("el gigante quita más a quien golpea; la tormenta, menos a cada uno, pero a todos a su alrededor", () => {
    const quita = (tormenta: boolean): readonly number[] => {
      const { p, c, otros } = conTormenta();
      if (tormenta) p.cambiarForma(p.bandos[0]!, c.id), p.avanza(CAMBIO.duraS + 0.1);
      const { x, z } = p.terreno.pisable(p.bandos[0]!.x, p.bandos[0]!.z - 62);
      // (its blows alone, without its special spells)
      Object.assign(c, { x, z, orden: { tipo: "quieto" }, proximo: 0, rival: undefined, hechizos: [] });
      pon(otros, x, z, [3, -12, 15]);
      p.avanza(1);
      return otros.slice(0, 3).map((u) => 1e6 - u.energia);
    };
    const [g, t] = [quita(false), quita(true)];
    expect(g[0]!).toBeGreaterThan(t[0]! * 3);
    expect(g[1]! + g[2]!).toBe(0);
    for (const q of t) expect(q).toBeCloseTo(t[0]!, 5);
    expect(t[0]!).toBeGreaterThan(0);
    expect(t[0]! / g[0]!).toBeCloseTo(FORMA.catastrofe.fuerza / FORMA.gigante.fuerza, 5);
  });
  it("mientras cambia ni anda ni golpea", () => {
    const { p, c } = conTormenta();
    const b = p.bandos[0]!;
    expect(p.cambiarForma(b, c.id)).toBe(true);
    p.mandar(b, [c.id], { x: 0, z: 0 });
    const { x, z } = c;
    p.avanza(CAMBIO.duraS - 0.2);
    expect([c.x, c.z]).toEqual([x, z]);
    p.avanza(1);
    expect(Math.hypot(c.x - x, c.z - z)).toBeGreaterThan(1);
  });
  it("no sale de su base principal en ninguna de sus formas, la manden donde la manden", () => {
    const { p, c, otros } = conTormenta();
    const b = p.bandos[0]!;
    const suya = p.edificios.find((e) => e.bando === 1)!;
    const lejos = () => Math.hypot(c.x - b.x, c.z - b.z);
    for (const forma of ["gigante", "catastrofe"] as const) {
      Object.assign(c, { forma, cambia: 0, recarga: 0 });
      for (const a of [{ x: 0, z: 0 }, { id: suya.id }, { id: otros[0]!.id }]) {
        p.mandar(b, [c.id], a);
        for (let i = 0; i < 40; i++) p.avanza(1), expect(lejos()).toBeLessThanOrEqual(BASE_CATASTROFE.radioM + 1e-6);
      }
      // It gets to its edge, and stands there.
      p.mandar(b, [c.id], { x: 0, z: 0 });
      p.avanza(25);
      expect(lejos()).toBeGreaterThan(BASE_CATASTROFE.radioM - 3);
      expect([c.orden.tipo, c.andando]).toEqual(["quieto", false]);
    }
  });
  it("con un edificio en su borde se para antes, sin quedarse andando contra él", () => {
    const { p, c } = conTormenta();
    const b = p.bandos[0]!;
    const e = p.edificios.find((x) => x.bando === 0 && x.tipo !== "principal")!;
    Object.assign(e, { x: b.x + 58, z: b.z });
    p.mandar(b, [c.id], { x: b.x + 90, z: b.z });
    p.avanza(30);
    expect([c.orden.tipo, c.andando]).toEqual(["quieto", false]);
  });
  it("en su borde, en catástrofe responde a quien la ataca de lejos, y la máquina lo sabe", () => {
    const { p, c, otros } = conTormenta();
    const b = p.bandos[0]!;
    // (at one of the ways out of the base: elsewhere the mountain stands between)
    const borde = (a: number, r: number) => ({ x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r });
    const R = BASE_CATASTROFE.radioM;
    const a = Array.from({ length: 72 }, (_, i) => (i * Math.PI) / 36).find((i) => p.terreno.recto(borde(i, R).x, borde(i, R).z, borde(i, R + 14).x, borde(i, R + 14).z))!;
    Object.assign(c, { ...borde(a, R), forma: "gigante", orden: { tipo: "quieto" }, rival: undefined });
    pon(otros, 0, 0, [0]);
    Object.assign(otros[0]!, borde(a, R + 12.6));
    // (one step: before the one outside comes nearer to strike)
    p.avanza(PARTIDA.pasoS);
    expect(p.formaQueConviene(c)).toBe("catastrofe");
    p.cambiarForma(b, c.id);
    p.avanza(CAMBIO.duraS + 2);
    expect(otros[0]!.energia).toBeLessThan(1e6);
  });
  it("la máquina no se la lleva en sus oleadas, y la llama si alguien entra en su base", () => {
    const { p, c, otros } = conTormenta();
    const b = p.bandos[0]!;
    const r = new Rival(p, b);
    const libres = () => (r as unknown as { libres(): readonly UnidadGuerra[] }).libres();
    expect(p.unidades).toContain(c);
    expect(libres()).not.toContain(c);
    Object.assign(c, { x: b.x + 40, z: b.z, orden: { tipo: "quieto" }, rival: undefined });
    pon(otros, b.x - 40, b.z, [0]);
    p.avanza(0.5);
    r.piensa();
    expect(c.orden.tipo).toBe("ir");
  });
  it("se la ataca igual en sus dos formas, también quien no vuela", () => {
    const { p, c, otros } = conTormenta();
    const u = otros.find((o) => !vuela(o))!;
    for (const forma of ["gigante", "catastrofe"] as const) {
      const { x, z } = p.terreno.pisable(p.bandos[0]!.x, p.bandos[0]!.z - 62);
      Object.assign(c, { x, z, forma, cambia: 0, energia: p.lleno(c), calma: 0, proximo: 1e9, orden: { tipo: "quieto" } });
      Object.assign(u, { x: x + 4, z, energia: 1e6, calma: 0, proximo: 0, orden: { tipo: "atacar", a: c.id } });
      p.avanza(2);
      expect(c.energia, forma).toBeLessThan(p.lleno(c));
    }
  });
  it("es la defensa más poderosa: en su base vence sola a cada uno de los que vienen, también a un jefe final liberado, y cede ante varios", () => {
    /** Whether side 0's defender is the last one standing against so many of those. */
    const aguanta = (defiende: "catastrofe" | "dragon", nivel: 4 | 5, cuantos: number): boolean => {
      const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: true });
      const b = p.bandos[0]!;
      for (const u of p.unidades) u.descansa = 9999;
      for (const e of p.edificios) e.proximo = 1e9;
      const nace = (bando: number, n: 4 | 5, jefe: number, i: number) => (p as unknown as { nace(b: unknown, n: number, o: string, i: number, jefe: number): UnidadGuerra }).nace(p.bandos[bando]!, n, "guerrero", i, jefe);
      /** A Wendigo arrives at level 1: here, one at the end of its way. */
      const crecido = (u: UnidadGuerra) => Object.assign(u, { nivel, hechizos: especialesDe("sabana", 5, u.jefe ?? 0, nivel), energia: 0 }) && Object.assign(u, { energia: p.lleno(u) });
      const { x, z } = p.terreno.pisable(b.x, b.z - 62);
      const suya = nace(0, 4, defiende === "catastrofe" ? CATASTROFE : 0, 0);
      Object.assign(suya, { x, z });
      const vienen = Array.from({ length: cuantos }, (_, i) => Object.assign(nivel === 5 ? crecido(nace(1, nivel, i % 2, i)) : nace(1, nivel, i % 2, i), { x: x + 6 * i, z: z - 12 }));
      for (let t = 0; t < 90 && suya.descansa === 0 && vienen.some((u) => u.descansa === 0); t++) p.avanza(1);
      return suya.descansa === 0 && vienen.every((u) => u.descansa > 0);
    };
    expect(aguanta("catastrofe", 4, 1)).toBe(true);
    expect(aguanta("catastrofe", 5, 1)).toBe(true);
    expect(aguanta("dragon", 5, 1)).toBe(false);
    expect(aguanta("catastrofe", 5, 3)).toBe(false);
    // More than any building that defends itself.
    const { p, c } = conTormenta();
    expect(p.lleno(c)).toBe(nivelDe(4).energia * DEFENSA_CATASTROFE.energia);
    for (const d of Object.values(PARTIDA.defensas)) expect((nivelDe(4).energia / 10) * FORMA.gigante.fuerza * DEFENSA_CATASTROFE.fuerza).toBeGreaterThan(d.fuerza);
  });
  it("la niebla de la Amazonía hace andar en círculos y agota a quien intenta salir; a los suyos y a quien está quieto, no", () => {
    const sale = (santuario: string) => {
      const { p, c, otros } = conTormenta();
      // (The Amazon has no war of its own yet: only its fog.)
      Object.assign(p.bandos[0]!, { santuario });
      // (from the moment its way starts to turn: when that is depends on who walks, `rumboPerdido`)
      const e = extravioDe("selva")!;
      p.avanza((e.claroS - ((p.tiempo + otros[0]!.id * 2.39996) % e.vueltaS) + e.vueltaS) % e.vueltaS);
      const { x, z } = p.terreno.pisable(p.bandos[0]!.x, p.bandos[0]!.z - 62);
      Object.assign(c, { x, z, forma: "catastrofe", proximo: 1e9, orden: { tipo: "quieto" }, hechizos: [] });
      const u = otros[0]!;
      pon(otros, x, z, [2]);
      const q = p.terreno.pisable(x, z - 60);
      Object.assign(u, { energia: p.lleno(u), orden: { tipo: "quieto" } });
      const quieta = u.energia;
      let anduvo = 0;
      let s = 0;
      for (; s < 60 && Math.hypot(u.x - x, u.z - z) < 20 && u.descansa === 0; s += 0.1) {
        Object.assign(u, { orden: { tipo: "ir", ...q, grupo: q }, rival: undefined });
        const a = { x: u.x, z: u.z };
        p.avanza(0.1);
        anduvo += Math.hypot(u.x - a.x, u.z - a.z);
      }
      return { s, anduvo, gastada: 1 - u.energia / quieta };
    };
    const [polvo, niebla] = [sale("sabana"), sale("selva")];
    expect(polvo.gastada).toBe(0);
    expect(niebla.s).toBeGreaterThan(polvo.s * 2.5);
    expect(niebla.s).toBeLessThan(60);
    expect(niebla.gastada).toBeGreaterThan(0.1);
  });
  it("la máquina se vuelve tormenta contra muchos y gigante contra uno", () => {
    const { p, c, otros } = conTormenta();
    const r = new Rival(p, p.bandos[0]!);
    const { x, z } = p.terreno.pisable(p.bandos[0]!.x, p.bandos[0]!.z - 62);
    const vez = (lejos: readonly number[]) => {
      Object.assign(c, { x, z, recarga: 0, cambia: 0 });
      for (const u of otros) u.descansa = 0;
      pon(otros, x, z, lejos);
      // Before they come nearer to strike.
      p.avanza(0.3);
      (r as unknown as { proximo: number }).proximo = 0;
      r.piensa();
      return c.forma;
    };
    // (Well apart: a step of theirs towards it does not put two under one fist.)
    expect(vez([3, -11, 16, -19, 17])).toBe("catastrofe");
    expect(vez([3])).toBe("gigante");
    // Close together, its fist takes more from them than the storm.
    expect(vez([3, 4, 5, 6, 7])).toBe("gigante");
  });
});
