import { describe, expect, it } from "vitest";
import { DUREZA, NUEVA_RAZA, aguanta, edificio, nivel } from "../data/ejercito";
import { TRANSFORMACION } from "../data/hechizos";
import { actividad } from "../data/heroes";
import { PARTIDA, RIVAL } from "../data/partida";
import { PRIMER_SOLAR_PUNTO, Partida, claseDe, radioDe, solidezDe, type BandoGuerra, type EdificioGuerra } from "./partida";
import { fichaDe } from "./ficha";
import { Rival } from "./rival";

const dos = (ia = false) => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: ia && i === 1, heroe: i ? undefined : "lale" })), conJefes: true });
const rico = (p: Partida, b = 0) => Object.assign(p.bandos[b]!.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
const el = (p: Partida, tipo: string, b = 0) => p.edificios.find((e) => e.bando === b && e.tipo === tipo);
type Dentro = { levantar: (b: BandoGuerra, tipo: string, solar: number, obra: number) => EdificioGuerra; gasta: (e: EdificioGuerra, fuerza: number) => void };
const dentro = (p: Partida) => p as unknown as Dentro;
const cae = (p: Partida, e: EdificioGuerra) => dentro(p).gasta(e, 1e9);
/** A living-together centre one step short of its last one, and that step asked for. */
const casi = (p: Partida, b = 0): EdificioGuerra => {
  const s = p.bandos[b]!;
  rico(p, b);
  s.grado = 3;
  const e = dentro(p).levantar(s, "convivencia", 3, 1);
  e.paso = 2;
  e.solidez = solidezDe(e);
  return e;
};
const culmina = (p: Partida, b = 0): EdificioGuerra => {
  const e = casi(p, b);
  expect(p.ampliar(p.bandos[b]!, e.id)).toEqual({ ok: true });
  p.avanza(40);
  expect(e.paso).toBe(3);
  return e;
};

describe("el centro de convivencia, edificio maestro 2.0 (Berón 2027-01-01)", () => {
  it("hasta su último paso el núcleo es el edificio maestro: perder convivencia no acaba la partida", () => {
    const p = dos();
    const e = casi(p);
    expect([p.esNucleo(el(p, "principal")!), p.esNucleo(e)]).toEqual([true, false]);
    cae(p, e);
    expect(p.bandos[0]!.fuera).toBe(false);
    cae(p, el(p, "principal")!);
    expect(p.bandos[0]!.fuera).toBe(true);
  });

  it("en su último paso es el nuevo núcleo: cae el maestro y la partida sigue; cae convivencia y se acaba", () => {
    const p = dos();
    const e = culmina(p);
    expect(p.sucesos.some((s) => s.tipo === "fusion" && s.bando === 0)).toBe(true);
    expect([p.esNucleo(el(p, "principal")!), p.esNucleo(e), p.esNucleo(el(p, "comandante")!), p.esNucleo(el(p, "principal", 1)!)]).toEqual([false, true, true, true]);
    // It withstands at least what the first one did, harder with its hardness, and defends itself.
    expect(solidezDe(e)).toBe(edificio("principal")!.solidez);
    expect(solidezDe({ ...e, dureza: 4 })).toBeCloseTo(edificio("principal")!.solidez * aguanta(4));
    cae(p, el(p, "principal")!);
    expect(p.bandos[0]!.fuera).toBe(false);
    expect(p.ganador).toBeUndefined();
    cae(p, e);
    expect(p.bandos[0]!.fuera).toBe(true);
    expect(p.ganador).toBe(1);
  });

  it("hace lo que hacía el maestro, aunque este ya no esté: llama residentes y jefes, abre el grimorio y da sus clases", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const e = culmina(p);
    const antes = p.gente(b).tope;
    cae(p, el(p, "principal")!);
    expect(p.gente(b).tope).toBe(antes);
    expect(p.casa(b, 1)).toBe("convivencia");
    expect(p.reclutar(b, 1)).toEqual({ ok: true });
    const hay = new Set(p.unidades.map((u) => u.id));
    p.avanza(6);
    const nuevo = p.unidades.find((u) => u.bando === 0 && !hay.has(u.id))!;
    expect(Math.hypot(nuevo.x - e.x, nuevo.z - e.z)).toBeLessThan(radioDe("convivencia") + 25);
    expect(p.investigar(b, "grimorio")).toEqual({ ok: true });
    expect(e.investiga?.id).toBe("grimorio");
    p.avanza(30);
    expect(p.puedeUnirse(b, 5)).toEqual({ ok: true });
    expect(p.puedeFormarse(b, e.id, "acogida")).toEqual({ ok: true });
  });

  it("los residentes y los maestros son la nueva raza, también los que llegan después: más energía y fuerza, y forma humana y animal", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const u = p.unidades.find((x) => x.bando === 0 && claseDe(x) === 1 && !x.heroe && x.trabaja === undefined)!;
    const golpe = fichaDe(p, u).golpe;
    const rol = u.profesion;
    culmina(p);
    for (const x of p.unidades) expect(!!x.raza, `${x.bando} ${x.clase}`).toBe(x.bando === 0 && claseDe(x) <= 2 && !x.heroe);
    expect(p.lleno(u)).toBeCloseTo(nivel(u.nivel).energia * NUEVA_RAZA.energia);
    expect(u.energia).toBeLessThanOrEqual(p.lleno(u));
    p.ponRol(b, [u.id], rol);
    expect(fichaDe(p, { ...u, nivel: 1, roles: {}, ayudada: {} }).golpe / golpe).toBeGreaterThan(1.1);
    expect(u.hechizos).toContain(TRANSFORMACION);
    expect(p.reclutar(b, 1)).toEqual({ ok: true });
    p.avanza(6);
    expect(p.unidades.at(-1)!.raza).toBe(true);
  });

  it("tiene habitaciones y salas especiales: acoge gente, y las formaciones tardan menos en todo el santuario", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const antes = p.gente(b).tope;
    const e = dentro(p).levantar(b, "convivencia", 3, 1);
    expect(p.gente(b).tope).toBe(antes + edificio("convivencia")!.poblacion!);
    b.investigadas.push("habitaciones-especies");
    expect(p.gente(b).tope).toBe(antes + edificio("convivencia")!.poblacion! + 6);
    const a = actividad("campeonato")!;
    expect(p.puedeFormarse(b, e.id, a.id)).toEqual({ ok: false, motivo: "grado" });
    expect(p.duraFormacion(b, a)).toBe(a.s);
    b.investigadas.push("estudio-especies");
    (p as unknown as { factores: Map<string, number> }).factores.clear();
    expect(p.duraFormacion(b, a)).toBeCloseTo(a.s * 0.8);
  });

  it("el rival también lo lleva a su último paso, y va a por el núcleo que lo sea ahora", () => {
    expect((RIVAL.plan as readonly string[]).filter((t) => t === "amp:convivencia")).toHaveLength(2);
    const p = dos(true);
    const r = new Rival(p, p.bandos[1]!);
    const e = culmina(p);
    for (const x of p.edificios) if (x.bando === 0) p.niebla.recuerdos[1]!.set(x.id, { ...x });
    expect((r as unknown as { masCercano: () => unknown }).masCercano()).toEqual({ x: e.x, z: e.z });
  });

  it("el rival que no ha vuelto a ver la base también sabe cuál es el núcleo; sin haber visto convivencia, va al maestro", () => {
    const p = dos(true);
    const r = new Rival(p, p.bandos[1]!) as unknown as { masCercano: () => unknown };
    const e = casi(p);
    const m = el(p, "principal")!;
    const visto = p.niebla.recuerdos[1]!;
    for (const x of [m, e]) visto.set(x.id, { ...x });
    expect(r.masCercano()).toEqual({ x: m.x, z: m.z });
    p.ampliar(p.bandos[0]!, e.id);
    p.avanza(40);
    expect([visto.get(e.id)!.paso, e.paso]).toEqual([2, 3]);
    expect(r.masCercano()).toEqual({ x: e.x, z: e.z });
    visto.delete(e.id);
    expect(r.masCercano()).toEqual({ x: m.x, z: m.z });
  });

  it("hereda la dureza que se pagó para el maestro, sin curarse ni pasar del tope", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const e = casi(p);
    const m = el(p, "principal")!;
    m.dureza = DUREZA.tope;
    e.solidez -= 100;
    p.ampliar(b, e.id);
    e.calma = -1e3; // nobody mends it meanwhile
    e.amplia!.falta = 0.01;
    e.endurece = { falta: 999, total: 999 };
    const tenia = b.recursos.materiaTecnica;
    p.avanza(0.1);
    expect([e.paso, e.dureza, e.endurece]).toEqual([3, DUREZA.tope, undefined]);
    expect(solidezDe(e)).toBe(solidezDe(m));
    expect(e.solidez).toBeCloseTo(solidezDe(e) - 100);
    expect(b.recursos.materiaTecnica).toBeGreaterThan(tenia);
  });

  it("los suyos y los del maestro esperan en dos filas, como cuando eran dos edificios", () => {
    const p = dos();
    const b = p.bandos[0]!;
    culmina(p);
    for (let i = 0; i < PARTIDA.cola; i++) b.colas.push({ nivel: 2, falta: 50 });
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: true });
    p.reclutar(b, 1);
    p.avanza(1);
    expect(b.colas.at(-1)!.falta).toBeLessThan(PARTIDA.reclutaS[1]!);
    expect(b.colas[0]!.falta).toBeLessThan(50);
    expect(b.colas[1]!.falta).toBe(50);
  });

  it("solo se construye en la base: será el núcleo, y el hogar está donde el núcleo", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    const q = p.solar(b, PRIMER_SOLAR_PUNTO);
    Object.assign(p.unidades.find((u) => u.bando === 0)!, { x: q.x, z: q.z });
    p.avanza(0.5);
    expect(p.libres(b)).toContain(PRIMER_SOLAR_PUNTO);
    expect(p.libres(b, "convivencia").every((i) => i < PRIMER_SOLAR_PUNTO)).toBe(true);
    expect(p.construir(b, "convivencia", PRIMER_SOLAR_PUNTO)).toEqual({ ok: false, motivo: "sitio" });
  });
});
