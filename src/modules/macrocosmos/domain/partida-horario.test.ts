import { describe, expect, it } from "vitest";
import { HORARIO } from "../data/horario";
import { Partida, enCampo, type EdificioGuerra, type UnidadGuerra } from "./partida";

// (With everyone of Nevaeh's born and no titan: nobody attacks but who the test says.)
const dos = () => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false, nacidos: true });
const DIA = HORARIO.diaH * HORARIO.horaS;
const suyos = (p: Partida) => p.unidades.filter((u) => u.bando === 0 && !u.heroe);
const tropa = (p: Partida) => suyos(p).filter((u) => enCampo(u) && u.plantilla === undefined);
const de = (p: Partida, e: EdificioGuerra) => suyos(p).filter((u) => u.plantilla === e.id);
const ataca = (p: Partida, e: EdificioGuerra) => (p as unknown as { gasta(e: EdificioGuerra, f: number): void }).gasta(e, 1);
const libra = (u: UnidadGuerra, libre = 0) => Object.assign(u.horas, { trabajo: HORARIO.trabajoH + HORARIO.estudioH, libre });

describe("las jornadas por horas en la guerra (Berón 2027-01-01)", () => {
  it("ningún puesto se queda sin nadie en dos días enteros: cada uno tiene su relevo, y todos trabajan y descansan", () => {
    const p = dos();
    const es = p.edificios.filter((e) => e.bando === 0 && p.trabajo(e).puestos);
    const dentro = new Set<number>();
    const libres = new Set<number>();
    const gente = p.gente(p.bandos[0]!).usado;
    while (p.tiempo < DIA * 2) {
      p.avanza(1);
      for (const e of es) expect(p.trabajo(e).dentro, `${e.tipo} ${p.tiempo}`).toHaveLength(e.quiere);
      for (const u of suyos(p)) if (u.trabaja !== undefined) dentro.add(u.id);
      else if (p.turno(u) === "libre") libres.add(u.id);
    }
    for (const e of es) for (const u of de(p, e)) expect([dentro.has(u.id), libres.has(u.id)]).toEqual([true, true]);
    // Off duty they take no room either.
    expect(p.gente(p.bandos[0]!).usado).toBe(gente);
  });
  it("dentro se cansan poco a poco, y fuera se recuperan", () => {
    const p = dos();
    const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "taller")!;
    const [u] = p.trabajo(e).dentro;
    const antes = u!.energia;
    p.avanza(10);
    expect(u!.energia).toBeLessThan(antes);
    expect(u!.energia).toBeGreaterThan(antes * 0.9);
    while (u!.trabaja !== undefined) p.avanza(1);
    p.avanza(50);
    expect(u!.energia).toBe(p.lleno(u!));
  });
  it("en su tiempo libre no aceptan trabajo, pero van a donde los mandes, y eso no les cuenta como descanso", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const us = tropa(p);
    p.sacar(b, taller.id);
    us.forEach((u) => libra(u, 1));
    expect(p.trabajar(b, us.map((u) => u.id), taller.id)).toEqual([]);
    p.mandar(b, [us[0]!.id], { x: b.x * 0.3, z: b.z * 0.3 });
    expect(us[0]!.orden.tipo).toBe("ir");
    p.avanza(HORARIO.horaS);
    expect(us[0]!.horas.libre).toBeCloseTo(1, 1);
    expect(us[1]!.horas.libre).toBeCloseTo(2, 1);
  });
  it("quien es de un edificio no va con la tropa; al sacarlo, sí", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const relevo = de(p, taller).find((u) => u.trabaja === undefined)!;
    p.mandar(b, [relevo.id], { x: 0, z: 0 });
    expect(relevo.orden.tipo).toBe("quieto");
    // First whoever is inside; with nobody in, those off duty.
    expect([p.sacar(b, taller.id, 9), p.sacar(b, taller.id, 9)]).toEqual([2, 2]);
    p.mandar(b, [relevo.id], { x: 0, z: 0 });
    expect(relevo.orden.tipo).toBe("ir");
  });
  it("un puesto nuevo trae a su relevo una sola vez", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const antes = suyos(p).length;
    p.sacar(b, taller.id);
    expect(p.entra(b, taller.id)).toEqual({ ok: true });
    p.avanza(30);
    expect(p.trabajo(taller).dentro).toHaveLength(2);
    expect(suyos(p)).toHaveLength(antes);
  });
  it("si atacan los edificios, las jornadas se pausan y todos están disponibles; tras la calma descansa media plantilla un día, la otra al siguiente, y siguen donde estaban", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const relevo = de(p, taller).find((u) => u.trabaja === undefined)!;
    ataca(p, taller);
    const horas = suyos(p).map((u) => [u.horas.trabajo, u.horas.libre]);
    for (const u of suyos(p)) expect(p.turno(u)).toBe("alerta");
    expect(p.disponible(relevo)).toBe(true);
    p.avanza(HORARIO.calmaH * HORARIO.horaS - 5);
    expect(p.enAlerta(b)).toBe(true);
    p.avanza(8);
    const libres = () => new Set(suyos(p).filter((u) => p.turno(u) === "libre").map((u) => u.id));
    const uno = libres();
    // Half of each building's: its posts are still taken.
    for (const e of p.edificios.filter((x) => x.bando === 0 && x.quiere)) expect(de(p, e).filter((u) => uno.has(u.id))).toHaveLength(e.quiere);
    p.avanza(DIA);
    const otro = libres();
    expect([...uno].some((id) => otro.has(id))).toBe(false);
    expect(uno.size + otro.size).toBe(suyos(p).length);
    for (const e of p.edificios.filter((x) => x.bando === 0 && x.quiere)) expect(p.trabajo(e).dentro).toHaveLength(e.quiere);
    expect(suyos(p).map((u) => [u.horas.trabajo, u.horas.libre])).toEqual(horas);
    p.avanza(DIA);
    expect([b.ataque, b.descanso]).toEqual([undefined, undefined]);
    // Struck again in the middle of it, everyone is there again.
    ataca(p, taller);
    expect(p.turno(relevo)).toBe("alerta");
  });
  it("«Sale uno» saca a uno: ni deja sin gente el puesto del que se está formando, ni vuelve quien ya iba de camino", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    p.defiende(b, taller.id);
    expect(p.sacar(b, taller.id)).toBe(1);
    expect(taller.quiere).toBe(1);
    const va = de(p, taller)[0]!;
    va.orden = { tipo: "trabajar", edificio: taller.id };
    while (de(p, taller).length) p.sacar(b, taller.id);
    expect([va.orden.tipo, va.plantilla]).toEqual(["quieto", undefined]);
    p.avanza(20);
    expect(p.trabajo(taller).dentro).toEqual([]);
  });
  it("junto a alguien de fuera, los suyos se siguen relevando", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    p.sacar(b, taller.id);
    b.dinero = 1e4;
    expect(p.contratar(b, taller.id)).toEqual({ ok: true });
    while (p.tiempo < DIA) p.avanza(1), expect(p.trabajo(taller).dentro).toHaveLength(1);
  });
  it("al automatizarse un edificio, sus relevos pasan a la tropa solo si caben", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const { nace } = p as unknown as { nace: (this: Partida, b: unknown, n: number, r: string, i: number) => UnidadGuerra };
    while (p.gente(b).usado < p.gente(b).tope - 1) nace.call(p, b, 1, "guerrero", 0);
    taller.paso = 3;
    p.avanza(3);
    expect(p.trabajo(taller).automatico).toBe(true);
    expect(p.gente(b).usado).toBe(p.gente(b).tope);
  });
  it("quien fue a pelear desde su edificio vuelve a casa al pasar el ataque", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const taller = p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const relevo = de(p, taller).find((u) => u.trabaja === undefined)!;
    ataca(p, taller);
    p.mandar(b, [relevo.id], { x: b.x * -0.5, z: b.z * -0.5 });
    expect(relevo.orden.tipo).toBe("ir");
    p.avanza(HORARIO.calmaH * HORARIO.horaS + 2);
    expect(relevo.orden.tipo).not.toBe("ir");
    p.avanza(60);
    expect(Math.hypot(relevo.x - b.x, relevo.z - b.z)).toBeLessThan(80);
  });
});
