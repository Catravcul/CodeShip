import { describe, expect, it } from "vitest";
import { EDIFICIOS, OFICIOS_DE_CAMPO, nivel, type Rol } from "../data/ejercito";
import { OFICIOS, PARTIDA } from "../data/partida";
import { ICONO_ROL, ROL, ROLES } from "../data/roles";
import { CATASTROFE } from "../data/santuarios-guerra";
import { Partida, radioDe, type BandoGuerra, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";
import { aguantePropio, curaCon, defensaCon, fuerzaCon, golpePropio, nivelDe, nivelRol, pasoPropio, pesoRol, queDa, reposoCon, sabiendo, siguienteRol, suma } from "./roles";

const dos = (ia = false) => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia })), conJefes: false });
const suya = (p: Partida, b = 0) => p.unidades.filter((u) => u.bando === b);
/** Someone inside each of that side's buildings that has nobody: whoever attends it (Berón 2026-12-31 14:03), come for that. */
const atendidos = (p: Partida, b = 0) => {
  for (const e of p.edificios.filter((x) => x.bando === b && x.obra >= 1 && !p.atiende(x)))
    Object.assign((p as unknown as { nace: (b: BandoGuerra, n: 1, para: undefined, i: number) => UnidadGuerra }).nace(p.bandos[b]!, 1, undefined, 0), { trabaja: e.id, plantilla: e.id, x: e.x, z: e.z, horas: { trabajo: -1e6, libre: 0, despierto: 0 } });
};
/** Only these on the field, out of reach of any building, in a row. */
function solos(p: Partida, us: readonly (readonly [UnidadGuerra, Rol, number?])[]): void {
  for (const e of p.edificios) e.proximo = Infinity;
  for (const o of p.unidades) o.descansa = 9999;
  us.forEach(([u, rol, n], i) => {
    p.ponRol(p.bandos[u.bando]!, [u.id], rol);
    if (n) u.roles[rol] = ROL.niveles[n - 1]!;
    Object.assign(u, { descansa: 0, x: i * 3, z: 32, orden: { tipo: "quieto" }, calma: 0 });
  });
}

