import { describe, expect, it } from "vitest";
import { edificio } from "../data/ejercito";
import { PARTIDA, REPETIBLES } from "../data/partida";
import { Partida, basesDe, radioDe, solaresDe, type UnidadGuerra } from "./partida";
import { Rival, planValido } from "./rival";

const dos = (ia: readonly [boolean, boolean] = [false, false], conJefes = false) =>
  new Partida({ bandos: ia.map((x, i) => ({ nombre: `B${i}`, santuario: "sabana", ia: x })), conJefes });
const rica = (p: Partida) => Object.assign(p.bandos[0]!.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
const suya = (p: Partida, b = 0) => p.unidades.filter((u) => u.bando === b);
const quedaSolo = (p: Partida, u: UnidadGuerra) => { for (const o of suya(p, u.bando)) if (o !== u) o.descansa = 9999; };

describe("una partida de la guerra amistosa", () => {
  it("cada bando empieza con su edificio principal, sus primeros edificios y su gente, y nada se pisa", () => {
    for (const n of [2, 3, 8]) {
      const p = new Partida({ bandos: Array.from({ length: n }, () => ({ nombre: "", santuario: "sabana", ia: true })), conJefes: false });
      expect(p.edificios).toHaveLength(n * PARTIDA.inicio.edificios.length);
      const sitios = basesDe(n).flatMap((b) => [{ ...b, r: 17 }, ...solaresDe(b).map((s) => ({ ...s, r: 11 }))]);
      for (const [i, a] of sitios.entries()) {
        expect(Math.hypot(a.x, a.z) + a.r).toBeLessThan(p.radio);
        for (const c of sitios.slice(i + 1)) expect(Math.hypot(a.x - c.x, a.z - c.z), `${n}`).toBeGreaterThan(a.r + c.r + 2);
      }
    }
  });
  it("produce con sus edificios, y sus oficios en casa producen más", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const antes = p.gana(b).alimentos;
    p.reclutar(b, 1, "agricultor");
    p.avanza(6);
    expect(b.recursos.materiaTecnica).toBeGreaterThan(PARTIDA.inicio.recursos.materiaTecnica);
    expect(p.gana(b).alimentos).toBeGreaterThan(antes);
  });
  it("construir se paga, tarda, y los constructores lo aceleran; en obras no cuenta", () => {
    const [con, sin] = [dos(), dos()];
    for (const u of suya(sin)) if (u.profesion === "constructor") u.descansa = 9999;
    for (const p of [con, sin]) {
      expect(p.construir(p.bandos[0]!, "biblioteca").ok).toBe(true);
      expect(p.puedeConstruir(p.bandos[0]!, "biblioteca")).toEqual({ ok: false, motivo: "existe" });
      p.avanza(13);
    }
    const obra = (p: Partida) => p.edificios.find((e) => e.tipo === "biblioteca")!.obra;
    expect(obra(con)).toBe(1);
    expect(obra(sin)).toBeLessThan(1);
    expect(dos().puedeConstruir(dos().bandos[0]!, "escuela")).toEqual({ ok: false, motivo: "grado" });
  });
  it("sube de grado y, con el conocimiento reunido, se unen los maestros; nada lo gasta", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.recursos.conocimiento = 0;
    p.mejorar(b);
    expect(p.puedeMejorar(b)).toEqual({ ok: false, motivo: "ocupado" });
    p.construir(b, "biblioteca");
    p.avanza(30);
    expect(b.grado).toBe(2);
    expect(p.puedeConstruir(b, "escuela")).toEqual({ ok: false, motivo: "conocimiento" });
    b.recursos.conocimiento = edificio("escuela")!.conocimiento! - 0.01;
    p.sucesos = [];
    p.avanza(1);
    expect(p.sucesos.filter((s) => s.tipo === "desbloquea" && s.bando === 0)).toHaveLength(1);
    const antes = b.recursos.conocimiento;
    expect(p.construir(b, "escuela").ok).toBe(true);
    expect(b.recursos.conocimiento).toBe(antes);
    p.avanza(30);
    b.recursos.conocimiento = 400;
    expect(p.reclutar(b, 2, "medico")).toEqual({ ok: true });
    expect(b.recursos.conocimiento).toBe(400);
    p.avanza(13);
    expect(suya(p).some((u) => u.nivel === 2 && u.profesion === "medico")).toBe(true);
  });
  it("los jefes finales solo juegan si todos los santuarios tienen el suyo; el primero solo cuesta su población", () => {
    expect(dos().puedeUnirse(dos().bandos[0]!, 5)).toEqual({ ok: false, motivo: "jefe" });
    expect(dos().puedeConstruir(dos().bandos[0]!, "salon")).toEqual({ ok: false, motivo: "jefe" });
    const p = dos([false, false], true);
    const b = p.bandos[0]!;
    p.construir(b, "salon");
    p.avanza(25);
    const energia = b.recursos.energia;
    expect(p.reclutar(b, 5, "guerrero")).toEqual({ ok: true });
    expect(b.recursos.energia).toBe(energia);
  });
  it("nadie se hace daño: a cero de energía se rinde, descansa en casa y vuelve entero", () => {
    const p = dos();
    const a = suya(p, 0).find((u) => u.profesion === "guerrero")!;
    const c = suya(p, 1).find((u) => u.profesion === "constructor")!;
    quedaSolo(p, a);
    quedaSolo(p, c);
    Object.assign(a, { x: 0, z: 0 });
    Object.assign(c, { x: 1.5, z: 0 });
    p.mandar(p.bandos[0]!, [a.id], { id: c.id });
    for (let i = 0; i < 300 && c.descansa === 0; i++) p.avanza(0.1);
    expect(c.descansa).toBeGreaterThan(0);
    expect(Math.hypot(c.x - p.bandos[1]!.x, c.z - p.bandos[1]!.z)).toBeLessThan(80);
    p.avanza(21);
    expect(c.descansa).toBe(0);
    expect(c.energia).toBe(100);
    expect(p.unidades).toContain(c);
  });
  it("andan a donde se les manda rodeando los edificios, y ninguno acaba dentro de uno", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const us = suya(p).filter((u) => u.profesion === "guerrero");
    const a = { x: b.x, z: b.z + 24 };
    p.mandar(b, us.map((u) => u.id), a);
    p.avanza(25);
    for (const u of us) {
      expect(Math.hypot(u.x - a.x, u.z - a.z)).toBeLessThan(7);
      for (const e of p.edificios) expect(Math.hypot(u.x - e.x, u.z - e.z)).toBeGreaterThan(radioDe(e.tipo) - 0.5);
    }
  });
  it("mandados a un edificio en obras, llegan a su lado y vuelven a trabajar; mandados a casa, dejan la pelea", () => {
    const p = dos();
    const b = p.bandos[0]!;
    p.construir(b, "biblioteca");
    const obra = p.edificios.at(-1)!;
    const us = suya(p).filter((u) => u.profesion === "constructor");
    p.mandar(b, us.map((u) => u.id), { x: obra.x, z: obra.z });
    p.avanza(25);
    for (const u of us) expect(u.orden.tipo).toBe("quieto");
    const [a] = suya(p).filter((u) => u.profesion === "guerrero");
    const [c] = suya(p, 1);
    Object.assign(a!, { x: 0, z: 0 });
    Object.assign(c!, { x: 0, z: -8, energia: 1e9 });
    p.avanza(1);
    expect(a!.rival).toBe(c!.id);
    p.mandar(b, [a!.id], { x: 0, z: 40 });
    p.avanza(3);
    expect(a!.z).toBeGreaterThan(14);
  });
  it("sin edificio principal un bando queda fuera, gana el último, y lo absorbido se reconstruye (el principal, primero)", () => {
    const p = dos();
    for (const u of suya(p, 1)) u.descansa = 9999;
    for (const tipo of ["campos", "principal"]) {
      const e = p.edificios.find((x) => x.bando === 1 && x.tipo === tipo)!;
      e.solidez = 1;
      e.proximo = Infinity;
      const us = suya(p, 0).filter((u) => u.profesion === "guerrero");
      for (const u of us) Object.assign(u, { x: e.x, z: e.z - radioDe(tipo) - 2 });
      p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: e.id });
      p.avanza(3);
    }
    expect(p.ganador).toBe(0);
    expect(p.bandos[1]!.fuera).toBe(true);
    expect(suya(p, 1)).toHaveLength(0);
    expect(p.porReconstruir(p.bandos[1]!).map((r) => r.id)).toEqual(["principal", "campos"]);
  });
  it("la misma partida, con pasos de reloj distintos, da lo mismo", () => {
    const juega = (dt: number) => {
      const p = dos([true, true]);
      const r = p.bandos.map((b) => new Rival(p, b));
      for (let t = 0; t < 60 - 1e-6; t += dt) p.avanza(dt), r.forEach((x) => x.piensa());
      return p.edificios.length + p.unidades.length;
    };
    expect(Math.abs(juega(0.1) - juega(0.5))).toBeLessThanOrEqual(2);
  });
});

