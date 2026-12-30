import { describe, expect, it } from "vitest";
import { nivel } from "../data/ejercito";
import { hechizo } from "../data/hechizos";
import { SANTUARIOS_GUERRA, santuarioGuerra } from "../data/santuarios-guerra";
import { hechizosDeHeroe } from "./hechizos";
import { HEROE, actividad } from "../data/heroes";
import { PARTIDA } from "../data/partida";
import { ataque } from "./ejercito";
import { experienciaDuelo, nivelHeroe, siguienteNivel } from "./heroe";
import { Partida, enCampo, radioDe, vuela, type EdificioGuerra } from "./partida";
import { Rival } from "./rival";

const guerra = (heroes: readonly (string | undefined)[] = ["kushal", "lale"], ia = false) =>
  new Partida({ bandos: heroes.map((h, i) => ({ nombre: `B${i}`, santuario: "sabana", ia, ...(h ? { heroe: h } : {}) })), conJefes: true });
const casa = (p: Partida, tipo: string): EdificioGuerra => p.edificios.find((e) => e.bando === 0 && e.tipo === tipo)!;

describe("el héroe (Berón 2026-12-27)", () => {
  it("está desde el principio con los demás, uno por bando, y no ocupa población ni sitio de jefe final", () => {
    const [con, sin] = [guerra(), guerra([undefined, undefined])];
    const h = con.heroeDe(con.bandos[0]!)!;
    expect([h.heroe!.id, h.nivel, enCampo(h)]).toEqual(["kushal", 1, true]);
    expect(con.unidades.length).toBe(sin.unidades.length + 2);
    expect(con.gente(con.bandos[0]!)).toEqual(sin.gente(sin.bandos[0]!));
    h.nivel = 5;
    expect(con.comoBando(con.bandos[0]!).tropas[5]).toBeUndefined();
    expect(vuela({ ...h, nivel: 4 })).toBe(false);
    con.despide(con.bandos[0]!, h.id);
    expect(con.heroeDe(con.bandos[0]!)).toBe(h);
  });
  it("en el nivel 1 tiene el mismo poder que los demás; en el 6, más que un Wendigo", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const otro = p.unidades.find((u) => u.bando === 0 && u.profesion === "guerrero" && !u.heroe)!;
    const fuerza = (u: typeof h) => ataque(p.comoBando(b), u, "cuerpo").fuerza;
    expect([p.lleno(h), fuerza(h)]).toEqual([p.lleno(otro), fuerza(otro)]);
    h.nivel = 6;
    expect(p.lleno(h)).toBeGreaterThan(nivel(5).energia);
    expect(fuerza(h)).toBeGreaterThan(ataque(p.comoBando(b), { nivel: 5, profesion: "guerrero" }, "cuerpo").fuerza);
  });
  it("seis niveles, por su experiencia", () => {
    expect(HEROE.niveles.map(nivelHeroe)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(nivelHeroe(HEROE.niveles[1] - 1)).toBe(1);
    expect(siguienteNivel(45)).toEqual({ k: 0.5, falta: 45 });
    expect(siguienteNivel(5000)).toBeUndefined();
    expect(experienciaDuelo(100, 0)).toBeGreaterThan(experienciaDuelo(100, 1) * 2);
  });
  it("aprende un hechizo con cada nivel desde el 2, los de su santuario", () => {
    for (const { escenario } of SANTUARIOS_GUERRA) {
      expect(hechizosDeHeroe(escenario, 1)).toEqual([]);
      for (const n of [2, 3, 4, 5, 6] as const) expect(new Set(hechizosDeHeroe(escenario, n)).size, escenario).toBe(n - 1);
      for (const id of hechizosDeHeroe(escenario, 6)) expect(hechizo(id), id).toBeDefined();
      expect(hechizosDeHeroe(escenario, 2)).toEqual([`esfera-${santuarioGuerra(escenario)!.esfera}`]);
    }
  });
  it("entra en un edificio a formarse: mientras, no está en el campo; al acabar sale con su experiencia, y esa ya está hecha", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const e = casa(p, "principal");
    expect(p.puedeFormarse(b, e.id, "cocina")).toEqual({ ok: false, motivo: "edificio" });
    expect(p.puedeFormarse(b, e.id, "grimorio")).toEqual({ ok: false, motivo: "grado" });
    expect(p.formar(b, e.id, "acogida")).toEqual({ ok: true });
    p.avanza(5);
    expect(h.heroe!.dentro?.actividad).toBe("acogida");
    expect([enCampo(h), p.donde(h.id)]).toEqual([false, undefined]);
    p.avanza(actividad("acogida")!.s);
    expect([enCampo(h), h.heroe!.experiencia, h.heroe!.formadas]).toEqual([true, 20, ["acogida"]]);
    expect(p.sucesos.filter((s) => s.tipo === "formada")).toHaveLength(1);
    expect(p.puedeFormarse(b, e.id, "acogida")).toEqual({ ok: false, motivo: "hecha" });
  });
  it("las formaciones se encolan: sigue con ellas al quedar libre, también tras descansar, y manejarlo las cancela", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const principal = casa(p, "principal").id;
    const taller = casa(p, "taller").id;
    expect([p.formar(b, principal, "acogida").ok, p.formar(b, taller, "componentes").ok]).toEqual([true, true]);
    expect(p.formar(b, taller, "componentes")).toEqual({ ok: false, motivo: "ocupado" });
    expect(h.heroe!.cola.map((c) => c.actividad)).toEqual(["componentes"]);
    for (let i = 0; i < 1200 && h.heroe!.formadas.length < 2; i++) p.avanza(0.1);
    expect(h.heroe!.formadas).toEqual(["acogida", "componentes"]);
    // Resting, it is asked for and waits.
    const q = guerra();
    const u = q.heroeDe(q.bandos[0]!)!;
    u.descansa = 5;
    expect(q.formar(q.bandos[0]!, casa(q, "principal").id, "acogida")).toEqual({ ok: true });
    q.avanza(7);
    expect(u.heroe!.dentro?.actividad ?? (u.orden.tipo === "formarse" && u.orden.actividad)).toBe("acogida");
    q.formar(q.bandos[0]!, casa(q, "taller").id, "componentes");
    q.mandar(q.bandos[0]!, [u.id], { x: u.x, z: u.z });
    q.avanza(5);
    expect([u.heroe!.cola, u.heroe!.dentro, u.orden.tipo]).toEqual([[], undefined, "quieto"]);
  });
  it("ayuda a construir y a reparar: más rápido con cada nivel, aprendiendo, y sigue con el siguiente", () => {
    const tarda = (n: number) => {
      const p = guerra();
      const b = p.bandos[0]!;
      const h = p.heroeDe(b)!;
      const e = casa(p, "taller");
      e.solidez = 100;
      e.calma = 99;
      Object.assign(b.recursos, { energia: 9999, biomasa: 9999, materiaTecnica: 9999, alimentos: 9999 });
      if (n) Object.assign(h, { nivel: n, energia: p.lleno({ bando: 0, nivel: n as 1 }), x: e.x, z: e.z + 14 }), (h.heroe!.experiencia = HEROE.niveles[n - 1]!), p.mandar(b, [h.id], { id: e.id });
      const de = h.heroe!.experiencia;
      while (p.pideManos(e) && p.tiempo < 200) p.avanza(0.1);
      return { s: p.tiempo, da: h.heroe!.experiencia - de, p, h };
    };
    const [sin, uno, seis] = [tarda(0), tarda(1), tarda(6)];
    expect(sin.da).toBe(0);
    expect(uno.s).toBeLessThan(sin.s * 0.75);
    expect(seis.s).toBeLessThan(uno.s * 0.6);
    expect(uno.da).toBeGreaterThan(2);
    expect(seis.da).toBeGreaterThan(uno.da);
    const { p, h } = uno;
    const otro = casa(p, "principal");
    Object.assign(otro, { solidez: otro.solidez - 500, calma: 99 });
    h.orden = { tipo: "obrar", edificio: casa(p, "taller").id };
    p.avanza(0.2);
    expect(h.orden).toEqual({ tipo: "obrar", edificio: otro.id });
    // Sent to help, its queue of training is forgotten too.
    p.mandar(p.bandos[0]!, [h.id], h);
    p.formar(p.bandos[0]!, otro.id, "acogida");
    p.formar(p.bandos[0]!, casa(p, "taller").id, "componentes");
    expect(h.heroe!.cola).toHaveLength(1);
    p.mandar(p.bandos[0]!, [h.id], { id: otro.id });
    expect([h.heroe!.cola, h.orden.tipo]).toEqual([[], "obrar"]);
  });
  it("mandado a otro sitio mientras se forma, sale y no gana nada; si el edificio cae, también sale", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    p.formar(b, casa(p, "principal").id, "acogida");
    p.avanza(5);
    p.mandar(b, [h.id], { x: b.x * 0.9, z: b.z * 0.9 });
    p.avanza(1);
    expect([enCampo(h), h.heroe!.experiencia]).toEqual([true, 0]);
    const taller = casa(p, "taller");
    p.formar(b, taller.id, "componentes");
    for (let i = 0; i < 400 && !h.heroe!.dentro; i++) p.avanza(0.1);
    taller.solidez = 1;
    const malo = p.unidades.find((u) => u.bando === 1 && u.profesion === "guerrero")!;
    Object.assign(malo, { x: taller.x, z: taller.z + radioDe("taller") + 1.5, orden: { tipo: "atacar", a: taller.id } });
    for (const u of p.unidades) if (u.bando === 0 && u !== h) u.descansa = 999;
    p.avanza(4);
    expect(p.edificios).not.toContain(taller);
    expect([enCampo(h), h.heroe!.experiencia]).toEqual([true, 0]);
  });
  it("vencer a un animal le da experiencia, menos si ya venció a su especie; al subir de nivel queda entero", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const reta = (id: number) => {
      const a = p.fauna.animales.find((x) => x.id === id)!;
      Object.assign(h, p.terreno.pisable(a.x + 4, a.z), { energia: 100 });
      p.avanza(0.6);
      p.mandar(b, [h.id], { id });
      const n = h.heroe!.duelos.get(a.especie) ?? 0;
      for (let i = 0; i < 400 && (h.heroe!.duelos.get(a.especie) ?? 0) === n; i++) (h.energia = Math.max(h.energia, 60)), p.avanza(0.1);
      p.mandar(b, [h.id], h);
    };
    const gacelas = p.fauna.animales.filter((a) => a.especie === "gacela-thomson" && a.manada.casa.lado === 0);
    reta(gacelas[0]!.id);
    const uno = h.heroe!.experiencia;
    expect(uno).toBeGreaterThan(0);
    reta(gacelas[1]!.id);
    expect(h.heroe!.experiencia - uno).toBeLessThan(uno);
    h.heroe!.experiencia = HEROE.niveles[1] - 1;
    h.energia = 5;
    reta(gacelas[2]!.id);
    expect(h.nivel).toBe(2);
    expect(h.hechizos).toEqual(["esfera-tierra"]);
    expect(p.puedeLanzar(b, h.id, "esfera-tierra", { x: h.x + 5, z: h.z })).toEqual({ ok: true });
    expect(p.puedeLanzar(b, h.id, "savia")).toEqual({ ok: false, motivo: "no" });
    expect(p.lleno(h)).toBe(nivel(2).energia);
    expect(p.sucesos.some((s) => s.tipo === "sube" && s.nivel === 2)).toBe(true);
  });
  it("el héroe del rival también crece, y las partidas acaban", () => {
    const p = guerra(["kushal", "lale"], true);
    const rs = p.bandos.map((b) => new Rival(p, b));
    const maximo = [1, 1];
    while (p.ganador === undefined && p.tiempo < 2400) {
      p.avanza(0.5);
      for (const r of rs) r.piensa();
      for (const b of p.bandos) maximo[b.id] = Math.max(maximo[b.id]!, p.heroeDe(b)?.nivel ?? 1);
    }
    expect(p.ganador).toBeDefined();
    expect(Math.min(...maximo)).toBeGreaterThanOrEqual(3);
    expect(p.tiempo).toBeGreaterThan(PARTIDA.reclutaS[1]!);
  }, 60000);
});
