import { describe, expect, it } from "vitest";
import { FORMACION } from "../data/heroes";
import { investigacion } from "../data/investigaciones";
import { PARTIDA } from "../data/partida";
import { PASO_MAXIMO, TRABAJO, conPuestos } from "../data/trabajo";
import { Partida, enCampo, esNucleo, radioDe, vivencia, type BandoGuerra, type EdificioGuerra, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const dos = (ia: readonly [boolean, boolean] = [false, false]) => new Partida({ bandos: ia.map((x, i) => ({ nombre: `B${i}`, santuario: "sabana", ia: x })), conJefes: false });
const rico = (p: Partida, b = 0) => Object.assign(p.bandos[b]!.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
const el = (p: Partida, tipo: string, b = 0): EdificioGuerra => p.edificios.find((e) => e.bando === b && e.tipo === tipo)!;
const alza = (p: Partida, tipo: string, solar: number, b = 0): EdificioGuerra => (p as unknown as { levantar: (b: BandoGuerra, tipo: string, solar: number, obra: number) => EdificioGuerra }).levantar(p.bandos[b]!, tipo, solar, 1);
const libres = (p: Partida, b = 0): UnidadGuerra[] => p.unidades.filter((u) => u.bando === b && enCampo(u) && u.plantilla === undefined && !u.heroe);
/** One of its free people goes into that building, at once. */
const mete = (p: Partida, e: EdificioGuerra): UnidadGuerra => {
  const u = libres(p, e.bando).find((x) => x.orden.tipo === "quieto")!;
  Object.assign(u, { x: e.x + radioDe(e.tipo) + 2, z: e.z });
  expect(p.trabajar(p.bandos[e.bando]!, [u.id], e.id)).toHaveLength(1);
  p.avanza(0.5);
  expect(u.trabaja).toBe(e.id);
  return u;
};

describe("investigar y llamar gente piden a alguien dentro, que es también quien da las clases (Berón 2026-12-31 14:03)", () => {
  it("todo edificio tiene su puesto, y la partida arranca con los suyos atendidos: el maestro, el comandante y los demás", () => {
    const p = dos();
    for (const b of p.bandos) {
      for (const e of p.edificios.filter((x) => x.bando === b.id)) {
        const t = p.trabajo(e);
        expect(t.puestos, e.tipo).toBe(conPuestos(e.tipo) ? TRABAJO.puestos[0] : TRABAJO.encargados);
        expect(t.dentro, e.tipo).toHaveLength(conPuestos(e.tipo) ? TRABAJO.inicio : TRABAJO.encargados);
        expect(p.atiende(e), e.tipo).toBe(true);
      }
      // Its first people are still on the field: those inside came besides them.
      expect(libres(p, b.id)).toHaveLength(PARTIDA.inicio.gente.length);
    }
    expect(p.edificios.filter((e) => e.bando === 0 && esNucleo(e.tipo)).length).toBeGreaterThanOrEqual(2);
  });

  it("sin nadie dentro del edificio maestro no se llama gente: ni se pide ni avanza quien venía; al volver alguien, sigue", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    const casa = el(p, "principal");
    expect(p.reclutar(b, 1)).toEqual({ ok: true });
    const antes = p.unidades.length;
    // Whoever attends it comes out: the newcomer waits at the door.
    expect(p.sacar(b, casa.id)).toBe(1);
    expect(p.atiende(casa)).toBe(false);
    p.avanza(PARTIDA.reclutaS[1]! * 3);
    expect(p.unidades.length).toBe(antes);
    expect(b.colas).toHaveLength(1);
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: false, motivo: "nadie" });
    expect(p.reclutar(b, 1)).toEqual({ ok: false, motivo: "nadie" });
    // Someone on the way is not someone inside.
    const u = libres(p)[0]!;
    Object.assign(u, { x: casa.x + 60, z: casa.z });
    p.trabajar(b, [u.id], casa.id);
    expect(p.atiende(casa)).toBe(false);
    p.avanza(30);
    expect(u.trabaja).toBe(casa.id);
    expect(p.atiende(casa)).toBe(true);
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: true });
    p.avanza(PARTIDA.reclutaS[1]! + 1);
    expect(p.unidades.length).toBe(antes + 1);
  });

  it("sin nadie dentro no se investiga: no se puede pedir, y lo que estaba en marcha se para hasta que alguien entra", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    const gimnasio = alza(p, "gimnasio", 6);
    expect(p.trabajo(gimnasio).puestos).toBe(TRABAJO.encargados);
    expect(p.atiende(gimnasio)).toBe(false);
    expect(p.puedeInvestigar(b, "fuerza")).toEqual({ ok: false, motivo: "nadie" });
    expect(p.investigar(b, "fuerza")).toEqual({ ok: false, motivo: "nadie" });
    const u = mete(p, gimnasio);
    expect(p.investigar(b, "fuerza")).toEqual({ ok: true });
    p.avanza(investigacion("fuerza")!.s / 2);
    const falta = gimnasio.investiga!.falta;
    expect(falta).toBeLessThan(investigacion("fuerza")!.s);
    // Out: it stops where it was, and nothing is lost.
    expect(p.sacar(b, gimnasio.id)).toBe(1);
    expect(u.trabaja).toBeUndefined();
    p.avanza(60);
    expect(gimnasio.investiga!.falta).toBe(falta);
    expect(b.investigadas).not.toContain("fuerza");
    mete(p, gimnasio);
    p.avanza(investigacion("fuerza")!.s);
    expect(b.investigadas).toContain("fuerza");
  });

  it("las clases (la acogida, el yoga, la cocina) las da primero quien atiende el edificio, si tiene más nivel; sin nadie no se paran: va a darlas otro (`instructorDe`)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    const gimnasio = alza(p, "gimnasio", 6);
    const alumno = libres(p).filter((u) => vivencia(u)).at(-1)!;
    for (const [tipo, clase] of [["principal", "acogida"], ["campos", "cocina"], ["gimnasio", "yoga"]] as const) expect(FORMACION.find((f) => f.id === clase)!.edificio).toBe(tipo);
    // Nobody inside: the class is still to be had, from someone who comes for it.
    expect(p.atiende(gimnasio)).toBe(false);
    expect(p.puedeFormarse(b, gimnasio.id, "yoga", alumno)).toEqual({ ok: true });
    expect(p.instructorDe(b, gimnasio.id, alumno.nivel, alumno)?.suyo?.trabaja).toBeUndefined();
    // Whoever attends it, of more level than the pupil, is the one who gives it.
    const dentro = mete(p, gimnasio);
    dentro.nivel = 3;
    expect(p.instructorDe(b, gimnasio.id, alumno.nivel, alumno)?.suyo).toBe(dentro);
    // Of the pupil's level, not: someone else has to.
    dentro.nivel = alumno.nivel;
    expect(p.instructorDe(b, gimnasio.id, alumno.nivel, alumno)?.suyo).not.toBe(dentro);
  });

  it("ampliado al máximo funciona solo: ya no pide a nadie; y el edificio maestro, en su grado 3", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    const gimnasio = alza(p, "gimnasio", 6);
    const u = mete(p, gimnasio);
    gimnasio.paso = PASO_MAXIMO;
    p.avanza(0.5);
    // Its attendant is out by the door, and it needs nobody.
    expect(u.trabaja).toBeUndefined();
    expect(enCampo(u)).toBe(true);
    expect(p.trabajo(gimnasio)).toMatchObject({ puestos: 0, automatico: true });
    expect(p.atiende(gimnasio)).toBe(true);
    expect(p.investigar(b, "fuerza")).toEqual({ ok: true });
    expect(p.entra(b, gimnasio.id)).toEqual({ ok: false, motivo: "automatico" });
    const casa = el(p, "principal");
    p.sacar(b, casa.id);
    expect(p.atiende(casa)).toBe(false);
    b.grado = 3;
    expect(p.atiende(casa)).toBe(true);
    expect(p.trabajo(casa)).toMatchObject({ puestos: 0, automatico: true });
    expect(p.puedeUnirse(b, 2)).toEqual({ ok: true });
  });

  it("lo que un edificio da por sí solo sigue igual sin nadie: el comandante da lo suyo y se defiende", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const antes = p.gana(b);
    for (const e of p.edificios.filter((x) => x.bando === 0 && !conPuestos(x.tipo))) p.sacar(b, e.id, 9);
    expect(p.gana(b)).toEqual(antes);
  });

  it("el rival también: atiende siempre su edificio maestro y llena los que producen; los demás, cuando les pide algo y no hay nadie", () => {
    const p = dos([false, true]);
    const r = new Rival(p, p.bandos[1]!);
    const b = p.bandos[1]!;
    const gimnasio = alza(p, "gimnasio", 6, 1);
    const suyos = () => p.edificios.filter((x) => x.bando === 1);
    for (const e of suyos()) p.sacar(b, e.id, 9);
    expect(p.atiende(el(p, "principal", 1))).toBe(false);
    const piensa = (hasta: () => boolean) => { for (let i = 0; i < 400 && !hasta(); i++) (p.avanza(0.5), r.piensa()); };
    piensa(() => suyos().every((e) => !(conPuestos(e.tipo) || e.tipo === "principal") || p.trabajo(e).dentro.length >= p.trabajo(e).puestos));
    expect(p.atiende(el(p, "principal", 1))).toBe(true);
    for (const e of suyos().filter((x) => conPuestos(x.tipo))) expect(p.trabajo(e).dentro.length, e.tipo).toBe(p.trabajo(e).puestos);
    // Nothing asked of its training centre yet: nobody is spent on it. A research it cannot ask for there, and someone goes in.
    expect(p.atiende(gimnasio)).toBe(false);
    rico(p, 1);
    (r as unknown as { sinNadie: Set<string> }).sinNadie.add("gimnasio");
    piensa(() => p.atiende(gimnasio));
    expect(p.atiende(gimnasio)).toBe(true);
    expect(p.investigar(b, "fuerza")).toEqual({ ok: true });
  });
});
