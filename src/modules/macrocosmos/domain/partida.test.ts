import { describe, expect, it } from "vitest";
import { edificio } from "../data/ejercito";
import { COMANDANTE } from "../data/mapa";
import { PARTIDA, REPETIBLES } from "../data/partida";
import { agua } from "./ejercito";
import { PRIMER_SOLAR_PUNTO, Partida, radioDe, solaresDe, type UnidadGuerra } from "./partida";
import { basesDe } from "./terreno";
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
    Object.assign(a, { x: 0, z: 32 });
    Object.assign(c, { x: 1.5, z: 32 });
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
    for (const o of suya(p, 1)) if (o !== c) o.descansa = 9999;
    // Between its base's plots: no wall there.
    Object.assign(a!, { x: b.x, z: b.z - 46 });
    Object.assign(c!, { x: b.x, z: b.z - 54, energia: 1e9 });
    p.avanza(1);
    expect(a!.rival).toBe(c!.id);
    p.mandar(b, [a!.id], { x: b.x, z: b.z + 24 });
    p.avanza(3);
    expect(a!.z).toBeGreaterThan(b.z - 46 + 14);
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

describe("la niebla y los puntos clave en la partida", () => {
  const llega = (p: Partida, u: UnidadGuerra, a: { x: number; z: number }) => (Object.assign(u, a), p.avanza(0.6));
  it("al empezar un bando ve su base y nada del rival; al llegar alguien, ve lo que hay, y al irse lo recuerda como estaba", () => {
    const p = dos();
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    expect(p.niebla.ve(b.id, b.x, b.z)).toBe(true);
    expect(p.niebla.conoce(b.id, r.x, r.z)).toBe(false);
    expect(p.niebla.recuerdos[b.id]!.size).toBe(0);
    const u = suya(p).find((x) => x.profesion === "explorador")!;
    for (const e of p.edificios) e.proximo = Infinity;
    for (const x of suya(p, 1)) x.descansa = 9999;
    llega(p, u, { x: r.x, z: r.z + 30 });
    expect(p.niebla.recuerdos[b.id]!.size).toBeGreaterThan(0);
    const visto = p.edificios.find((e) => e.bando === r.id && e.tipo === "principal")!;
    llega(p, u, { x: b.x + 22, z: b.z });
    p.mandar(b, [u.id], { x: b.x + 22, z: b.z });
    expect(p.niebla.ve(b.id, r.x, r.z)).toBe(false);
    expect(p.niebla.conoce(b.id, r.x, r.z)).toBe(true);
    const antes = p.niebla.recuerdos[b.id]!.get(visto.id)!.solidez;
    visto.solidez = 5;
    p.avanza(1);
    expect(p.niebla.recuerdos[b.id]!.get(visto.id)!.solidez).toBe(antes);
  });
  it("en un punto clave se construye solo con gente propia allí, una vez cada solar, y su comandante trae agua", () => {
    const p = dos();
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    rica(p);
    expect(p.libres(b).some((i) => i >= PRIMER_SOLAR_PUNTO)).toBe(false);
    const q = p.terreno.puntos[1]!;
    const u = suya(p).find((x) => x.profesion === "constructor")!;
    llega(p, u, p.terreno.pisable(q.x + 24, q.z));
    const solar = p.libres(b).find((i) => i >= PRIMER_SOLAR_PUNTO)!;
    expect(Math.hypot(p.solar(b, solar).x - q.x, p.solar(b, solar).z - q.z)).toBeCloseTo(COMANDANTE.solaresM);
    expect(p.construir(b, "campos", solar)).toEqual({ ok: true });
    expect(p.libres(r)).not.toContain(solar);
    for (let i = 0; i < 6; i++) p.construir(b, "campos");
    const seca = agua(p.comoBando(b).edificios).cubre;
    p.avanza(40);
    expect(p.puntosDe(b)).toEqual([1]);
    expect(agua(p.comoBando(b).edificios, COMANDANTE.agua).cubre).toBeGreaterThan(agua(p.comoBando(b).edificios).cubre);
    expect(seca).toBeGreaterThan(0);
  });
  it("de una base a otra se va por los caminos, sin pisar monte ni bosque; el guardián vuela por encima", () => {
    const p = dos();
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    const us = suya(p).filter((x) => x.profesion === "guerrero");
    for (const x of suya(p, 1)) x.descansa = 9999;
    const a = p.terreno.pisable(r.x, r.z + 62);
    p.mandar(b, us.map((u) => u.id), a);
    for (let t = 0; t < 130; t++) {
      p.avanza(1);
      for (const u of us) if (u.descansa === 0) expect(p.terreno.libre(u.x, u.z)).toBe(true);
      if (us.some((u) => Math.hypot(u.x - a.x, u.z - a.z) < 12)) break;
    }
    expect(us.some((u) => Math.hypot(u.x - a.x, u.z - a.z) < 12)).toBe(true);
  });
  it("mandados a cualquier sitio, todos llegan y dejan la orden (también junto a un recodo)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    for (const u of suya(p, 1)) u.descansa = 9999;
    for (const e of p.edificios) e.proximo = Infinity;
    const us = suya(p);
    for (const [x, z] of [[-170, 82], [150, 60], [-120, 130], [60, 90]] as const) {
      p.mandar(b, us.map((u) => u.id), { x, z });
      p.avanza(95);
      for (const u of us) expect(u.orden.tipo, `${u.profesion} a ${x}, ${z}`).toBe("quieto");
    }
  });
  it("al guardián que vuela sobre un monte se le ve si está cerca", () => {
    const p = dos();
    const u = suya(p).find((x) => x.profesion === "guerrero")!;
    const c = suya(p, 1)[0]!;
    quedaSolo(p, u);
    quedaSolo(p, c);
    const b = p.bandos[0]!;
    Object.assign(c, { nivel: 4, energia: 1500, x: b.x, z: b.z - 88 });
    Object.assign(u, { x: b.x, z: b.z - 66 });
    expect(p.terreno.libre(c.x, c.z)).toBe(false);
    p.avanza(0.6);
    expect(p.niebla.ve(0, c.x, c.z)).toBe(true);
  });
  it("lo que un bando fuera tenía en un punto clave deja su sitio libre", () => {
    const p = new Partida({ bandos: [0, 1, 2].map((i) => ({ nombre: `${i}`, santuario: "sabana", ia: false })), conJefes: false });
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    const q = p.terreno.puntos[2]!;
    Object.assign(r.recursos, { energia: 9e4, biomasa: 9e4 });
    llega(p, suya(p, 1)[0]!, p.terreno.pisable(q.x + 24, q.z));
    const solar = p.libres(r).find((i) => i >= PRIMER_SOLAR_PUNTO)!;
    p.construir(r, "campos", solar);
    for (const u of suya(p, 1)) u.descansa = 9999;
    const casa = p.edificios.find((e) => e.bando === 1 && e.tipo === "principal")!;
    casa.solidez = 1;
    casa.proximo = Infinity;
    const u = suya(p).find((x) => x.profesion === "guerrero")!;
    Object.assign(u, { x: casa.x, z: casa.z - radioDe("principal") - 2 });
    p.mandar(b, [u.id], { id: casa.id });
    p.avanza(3);
    expect(r.fuera).toBe(true);
    expect(p.edificios.some((e) => e.solar === solar && e.bando === 1)).toBe(false);
  });
  it("de lo que no se ve, solo se sabe lo que se recuerda: un edificio caído en la oscuridad sigue en la memoria", () => {
    const p = dos();
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    for (const e of p.edificios) e.proximo = Infinity;
    for (const x of suya(p, 1)) x.descansa = 9999;
    const u = suya(p).find((x) => x.profesion === "explorador")!;
    llega(p, u, { x: r.x, z: r.z + 30 });
    const e = p.edificios.find((x) => x.bando === 1 && x.tipo === "principal")!;
    llega(p, u, { x: b.x + 22, z: b.z });
    p.edificios.splice(p.edificios.indexOf(e), 1);
    (p as unknown as { porId: Map<number, unknown> }).porId.delete(e.id);
    expect(p.sabe(b, e.id)?.tipo).toBe("principal");
    u.orden = { tipo: "atacar", a: e.id };
    p.avanza(0.2);
    expect(u.orden.tipo).toBe("ir");
  });
  it("no se persigue ni se golpea a quien no se ve, a través de un monte", () => {
    const p = dos();
    const u = suya(p).find((x) => x.profesion === "guerrero")!;
    const c = suya(p, 1)[0]!;
    quedaSolo(p, u);
    quedaSolo(p, c);
    // Two open spots within sight's reach, with a wall between.
    const { terreno: t } = p;
    const libres = Array.from({ length: 4000 }, (_, i) => ({ x: ((i * 37) % 400) - 200, z: ((i * 91) % 300) - 150 })).filter((q) => t.libre(q.x, q.z) && t.puntos.every((k) => Math.hypot(k.x - q.x, k.z - q.z) > 24));
    const par = libres.flatMap((a) => libres.filter((c) => Math.abs(Math.hypot(a.x - c.x, a.z - c.z) - 18) < 3 && !t.recto(a.x, a.z, c.x, c.z, true)).slice(0, 1).map((c) => ({ a, b: c })))[0];
    expect(par).toBeDefined();
    Object.assign(u, par!.a);
    Object.assign(c, par!.b);
    p.avanza(2);
    expect(u.rival).toBeUndefined();
    expect(c.energia).toBe(100);
  });
});

describe("el rival", () => {
  it("juega con la misma niebla: no va a por nadie hasta que lo ha visto, y toma puntos clave", () => {
    const p = dos([false, true]);
    const r = new Rival(p, p.bandos[1]!);
    let primero = Infinity;
    while (p.tiempo < 420 && p.ganador === undefined) {
      p.avanza(0.5);
      r.piensa();
      p.sucesos = [];
      if (p.niebla.recuerdos[1]!.size && primero === Infinity) primero = p.tiempo;
      // Before seeing anyone, nobody of its own heads for the other's base (the scout looks at what it does not know).
      if (primero === Infinity) for (const u of suya(p, 1)) if (u.orden.tipo === "atacar") expect(p.niebla.conoce(1, u.x, u.z)).toBe(true);
    }
    expect(primero).toBeGreaterThan(30);
    expect(primero).toBeLessThan(420);
    expect(p.puntosDe(p.bandos[1]!).length).toBeGreaterThan(0);
  });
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