describe("los roles (Berón 2026-12-30 15:34)", () => {
  it("son los seis puestos del campo, cada uno con su marca, su reparto y el edificio donde se aprende antes", () => {
    expect([...ROLES].sort()).toEqual(["adepto", "estratega", "explorador", "guerrero", "medico"]);
    for (const o of OFICIOS_DE_CAMPO) {
      expect(ICONO_ROL[o.id]).toBeTruthy();
      expect(ROL.reparto[o.id]).toBeGreaterThan(0);
      expect(EDIFICIOS.some((e) => e.id === o.edificio)).toBe(true);
      for (const n of [1, 8]) expect(queDa(o.id, n)).toMatch(/\S/);
      expect(queDa(o.id, 8)).not.toBe(queDa(o.id, 1));
    }
  });
  it("el nivel de rol va de 1 a 8 y es otro que el general: no cambia la energía", () => {
    expect(ROL.niveles).toHaveLength(8);
    expect([0, 29, 30, 524, 525, 9e9].map(nivelDe)).toEqual([1, 1, 2, 7, 8, 8]);
    const p = dos();
    const u = suya(p)[0]!;
    const lleno = p.lleno(u);
    u.roles[u.profesion] = 9e9;
    p.avanza(0.5);
    expect(u.nivel).toBe(1);
    expect(p.lleno(u)).toBe(lleno);
    expect(nivelRol(u)).toBe(8);
  });
  it("lo que da un rol crece con su nivel, y varios juntos suman cada vez menos, con un tope", () => {
    expect(suma([])).toBe(0);
    expect(suma([1])).toBe(1);
    expect(suma([1, 1])).toBe(1.5);
    expect(suma([1, 8])).toBeCloseTo(pesoRol(8) + 0.5);
    expect(suma([8, 8, 8, 8, 8])).toBe(ROL.suma);
    for (const f of [fuerzaCon, (s: number) => 1 - defensaCon(s), (s: number) => curaCon(s, 100), (s: number) => 1 - reposoCon(s)]) expect(f(suma([8]))).toBeGreaterThan(f(suma([1])));
    // The big ones get more: a share of their own energy.
    expect(curaCon(1, 3000)).toBeGreaterThan(5 * curaCon(1, 100));
    expect(reposoCon(ROL.suma)).toBeGreaterThanOrEqual(OFICIOS.medico.reposoMinimo);
    const g = (n: number) => aguantePropio({ profesion: "guerrero", roles: sabiendo(n), rota: false, jornada: 0 });
    expect(g(8)).toBeLessThan(g(1));
    expect(g(8)).toBeGreaterThan(0.5);
  });
  it("cualquiera cubre cualquier puesto, y lo aprendido de cada uno se queda", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const u = suya(p)[0]!;
    p.ponRol(b, [u.id], "medico");
    expect(u).toMatchObject({ profesion: "medico", rota: false });
    p.avanza(20);
    const sabe = u.roles.medico!;
    expect(sabe).toBeGreaterThan(0);
    p.ponRol(b, [u.id], "explorador");
    p.avanza(5);
    expect(u.roles.medico).toBe(sabe);
    // Nobody's but one's own.
    const otro = suya(p, 1)[0]!;
    const rol = otro.profesion;
    p.ponRol(b, [otro.id], "medico");
    expect(otro.profesion).toBe(rol);
  });
  it("quien rota cambia de puesto cada jornada, nunca en plena pelea; quien se queda fijo, no", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [u, fijo] = suya(p) as [UnidadGuerra, UnidadGuerra];
    p.ponRol(b, [fijo.id], "medico");
    expect(u.rota).toBe(true);
    const primero = u.profesion;
    p.avanza(ROL.jornadaS - 1);
    expect(u.profesion).toBe(primero);
    for (let i = 0; i < 40; i++) (u.calma = 0), p.avanza(0.1);
    expect(u.profesion).toBe(primero);
    p.avanza(PARTIDA.calmaS + 1);
    expect(u.profesion).not.toBe(primero);
    expect(fijo.profesion).toBe("medico");
    // Told to stay, it stays; told to rotate again, its day starts then.
    p.rotar(b, [u.id], false);
    const ahora = u.profesion;
    p.avanza(ROL.jornadaS + 10);
    expect(u.profesion).toBe(ahora);
    p.rotar(b, [u.id], true);
    p.avanza(ROL.jornadaS - 5);
    expect(u.profesion).toBe(ahora);
    p.avanza(10);
    expect(u.profesion).not.toBe(ahora);
  });
  it("mandado a derribar un edificio que no se defiende, no cambia de rol hasta acabar", () => {
    const p = dos();
    const u = suya(p)[0]!;
    const e = p.edificios.find((x) => x.bando === 1 && x.tipo === "taller")!;
    solos(p, [[u, "adepto"]]);
    p.rotar(p.bandos[0]!, [u.id], true);
    Object.assign(u, { x: e.x, z: e.z + radioDe(e.tipo) + 5, jornada: ROL.jornadaS });
    p.niebla.despeja(0, true);
    p.mandar(p.bandos[0]!, [u.id], { id: e.id });
    e.solidez = 1e6;
    p.avanza(12);
    expect(e.solidez).toBeLessThan(1e6);
    expect(u.profesion).toBe("adepto");
    p.mandar(p.bandos[0]!, [u.id], p.bandos[0]!);
    p.avanza(2);
    expect(u.profesion).not.toBe("adepto");
  });
  it("se reparten según lo que falta: unos pocos, sobre todo a pelear; muchos, de todo", () => {
    const hay: { profesion: Rol }[] = [];
    for (let i = 0; i < 10; i++) hay.push({ profesion: siguienteRol(hay, {}) });
    expect(hay.slice(0, 2).map((h) => h.profesion)).toEqual(["guerrero", "adepto"]);
    for (const r of ROLES) expect(hay.filter((h) => h.profesion === r).length, r).toBe(ROL.reparto[r]);
    for (const r of ROLES) expect(siguienteRol(hay, {}, r)).not.toBe(r);
  });
  it("un residente llega general: toma el puesto que falta y rota; los maestros saben ya algo de todos", () => {
    const p = dos();
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
    const antes = new Set(suya(p));
    expect(p.reclutar(b, 1)).toEqual({ ok: true });
    p.avanza(6);
    const u = suya(p).find((x) => !antes.has(x))!;
    // The next number after its first people, those who began at work inside its buildings too.
    expect(u).toMatchObject({ rota: true, numero: [...antes].filter((x) => x.numero).length + 1 });
    b.grado = 2;
    b.investigadas.push("cuidado-animales", "yoga");
    b.vencidos.push("leon", "cebra", "nu");
    p.construir(b, "convivencia");
    p.avanza(20);
    atendidos(p);
    expect(p.reclutar(b, 2)).toEqual({ ok: true });
    p.avanza(13);
    const m = suya(p).find((x) => x.clase === 2)!;
    for (const r of ROLES) expect(nivelRol(m, r)).toBe(ROL.maestro);
    p.ponRol(b, [m.id], "adepto");
    expect(m.hechizos).toEqual(["esfera-tierra"]);
    p.ponRol(b, [m.id], "medico");
    expect(m.hechizos).toEqual([]);
  });
  it("las unidades especiales también rotan: llegan al puesto que falta y cambian cada jornada; el héroe, no (Berón 2026-12-31)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const nace = (p as unknown as { nace(b: unknown, n: number, para: Rol | undefined, i: number, jefe?: number): UnidadGuerra }).nace;
    const us = [3, 4, 5].map((n) => nace.call(p, b, n, undefined, n, 0));
    expect(us.every((u) => u.rota)).toBe(true);
    // They count for the share-out: not all of them to the same post.
    expect(new Set(us.map((u) => u.profesion)).size).toBeGreaterThan(1);
    const antes = us.map((u) => u.profesion);
    p.avanza(ROL.jornadaS + 1);
    us.forEach((u, i) => expect(u.profesion).not.toBe(antes[i]));
    // The guardian that never leaves its base rotates, but leaves no post of the field uncovered by it.
    const q = dos();
    const g = nace.call(q, q.bandos[0]!, 4, undefined, 0, CATASTROFE);
    for (const u of suya(q)) if (u !== g) u.trabaja = 1;
    expect(g.rota).toBe(true);
    g.profesion = "guerrero";
    expect(nace.call(q, q.bandos[0]!, 1, undefined, 1).profesion).toBe("guerrero");
    // Given a role by hand, they stay in it.
    expect(nace.call(p, b, 3, "guerrero", 9, 1).rota).toBe(false);
    const h = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false, heroe: "lale" })), conJefes: false }).unidades.find((u) => u.heroe)!;
    expect(h.rota).toBe(false);
  });
  it("trabajando se aprende más que esperando, y el doble con el edificio de ese rol en pie", () => {
    const aprende = (rol: Rol, herido: boolean) => {
      const p = dos();
      const [a, c] = suya(p) as [UnidadGuerra, UnidadGuerra];
      solos(p, [[a, rol], [c, "guerrero"]]);
      c.energia = herido ? 1 : p.lleno(c);
      p.avanza(2);
      return a.roles[rol]!;
    };
    expect(aprende("medico", true)).toBeGreaterThan(aprende("medico", false) * 3);
    // The main building stands from the start; the living-together centre does not.
    expect(aprende("explorador", false)).toBeCloseTo(aprende("medico", false) * ROL.escuela);
  });
  it("el médico cura más cuanto más nivel de rol; el estratega y el guerrero, igual en lo suyo", () => {
    const cura = (n: number) => {
      const p = dos();
      const [a, c] = suya(p) as [UnidadGuerra, UnidadGuerra];
      solos(p, [[a, "medico", n], [c, "explorador"]]);
      c.energia = 1;
      p.avanza(1);
      return c.energia - 1;
    };
    expect(cura(1)).toBeCloseTo(curaCon(1, nivel(1).energia), 1);
    expect(cura(8)).toBeCloseTo(cura(1) * pesoRol(8), 1);
    const quita = (con: Rol, n: number, contra: Rol) => {
      const p = dos();
      const [a, e] = suya(p) as [UnidadGuerra, UnidadGuerra];
      const r = suya(p, 1)[0]!;
      solos(p, [[a, "guerrero"], [e, con, n], [r, contra]]);
      Object.assign(r, { x: 1.5, energia: 1e5, callada: 1e9, frenada: { hasta: 1e9, paso: 0 } });
      Object.assign(e, { x: -6, callada: 1e9, frenada: { hasta: 1e9, paso: 0 } });
      p.avanza(3);
      return 1e5 - r.energia;
    };
    const base = quita("explorador", 1, "explorador");
    expect(quita("estratega", 1, "explorador") / base).toBeCloseTo(fuerzaCon(1));
    expect(quita("estratega", 8, "explorador") / base).toBeCloseTo(fuerzaCon(pesoRol(8)));
    expect(quita("explorador", 1, "guerrero") / base).toBeCloseTo(1 - OFICIOS.guerrero.aguanta);
  });
  it("el estratega también defiende: los cercanos sienten menos cada golpe, y él mismo no", () => {
    const pierde = (con: Rol, n: number, golpeado: "vecino" | "el") => {
      const p = dos();
      const [a, e] = suya(p) as [UnidadGuerra, UnidadGuerra];
      const r = suya(p, 1)[0]!;
      solos(p, [[a, "explorador"], [e, con, n], [r, "adepto"]]);
      const [u, otro] = golpeado === "vecino" ? [a, e] : [e, a];
      Object.assign(u, { x: 1.5, energia: 1e5, callada: 1e9, frenada: { hasta: 1e9, paso: 0 } });
      Object.assign(otro, { x: 14, callada: 1e9, frenada: { hasta: 1e9, paso: 0 } });
      p.avanza(3);
      return 1e5 - u.energia;
    };
    const base = pierde("explorador", 1, "vecino");
    expect(base).toBeGreaterThan(0);
    expect(pierde("estratega", 1, "vecino") / base).toBeCloseTo(defensaCon(1));
    expect(pierde("estratega", 8, "vecino") / base).toBeCloseTo(defensaCon(pesoRol(8)));
    expect(pierde("estratega", 8, "el") / base).toBeCloseTo(1);
    // With all it may have over them, a warrior still feels the blows.
    expect(defensaCon(ROL.suma)).toBeGreaterThan(0.5);
  });
  it("el guerrero sube sus propias stats físicas: golpea, anda y aguanta más; el adepto pega de lejos", () => {
    const de = (profesion: Rol, n: number) => ({ profesion, roles: sabiendo(n), rota: false, jornada: 0 });
    for (const n of [1, 8]) {
      expect(golpePropio(de("guerrero", n))).toBeGreaterThan(golpePropio(de("adepto", n)));
      expect(pasoPropio(de("guerrero", n))).toBeGreaterThan(1);
      expect(aguantePropio(de("guerrero", n))).toBeLessThan(1);
      expect(pasoPropio(de("explorador", n))).toBeGreaterThan(pasoPropio(de("guerrero", n)));
      expect([pasoPropio(de("adepto", n)), aguantePropio(de("adepto", n))]).toEqual([1, 1]);
    }
    expect(golpePropio(de("guerrero", 8))).toBeGreaterThan(golpePropio(de("guerrero", 1)));
    // Rooted ten metres from its rival: the adept's blows arrive whole, the warrior's barely.
    const quita = (rol: Rol) => {
      const p = dos();
      const a = suya(p)[0]!;
      const r = suya(p, 1)[0]!;
      solos(p, [[a, rol], [r, "medico"]]);
      for (const u of [a, r]) Object.assign(u, { frenada: { hasta: 1e9, paso: 0 } });
      Object.assign(r, { x: 10, energia: 1e5, callada: 1e9 });
      p.avanza(4);
      return 1e5 - r.energia;
    };
    expect(quita("adepto")).toBeGreaterThan(quita("guerrero") * 3);
  });
  it("el rival reparte los roles: siempre tiene quien explore y no espera a ningún edificio", () => {
    const p = dos(true);
    const r = new Rival(p, p.bandos[0]!);
    for (const u of suya(p)) p.ponRol(p.bandos[0]!, [u.id], "guerrero");
    r.piensa();
    p.avanza(3);
    r.piensa();
    expect(suya(p).filter((u) => u.profesion === "explorador")).toHaveLength(1);
    expect(suya(p).every((u) => !u.rota)).toBe(true);
  });
  it("dos médicos juntos no se curan el uno al otro sin fin: cansados de curar, descansan", () => {
    const p = dos();
    const [a, c] = suya(p);
    solos(p, [[a!, "medico"], [c!, "medico"]]);
    a!.energia -= 20;
    p.avanza(60);
    expect([a!.energia, c!.energia]).toEqual([p.lleno(a!), p.lleno(c!)]);
    const antes = a!.trabajo;
    p.avanza(10);
    expect(a!.trabajo).toBe(antes);
  });
});
