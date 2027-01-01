import { describe, expect, it } from "vitest";
import { CARTA, COCINA } from "../data/despensa";
import { ECONOMIA, PLAZA, SERVICIOS } from "../data/economia";
import { HORARIO } from "../data/horario";
import { edificio } from "../data/ejercito";
import { suple } from "./economia";
import { Partida, enCampo, type EdificioGuerra } from "./partida";

const una = (santuario = "sabana") => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false, nacidos: true });
const el = (p: Partida, tipo: string): EdificioGuerra => p.edificios.find((e) => e.bando === 0 && e.tipo === tipo)!;
const ocupa = (p: Partida) => {
  // Everyone of side 0 on the field is busy: in another building's works nobody is free for.
  for (const u of p.unidades) if (u.bando === 0 && enCampo(u)) u.descansa = 1e6;
};

describe("la economía del santuario (Berón 2027-01-01)", () => {
  it("vienen visitas de una en una a los edificios atendidos que ofrecen algo, y dejan dinero cada hora", () => {
    const p = una();
    const b = p.bandos[0]!;
    expect(p.cuentas(b)).toMatchObject({ entra: 0, visitas: 0 });
    p.avanza(HORARIO.horaS * 1.5);
    expect(el(p, "residencias").visitas).toBe(1);
    expect(el(p, "invernadero").visitas).toBe(0);
    p.avanza(HORARIO.horaS * 10);
    expect(el(p, "residencias").visitas).toBe(SERVICIOS.residencias!.plazas);
    expect(el(p, "principal").visitas).toBe(SERVICIOS.principal!.plazas + PLAZA.turistas);
    const antes = b.dinero;
    p.avanza(60);
    expect(b.dinero - antes).toBeCloseTo(p.cuentas(b).entra, 0);
    // With nobody to attend them, they go.
    p.sacar(b, el(p, "residencias").id, 9);
    p.avanza(1);
    expect(el(p, "residencias").visitas).toBe(0);
  });

  it("las Residencias suben la población y los turistas que recibe cada edificio, más cuantas más haya y más ampliadas", () => {
    const p = una();
    const b = p.bandos[0]!;
    const [casa, maestro] = [el(p, "residencias"), el(p, "principal")];
    const con = () => p.plazasVisita(b, maestro);
    expect(con()).toBe(SERVICIOS.principal!.plazas + PLAZA.turistas);
    // Those who sleep there eat of the larder; those who come to the square for the day, at its stalls.
    const comen = p.comensales(b);
    casa.visitas = 10;
    expect(p.comensales(b) - comen).toBe(6);
    // What takes no visitors still takes none, and her own square does not count twice.
    expect(p.plazasVisita(b, el(p, "invernadero"))).toBe(0);
    expect(p.plazasVisita(b, casa)).toBe(SERVICIOS.residencias!.plazas);
    const tope = p.gente(b).tope;
    b.recursos.energia = b.recursos.biomasa = 1e4;
    expect(p.construir(b, "residencias").ok).toBe(true);
    const otra = p.edificios.filter((e) => e.bando === 0 && e.tipo === "residencias").at(-1)!;
    // Not until it stands and someone attends it.
    expect(con()).toBe(SERVICIOS.principal!.plazas + PLAZA.turistas);
    otra.obra = 1;
    otra.contratados = 1;
    expect(con()).toBe(SERVICIOS.principal!.plazas + 2 * PLAZA.turistas);
    expect(p.gente(b).tope).toBeGreaterThan(tope);
    casa.paso = otra.paso = 3;
    expect(con()).toBeGreaterThan(SERVICIOS.principal!.plazas + 2 * PLAZA.turistas);
    // With nobody inside, no more than what is its own.
    casa.paso = otra.paso = 1;
    p.sacar(b, casa.id, 9);
    otra.contratados = 0;
    expect(con()).toBe(SERVICIOS.principal!.plazas);
  });

  it("si atacan el santuario, las visitas se ponen a salvo y no pagan hasta que pasa", () => {
    const p = una();
    p.avanza(HORARIO.horaS * 4);
    el(p, "taller").calma = 0;
    p.avanza(0.2);
    expect(p.cuentas(p.bandos[0]!).visitas).toBe(0);
    p.avanza(ECONOMIA.calmaS + HORARIO.horaS * 1.5);
    expect(p.cuentas(p.bandos[0]!).visitas).toBeGreaterThan(0);
  });

  it("el dinero paga los recursos que faltan para construir, y solo para eso", () => {
    const p = una();
    const b = p.bandos[0]!;
    const coste = edificio("invernadero")!.coste;
    Object.assign(b.recursos, { energia: coste.energia! - 20, materiaTecnica: coste.materiaTecnica!, alimentos: 0 });
    b.dinero = suple(b.recursos, coste) - 1;
    expect(p.puedeConstruir(b, "invernadero")).toEqual({ ok: false, motivo: "energia" });
    b.dinero = suple(b.recursos, coste) + 7;
    expect(suple(b.recursos, coste)).toBe(20 * ECONOMIA.recurso);
    expect(p.construir(b, "invernadero").ok).toBe(true);
    expect(b.dinero).toBe(7);
    expect(b.recursos).toMatchObject({ energia: 0, materiaTecnica: 0 });
    b.dinero = 9999;
    expect(p.puedeUnirse(b, 1)).toMatchObject({ ok: false });
  });

  it("sin nadie libre, una cuadrilla de fuera levanta lo pedido, pagada por horas; sin dinero, espera", () => {
    const p = una();
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { energia: 900, materiaTecnica: 900 });
    ocupa(p);
    b.dinero = 0;
    for (const t of ["residencias", "principal"]) p.sacar(b, el(p, t).id, 0);
    p.construir(b, "gimnasio");
    const g = el(p, "gimnasio");
    p.avanza(1);
    expect(g.obra).toBe(0);
    b.dinero = ECONOMIA.cuadrilla * ECONOMIA.salarioH + 1;
    p.avanza(1);
    expect(g.cuadrilla).toBeDefined();
    expect(p.manos(g)).toBe(ECONOMIA.cuadrilla);
    expect(g.obra).toBeGreaterThan(0);
    b.dinero = 500;
    p.avanza(30);
    expect(g.obra).toBe(1);
    expect(g.cuadrilla).toBeUndefined();
  });

  it("un externo cubre un puesto por horas: el edificio produce y está atendido; sin dinero se va, y quien llega de casa lo sustituye", () => {
    const p = una();
    const b = p.bandos[0]!;
    const h = el(p, "invernadero");
    const lleno = p.gana(b).energia;
    p.sacar(b, h.id, 9);
    expect(p.atiende(h)).toBe(false);
    b.dinero = 1000;
    expect(p.contratar(b, h.id).ok && p.contratar(b, h.id).ok).toBe(true);
    expect(b.dinero).toBe(1000 - 2 * ECONOMIA.salarioH);
    expect(p.contratar(b, h.id)).toEqual({ ok: false, motivo: "lleno" });
    expect(p.atiende(h)).toBe(true);
    expect(p.gana(b).energia).toBeCloseTo(lleno);
    // One of its own, sent there, takes one's place.
    const u = p.unidades.find((x) => x.bando === 0 && enCampo(x) && !x.heroe)!;
    expect(p.trabajar(b, [u.id], h.id)).toHaveLength(1);
    p.avanza(20);
    expect(p.trabajo(h)).toMatchObject({ contratados: 1, rinde: 1 });
    for (const e of p.edificios) if (e.bando === 0 && e !== h) p.sacar(b, e.id, 9);
    b.dinero = 0;
    p.sucesos = [];
    p.avanza(HORARIO.horaS + 0.5);
    expect(h.contratados).toBe(0);
    expect(p.sucesos).toContainEqual(expect.objectContaining({ tipo: "externos-se-van", cuantos: 1 }));
    expect(p.contratar(b, h.id)).toEqual({ ok: false, motivo: "dinero" });
  });

  it("el restaurante cocina solo con lo que hay en la despensa, si alguien lo atiende; y la comida alimenta a todos", () => {
    const p = una();
    const b = p.bandos[0]!;
    b.recursos.alimentos = 50;
    p.avanza(20);
    const hechos = () => CARTA.reduce((s, x) => s + b.despensa.cocinados[x.id]!, 0);
    expect(hechos()).toBeGreaterThan(20);
    expect(b.recursos.alimentos).toBeGreaterThan(50);
    expect(b.despensa.nutridos).toBe(1);
    // Nobody at the main building, no kitchen: the harvest waits in the larder.
    p.sacar(b, el(p, "principal").id, 9);
    const [n, mango] = [hechos(), b.despensa.hay.mango!];
    p.avanza(10);
    expect(hechos()).toBe(n);
    expect(b.despensa.hay.mango).toBeGreaterThan(mango);
    // Nothing left to eat: hunger comes, and one's breath comes back slower.
    b.recursos.alimentos = 0;
    p.avanza(HORARIO.horaS * 12);
    expect(b.despensa.nutridos).toBeLessThan(0.6);
  });

  it("el ritmo de la comida es lo que se cocina menos lo que se come: sin cocina, baja", () => {
    const p = una();
    const b = p.bandos[0]!;
    expect(p.ritmoComida(b)).toBeGreaterThan(0);
    b.recursos.alimentos = COCINA.listos;
    expect(p.ritmoComida(b)).toBeCloseTo(0);
    p.sacar(b, el(p, "principal").id, 9);
    expect(p.ritmoComida(b)).toBeLessThan(0);
  });

  it("una obra golpeada y parada no espanta a las visitas para siempre; el segundo externo paga lo que queda de la hora", () => {
    const p = una();
    const b = p.bandos[0]!;
    p.construir(b, "gimnasio");
    Object.assign(el(p, "gimnasio"), { calma: 0 });
    expect(p.enPeligro(b)).toBe(false);
    const h = el(p, "invernadero");
    p.sacar(b, h.id, 9);
    for (const e of p.edificios) if (e.bando === 0 && e !== h) p.sacar(b, e.id, 9);
    b.dinero = 50;
    p.contratar(b, h.id);
    p.avanza(HORARIO.horaS - 0.5);
    p.contratar(b, h.id);
    expect(b.dinero).toBeCloseTo(50 - ECONOMIA.salarioH * (1 + 0.5 / HORARIO.horaS), 1);
  });

  it("con todos los puestos llenos, un Centro de alimentación da de comer a todos los de una base y le sobra", () => {
    const p = una();
    const b = p.bandos[0]!;
    const alMinuto = (p.comensales(b) * COCINA.raciones * 60) / HORARIO.horaS / 24;
    expect(p.gana(b).alimentos).toBeGreaterThan(alMinuto * 3);
  });

  it("en el Polo, las fresas del Solar llegan a la despensa como fresas", () => {
    const p = una("polo-dragon");
    const b = p.bandos[0]!;
    for (const e of p.edificios) if (e.bando === 0 && (e.tipo === "campos" || e.tipo === "principal")) p.sacar(b, e.id, 9);
    const { fresa, mango } = b.despensa.hay;
    p.avanza(10);
    expect(b.despensa.hay.fresa).toBeGreaterThan(fresa!);
    expect(b.despensa.hay.mango).toBe(mango);
  });
});
