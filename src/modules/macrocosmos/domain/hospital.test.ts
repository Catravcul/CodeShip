import { describe, expect, it } from "vitest";
import { HOSPITAL, PLAZA, SERVICIOS } from "../data/economia";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { OFICIOS_DE_CAMPO } from "../data/ejercito";
import { formacionDe } from "../data/heroes";
import { HORARIO } from "../data/horario";
import { investigacion, investigacionesDe } from "../data/investigaciones";
import { Rival } from "./rival";
import { Partida, type EdificioGuerra } from "./partida";

/** A match with side 0's hospital up, and someone inside if asked. */
function con(atendido: boolean, investigadas: readonly string[] = []) {
  const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false, nacidos: true });
  const b = p.bandos[0]!;
  b.grado = 2;
  Object.assign(b.recursos, { energia: 5000, materiaTecnica: 5000, biomasa: 5000, alimentos: 5000, conocimiento: 500 });
  b.investigadas.push(...investigadas);
  expect(p.construir(b, "hospital").ok).toBe(true);
  const h: EdificioGuerra = p.edificios.find((e) => e.bando === 0 && e.tipo === "hospital")!;
  for (let i = 0; i < 120 && h.obra < 1; i++) p.avanza(1);
  expect(h.obra).toBe(1);
  if (atendido) {
    b.dinero = 1e5;
    expect(p.contratar(b, h.id).ok).toBe(true);
  }
  return { p, b, h };
}

describe("el hospital (Berón 2027-01-01: «sirve más para los turistas y animales… consigue dinero por el seguro de vida»)", () => {
  it("atendido, recibe turistas y animales, y cada visita del santuario paga su seguro", () => {
    const { p, b, h } = con(true);
    p.avanza(HORARIO.horaS * 8);
    expect(h.visitas).toBe(SERVICIOS.hospital!.plazas + PLAZA.turistas);
    const c = p.cuentas(b);
    expect(c.visitas).toBeGreaterThan(h.visitas);
    const sin = p.edificios.filter((e) => e.bando === 0).reduce((s, e) => s + e.visitas * (SERVICIOS[e.tipo]?.tarifa ?? 0), 0);
    expect((c.entra * HORARIO.horaS) / 60).toBeCloseTo(sin + c.visitas * HOSPITAL.seguro);
    // What it says is what comes in.
    const antes = b.dinero;
    p.avanza(HORARIO.horaS);
    expect(b.dinero - antes).toBeCloseTo(((c.entra - c.sale) * HORARIO.horaS) / 60, 0);
  });

  it("sin nadie dentro no hay seguro ni pacientes", () => {
    const { p, b, h } = con(false);
    p.avanza(HORARIO.horaS * 3);
    expect([h.visitas, p.seguro(b), p.cuidaAnimales(b.lado)]).toEqual([0, 0, 1]);
  });

  it("los animales de su tierra se levantan el doble de rápido; los de la otra, como siempre", () => {
    const { p, b } = con(true);
    const de = (lado: number) => p.fauna.animales.find((a) => a.manada.casa.lado === lado && !a.cria && !a.grande && p.duelos.puede(a))!;
    const [mio, otro] = [de(b.lado), de(p.bandos[1]!.lado)];
    for (const a of [mio, otro]) p.duelos.siente(a, undefined, 1e9);
    p.avanza(20);
    const baja = (a: typeof mio) => DUELO_FAUNA.descansaS - a.duelo!.descansa;
    // (Its group may still be up for a few seconds: the same for both.)
    expect(baja(otro)).toBeGreaterThan(0);
    expect(baja(mio) / baja(otro)).toBeCloseTo(HOSPITAL.animales, 0);
  });

  it("un santuario que ya perdió no cura a nadie, aunque su hospital siga en pie", () => {
    const { p, b } = con(true);
    b.fuera = true;
    expect([p.seguro(b), p.cuidaAnimales(b.lado)]).toEqual([0, 1]);
  });

  it("el rival lo mantiene atendido cuando el seguro paga el puesto", () => {
    const { p, b, h } = con(false);
    const r = p.edificios.find((e) => e.bando === 0 && e.tipo === "residencias")!;
    for (const e of p.edificios) if (e.bando === 0) e.visitas = 0;
    expect(p.compensaHospital(b, h)).toBe(false);
    r.visitas = 20;
    expect(p.compensaHospital(b, h)).toBe(true);
    b.dinero = 1e4;
    const ia = new Rival(p, b);
    ia.piensa();
    expect(p.trabajo(h).contratados + p.trabajo(h).vienen).toBeGreaterThan(0);
  });

  it("sus áreas son investigaciones suyas: más seguro, más visitas y menos descanso", () => {
    expect(investigacionesDe("hospital").map((i) => i.id)).toEqual(["diagnostico", "quirofanos", "maternidad", "morgue"]);
    const { p, b, h } = con(true, ["diagnostico", "quirofanos", "maternidad"]);
    expect(p.seguro(b)).toBeCloseTo(HOSPITAL.seguro * 1.5);
    expect(p.plazasVisita(b, h)).toBe(Math.round((SERVICIOS.hospital!.plazas + p.turistas(b)) * 1.25));
    expect(p.cuidaAnimales(b.lado)).toBeCloseTo(HOSPITAL.animales / 0.8);
  });

  it("la medicina se investiga en ciencias y se aprende en el hospital", () => {
    expect(investigacion("medicina")!.edificio).toBe("biblioteca");
    expect(OFICIOS_DE_CAMPO.find((o) => o.id === "medico")!.edificio).toBe("hospital");
    expect(formacionDe("hospital").map((a) => a.id)).toEqual(["auxilios", "partos", "cirugia"]);
  });
});
