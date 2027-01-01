import { describe, expect, it } from "vitest";
import { edificio, rinde } from "../data/ejercito";
import { PARTIDA } from "../data/partida";
import { PASO_MAXIMO, TRABAJO, conPuestos } from "../data/trabajo";
import { Partida, enCampo, radioDe, type EdificioGuerra, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";
import { pesoTrabajo } from "./trabajo";

const dos = (ia: readonly [boolean, boolean] = [false, false]) => new Partida({ bandos: ia.map((x, i) => ({ nombre: `B${i}`, santuario: "sabana", ia: x })), conJefes: false });
const suya = (p: Partida, b = 0): UnidadGuerra[] => p.unidades.filter((u) => u.bando === b);
const el = (p: Partida, tipo: string, b = 0): EdificioGuerra => p.edificios.find((e) => e.bando === b && e.tipo === tipo)!;
const junto = (u: UnidadGuerra, e: EdificioGuerra) => Object.assign(u, { x: e.x + radioDe(e.tipo) + 2, z: e.z });
/** What that building alone gives per minute of the match with every post taken by people of the first level, at its step. */
const lleno = (e: EdificioGuerra, k: "energia" | "materiaTecnica" | "alimentos") => edificio(e.tipo)!.produce![k]! * rinde(e.paso) * PARTIDA.ritmo;

describe("los edificios producen con gente dentro (Berón 2026-12-30 17:05)", () => {
  it("la partida arranca con sus puestos tomados en cada edificio que produce: hay ingreso desde el primer momento, y sin nadie, ninguno", () => {
    const p = dos();
    for (const b of p.bandos) {
      const productores = p.edificios.filter((e) => e.bando === b.id && conPuestos(e.tipo));
      expect(productores.map((e) => e.tipo).sort()).toEqual(["campos", "invernadero", "taller"]);
      for (const e of productores) {
        const t = p.trabajo(e);
        expect(t.dentro, e.tipo).toHaveLength(TRABAJO.inicio);
        expect(t.puestos).toBe(TRABAJO.puestos[0]);
        expect(t.rinde).toBeCloseTo(TRABAJO.inicio / TRABAJO.puestos[0]);
        for (const u of t.dentro) expect(enCampo(u)).toBe(false);
      }
      // Its first people are still on the field: those inside came besides them.
      expect(suya(p, b.id).filter((u) => enCampo(u) && u.plantilla === undefined && !u.heroe)).toHaveLength(PARTIDA.inicio.gente.length);
      const gana = p.gana(b);
      expect(gana.energia).toBeCloseTo(lleno(el(p, "invernadero", b.id), "energia") * (TRABAJO.inicio / TRABAJO.puestos[0]));
      expect(gana.alimentos).toBeGreaterThan(0);
      expect(gana.materiaTecnica).toBeGreaterThan(0);
    }
    const b = p.bandos[0]!;
    const dentro = p.unidades.filter((u) => u.bando === 0 && u.trabaja !== undefined).length;
    for (const e of p.edificios.filter((x) => x.bando === 0)) p.sacar(b, e.id, 9);
    expect(p.gana(b)).toMatchObject({ energia: 0, alimentos: 0, biomasa: 0, materiaTecnica: 0 });
    const antes = { ...b.recursos };
    p.avanza(30);
    expect(b.recursos.energia).toBe(antes.energia);
    // Those who came out are on the field again, beside their building.
    expect(suya(p).filter((u) => enCampo(u) && u.plantilla === undefined && !u.heroe)).toHaveLength(PARTIDA.inicio.gente.length + dentro);
    // (those of its three producers, and whoever attended each of the others)
    expect(dentro).toBeGreaterThan(3 * TRABAJO.inicio);
  });

  it("se manda a alguien a trabajar: va hasta el edificio, entra y el edificio rinde más; no caben más que sus puestos", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const huerto = el(p, "invernadero");
    // One of its two comes out: half of what it gave.
    const gente = suya(p).filter((u) => enCampo(u) && u.plantilla === undefined && !u.heroe).slice(0, 3);
    const llena = p.gana(b).energia;
    expect(p.sacar(b, huerto.id)).toBe(1);
    const antes = p.gana(b).energia;
    expect(antes).toBeCloseTo(llena / 2);
    // Three are sent and one post is free: the nearest goes, the others stay where they were.
    gente.slice(0, 3).forEach((u, i) => Object.assign(u, { x: huerto.x + radioDe("invernadero") + 20 + i * 6, z: huerto.z }));
    const van = p.trabajar(b, gente.slice(0, 3).map((u) => u.id), huerto.id);
    expect(van.map((u) => u.id)).toEqual([gente[0]!.id]);
    expect(gente[0]!.orden).toEqual({ tipo: "trabajar", edificio: huerto.id });
    expect(gente[1]!.orden.tipo).toBe("quieto");
    expect(p.trabajo(huerto)).toMatchObject({ vienen: 1 });
    // On the way it makes nothing yet.
    expect(p.gana(b).energia).toBeCloseTo(antes);
    p.avanza(12);
    expect(gente[0]!.trabaja).toBe(huerto.id);
    expect(enCampo(gente[0]!)).toBe(false);
    expect(p.trabajo(huerto)).toMatchObject({ vienen: 0, rinde: 1 });
    expect(p.trabajo(huerto).dentro).toHaveLength(2);
    expect(p.gana(b).energia).toBeCloseTo(lleno(huerto, "energia"));
    // Full: nobody else goes in, by the order or by the sheet's button.
    expect(p.trabajar(b, [gente[1]!.id], huerto.id)).toEqual([]);
    expect(p.entra(b, huerto.id)).toEqual({ ok: false, motivo: "lleno" });
    // One comes out, and it gives half again.
    expect(p.sacar(b, huerto.id)).toBe(1);
    expect(p.trabajo(huerto).dentro).toHaveLength(1);
    expect(p.gana(b).energia).toBeCloseTo(lleno(huerto, "energia") / 2);
    // The sheet's button: the nearest of its people with nothing to do goes.
    junto(gente[2]!, huerto);
    expect(p.entra(b, huerto.id)).toEqual({ ok: true });
    expect(gente[2]!.orden).toEqual({ tipo: "trabajar", edificio: huerto.id });
    // One at a time, however many posts are free.
    p.sacar(b, huerto.id, 9);
    expect(p.entra(b, huerto.id)).toEqual({ ok: true });
    expect(suya(p).filter((u) => u.orden.tipo === "trabajar")).toHaveLength(2);
    expect(p.trabajo(huerto)).toMatchObject({ vienen: 2 });
  });

  it("quien trabaja dentro no ocupa población, y no sale si fuera no cabe", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const huerto = el(p, "invernadero");
    expect(p.gente(b).usado).toBe(PARTIDA.inicio.gente.length);
    // The field full to the cap: nobody comes out of a post.
    const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, profesion: string, i: number) => UnidadGuerra };
    while (p.gente(b).usado < p.gente(b).tope) nace.call(p, b, 1, "guerrero", 0);
    expect(p.sacar(b, huerto.id)).toBe(0);
    expect(p.trabajo(huerto).dentro).toHaveLength(TRABAJO.inicio);
    // With room for one, one.
    p.despide(b, suya(p).find((u) => enCampo(u) && u.plantilla === undefined && !u.heroe)!.id);
    expect(p.sacar(b, huerto.id, 9)).toBe(1);
    expect(p.gente(b).usado).toBe(p.gente(b).tope);
  });

  it("tocar un edificio que produce con gente elegida los mete a trabajar; el héroe y los de más poder no trabajan dentro", () => {
    const p = new Partida({ bandos: [{ nombre: "A", santuario: "sabana", ia: false, heroe: "fausto" }, { nombre: "B", santuario: "sabana", ia: true }], conJefes: false });
    const b = p.bandos[0]!;
    const taller = el(p, "taller");
    const heroe = suya(p).find((u) => u.heroe)!;
    const uno = suya(p).find((u) => enCampo(u) && u.plantilla === undefined && !u.heroe)!;
    for (const u of [heroe, uno]) junto(u, taller);
    // Full, a tap on it is the walk it always was; with a post free, whoever can goes in.
    p.mandar(b, [uno.id], { id: taller.id });
    expect(uno.orden.tipo).toBe("ir");
    p.sacar(b, taller.id);
    junto(uno, taller);
    p.mandar(b, [heroe.id, uno.id], { id: taller.id });
    expect(uno.orden).toEqual({ tipo: "trabajar", edificio: taller.id });
    expect(heroe.orden.tipo).not.toBe("trabajar");
    p.avanza(3);
    expect(uno.trabaja).toBe(taller.id);
    expect(heroe.trabaja).toBeUndefined();
    expect(p.trabajar(b, [heroe.id], taller.id)).toEqual([]);
    // Where nobody works (the residences), a tap is the walk it always was.
    const otro = suya(p).find((u) => enCampo(u) && u.plantilla === undefined && !u.heroe)!;
    p.mandar(b, [otro.id], { id: el(p, "residencias").id });
    expect(otro.orden.tipo).toBe("ir");
  });

  it("la producción crece con el nivel de quien trabaja", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const huerto = el(p, "invernadero");
    p.sacar(b, huerto.id);
    const [dentro] = p.trabajo(huerto).dentro;
    const antes = p.gana(b).energia;
    dentro!.nivel = 3;
    expect(p.gana(b).energia).toBeCloseTo(antes * pesoTrabajo(3));
    // Never past what its posts give with people of that level in all of them.
    expect(p.trabajo(huerto).rinde).toBeCloseTo(pesoTrabajo(3) / TRABAJO.puestos[0]);
  });

  it("ampliado a su último paso, el edificio queda automatizado: su gente sale y rinde como con todos los puestos llenos", () => {
    const p = dos();
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
    b.grado = 3;
    const huerto = el(p, "invernadero");
    expect(p.ampliar(b, huerto.id)).toEqual({ ok: true });
    p.avanza(60);
    // A step more, a post more: with those it had inside it gives their share of what that step gives.
    expect(huerto.paso).toBe(2);
    expect(p.trabajo(huerto)).toMatchObject({ puestos: TRABAJO.puestos[1], automatico: false });
    expect(p.gana(b).energia).toBeCloseTo((lleno(huerto, "energia") * TRABAJO.inicio) / TRABAJO.puestos[1]);
    expect(p.ampliar(b, huerto.id)).toEqual({ ok: true });
    p.avanza(80);
    expect(huerto.paso).toBe(PASO_MAXIMO);
    expect(p.trabajo(huerto)).toMatchObject({ puestos: 0, automatico: true, rinde: 1 });
    expect(p.trabajo(huerto).dentro).toEqual([]);
    expect(suya(p).every((u) => u.trabaja !== huerto.id)).toBe(true);
    expect(p.gana(b).energia).toBeCloseTo(lleno(huerto, "energia"));
    // Nobody goes in any more.
    expect(p.entra(b, huerto.id)).toEqual({ ok: false, motivo: "automatico" });
  });

  it("si un agujero negro se lleva el edificio, quien trabajaba dentro queda en el campo", () => {
    const p = dos();
    const taller = el(p, "taller");
    const [dentro] = p.trabajo(taller).dentro;
    taller.solidez = 1;
    const a = suya(p, 1).find((u) => enCampo(u) && u.profesion === "guerrero")!;
    Object.assign(junto(a, taller), { energia: 1e6 });
    p.mandar(p.bandos[1]!, [a.id], { id: taller.id });
    for (let i = 0; i < 100 && p.edificios.includes(taller); i++) p.avanza(0.1);
    expect(p.edificios.includes(taller)).toBe(false);
    p.avanza(0.5);
    expect(dentro!.trabaja).toBeUndefined();
    expect(enCampo(dentro!) || dentro!.descansa > 0).toBe(true);
  });

  it("el rival también: llena los puestos de sus edificios, y uniendo gente si le falta", () => {
    const p = dos([false, true]);
    const r = new Rival(p, p.bandos[1]!);
    const b = p.bandos[1]!;
    const puestos = () => p.edificios.filter((e) => e.bando === 1 && conPuestos(e.tipo) && e.obra >= 1).map((e) => p.trabajo(e));
    while (p.tiempo < 120) (p.avanza(0.5), r.piensa());
    for (const t of puestos()) expect(t.dentro.length, "a los dos minutos").toBe(t.puestos);
    // And it still has people on the field to fight with.
    expect(suya(p, 1).filter((u) => enCampo(u) && u.plantilla === undefined && !u.heroe).length).toBeGreaterThanOrEqual(PARTIDA.inicio.gente.length);
    expect(p.gana(b).energia).toBeGreaterThan(0);
  });

  it("con rivales a la puerta de un edificio suyo, el rival saca a quien trabaja dentro para defenderlo, y vuelven al irse", () => {
    const p = dos([false, true]);
    const r = new Rival(p, p.bandos[1]!);
    const taller = el(p, "taller", 1);
    const piensa = (s: number) => { for (let t = 0; t < s; t += 0.5) (p.avanza(0.5), r.piensa()); };
    const intruso = suya(p).find((u) => enCampo(u) && u.plantilla === undefined && !u.heroe)!;
    Object.assign(junto(intruso, taller), { energia: 1e6 });
    piensa(3);
    expect(p.trabajo(taller).dentro).toHaveLength(0);
    expect(p.trabajo(el(p, "invernadero", 1)).dentro.length + p.trabajo(el(p, "campos", 1)).dentro.length).toBeGreaterThan(0);
    intruso.descansa = 9999;
    piensa(40);
    expect(p.trabajo(taller).dentro).toHaveLength(TRABAJO.puestos[0]);
  });
});
