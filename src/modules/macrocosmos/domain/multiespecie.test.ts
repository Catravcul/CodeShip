import { describe, expect, it } from "vitest";
import { MULTIESPECIE, NUEVA_RAZA, OFICIOS_DE_CAMPO, edificio, nivel } from "../data/ejercito";
import { TRANSFORMACION } from "../data/hechizos";
import { formacionDe } from "../data/heroes";
import { investigacionesDe } from "../data/investigaciones";
import { PARTIDA } from "../data/partida";
import { fichaDe } from "./ficha";
import { Partida, claseDe, esNucleo, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const dos = (ia = false, santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: ia && i === 1, heroe: i ? undefined : "lale" })), conJefes: true });
const rico = (p: Partida, b = 0) => Object.assign(p.bandos[b]!.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
const suya = (p: Partida, b = 0): UnidadGuerra[] => p.unidades.filter((u) => u.bando === b);
const sube = (p: Partida, b = 0): void => {
  rico(p, b);
  p.bandos[b]!.vencidos.push("cebra");
  const antes = p.bandos[b]!.grado;
  expect(p.mejorar(p.bandos[b]!)).toEqual({ ok: true });
  p.avanza(PARTIDA.grados[(antes + 1) as 2 | 3].s + 1);
  expect(p.bandos[b]!.grado).toBe(antes + 1);
};

describe("el Edificio maestro, multiespecie en el nivel 2 (Berón 2027-01-02)", () => {
  it("para el nivel 2 pide, además de recursos, haber domesticado a una especie de su tierra; para el 3, solo recursos", () => {
    const p = dos();
    const b = p.bandos[0]!;
    expect(p.puedeMejorar(b)).toEqual({ ok: false, motivo: "domestica" });
    rico(p);
    expect(p.mejorar(b)).toEqual({ ok: false, motivo: "domestica" });
    // Of another land, or a mix of several: not one of its own.
    b.vencidos.push("oso-polar", "quimera-sabana");
    expect(p.domesticadas(b)).toEqual([]);
    expect(p.puedeMejorar(b)).toEqual({ ok: false, motivo: "domestica" });
    b.vencidos.push("cebra");
    expect(p.domesticadas(b)).toEqual(["cebra"]);
    Object.assign(b.recursos, { energia: 0, biomasa: 0, materiaTecnica: 0 });
    b.dinero = 0;
    expect(p.puedeMejorar(b).ok).toBe(false);
    rico(p);
    expect(p.puedeMejorar(b)).toEqual({ ok: true });
    b.grado = 2;
    b.vencidos = [];
    expect(p.puedeMejorar(b)).toEqual({ ok: true });
  });

  it("desde el nivel 2, quien se une es un maestro: por turnos, un animal que se hace humano y un humano que se hace animal", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: true });
    expect(p.puedeUnirse(b, 2)).toEqual({ ok: false, motivo: "grado" });
    sube(p);
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: false, motivo: "maestros" });
    const antes = new Set(suya(p));
    for (let i = 0; i < 4; i++) {
      expect(p.reclutar(b, 2)).toEqual({ ok: true });
      p.avanza(PARTIDA.reclutaS[2]! + 1);
    }
    const nuevos = suya(p).filter((u) => !antes.has(u));
    expect(nuevos.every((u) => u.clase === 2)).toBe(true);
    const origenes = nuevos.map((u) => u.origen);
    expect(origenes.slice(0, 4).sort()).toEqual(["animal", "animal", "humano", "humano"]);
    for (const u of nuevos) {
      // Each arrives in the form it was born with, and both turn into the other.
      expect(u.animal, u.origen).toBe(u.origen === "animal");
      expect(u.especie).toBe("cebra");
      expect(u.hechizos).toContain(TRANSFORMACION);
    }
    // Those who were there are still residents.
    for (const u of antes) if (!u.heroe) expect(u.clase).toBe(1);
  });

  it("sin residentes libres, un maestro ocioso cubre el puesto que se queda sin gente", () => {
    const p = dos();
    sube(p);
    const b = p.bandos[0]!;
    const e = p.edificios.find((x) => x.bando === 0 && x.quiere)!;
    for (const u of suya(p)) if (!u.heroe) p.despide(b, u.id);
    expect(p.trabajo(e).dentro).toEqual([]);
    const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, profesion: string, i: number) => UnidadGuerra };
    const m = nace.call(p, b, 2, "guerrero", 0);
    for (let t = 0; t < 120 && m.trabaja === undefined; t += 0.5) p.avanza(0.5);
    expect(claseDe(m)).toBe(2);
    expect(m.trabaja).toBeDefined();
  });

  it("en el nivel 3 llega la simbiosis: residentes y maestros, los que están y los que lleguen, son la nueva raza; quien se une sigue siendo maestro", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const u = suya(p).find((x) => claseDe(x) === 1 && !x.heroe && x.trabaja === undefined)!;
    const golpe = fichaDe(p, u).golpe;
    sube(p);
    expect(suya(p).some((x) => x.raza)).toBe(false);
    sube(p);
    expect(b.grado).toBe(MULTIESPECIE.simbiosis);
    for (const x of p.unidades) expect(!!x.raza, `${x.bando} ${x.clase}`).toBe(x.bando === 0 && claseDe(x) <= 2 && !x.heroe);
    expect(p.lleno(u)).toBeCloseTo(nivel(u.nivel).energia * NUEVA_RAZA.energia);
    expect(u.energia).toBeLessThanOrEqual(p.lleno(u));
    expect(fichaDe(p, { ...u, nivel: 1, roles: {}, ayudada: {} }).golpe / golpe).toBeGreaterThan(1.1);
    expect(u.hechizos).toContain(TRANSFORMACION);
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: false, motivo: "maestros" });
    const hay = new Set(p.unidades);
    expect(p.reclutar(b, 2)).toEqual({ ok: true });
    p.avanza(PARTIDA.reclutaS[2]! + 1);
    for (const x of suya(p).filter((y) => !hay.has(y))) expect([x.clase, x.raza]).toEqual([2, true]);
  });

  it("convivencia es de artes, cultura y campeonatos: ni núcleo, ni población, ni gente que salga de ella", () => {
    expect(esNucleo("convivencia")).toBe(false);
    expect(edificio("convivencia")!.poblacion).toBeUndefined();
    expect(OFICIOS_DE_CAMPO.filter((q) => q.edificio === "convivencia")).toEqual([]);
    expect(formacionDe("convivencia").map((a) => a.id)).toEqual(["asamblea", "arte", "campeonato"]);
    expect(investigacionesDe("convivencia").map((i) => i.id)).toEqual(["coordinacion", "recuperacion-mental", "reconstruccion"]);
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    b.grado = 3;
    expect(p.construir(b, "convivencia")).toEqual({ ok: true });
    p.avanza(60);
    const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "convivencia")!;
    (p as unknown as { gasta: (e: unknown, n: number) => void }).gasta(e, 1e9);
    expect(b.fuera).toBe(false);
  });

  it.each(["sabana", "reino"])("el rival de %s no se queda ahorrando si le falta la especie: sigue llamando gente, y sube cuando la domestica", (santuario) => {
    const p = dos(true, santuario);
    const b = p.bandos[1]!;
    const r = new Rival(p, b);
    for (let t = 0; t < 420 && b.grado < 2; t++) {
      p.avanza(1);
      r.piensa();
    }
    expect(p.domesticadas(b).length).toBeGreaterThan(0);
    expect(b.grado).toBe(2);
  });
});