describe("el rival", () => {
  const guerra = (n: number, ia: (i: number) => boolean, conJefes: boolean, hastaS: number) => {
    const p = new Partida({ bandos: Array.from({ length: n }, (_, i) => ({ nombre: `${i}`, santuario: "sabana", ia: ia(i) })), conJefes });
    const rs = p.bandos.filter((b) => b.ia).map((b) => new Rival(p, b));
    while (p.ganador === undefined && p.tiempo < hastaS) {
      p.avanza(0.5);
      rs.forEach((r) => r.piensa());
      p.sucesos = [];
    }
    return p;
  };
  it("su plan son edificios que existen, y solo repite los que se pueden repetir", () => {
    expect(planValido()).toBe(true);
    for (const t of new Set(["biblioteca", "escuela", "nucleo"])) expect(REPETIBLES.has(t)).toBe(false);
    expect(edificio("principal")!.solidez).toBeGreaterThan(0);
  });
  it("deja tiempo para empezar: a quien no hace nada le gana, pero no antes de cuatro minutos", () => {
    const p = guerra(2, (i) => i === 1, false, 1500);
    expect(p.ganador).toBe(1);
    expect(p.tiempo).toBeGreaterThan(240);
  });
  it("con jefes finales también acaba, y llega a los niveles altos", () => {
    const p = guerra(2, (i) => i === 1, true, 1500);
    expect(p.ganador).toBe(1);
    const q = guerra(2, () => true, true, 900);
    expect(Math.max(...q.bandos.map((b) => b.grado))).toBe(3);
  });
});
