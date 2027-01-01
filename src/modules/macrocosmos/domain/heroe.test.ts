import { describe, expect, it } from "vitest";
import { nivel, type Nivel, type Profesion } from "../data/ejercito";
import { hechizo } from "../data/hechizos";
import { SANTUARIOS_GUERRA, santuarioGuerra } from "../data/santuarios-guerra";
import { especialesDe } from "./hechizos";
import { FORMACION, HEROE, LECCIONES, NEVAEH, actividad, precioFormacion } from "../data/heroes";
import { PARTIDA, RIVAL } from "../data/partida";
import { ataque } from "./ejercito";
import { INSTRUCTOR, externos, precioExterno } from "../data/externos";
import { TOPE_FAUNA } from "../data/hechizos-fauna";
import { experienciaDuelo, nivelHeroe, siguienteNivel, trasDuelo } from "./heroe";
import { energiaLlena } from "./duelos-fauna";
import { Partida, claseDe, enCampo, manosDe, radioDe, seLibera, vivencia, vuela, type BandoGuerra, type EdificioGuerra, type UnidadGuerra } from "./partida";
import { Rival } from "./rival";

const guerra = (heroes: readonly (string | undefined)[] = ["kushal", "lale"], ia = false) =>
  new Partida({ bandos: heroes.map((h, i) => ({ nombre: `B${i}`, santuario: "sabana", ia, ...(h ? { heroe: h } : {}) })), conJefes: true });
const casa = (p: Partida, tipo: string): EdificioGuerra => p.edificios.find((e) => e.bando === 0 && e.tipo === tipo)!;

describe("el héroe (Berón 2026-12-27)", () => {
  it("está desde el principio con los demás, uno por bando, y no ocupa población ni sitio de jefe final", () => {
    const [con, sin] = [guerra(), guerra([undefined, undefined])];
    const h = con.heroeDe(con.bandos[0]!)!;
    expect([h.heroe!.id, h.nivel, enCampo(h)]).toEqual(["kushal", 1, true]);
    expect(con.unidades.length).toBe(sin.unidades.length + 2);
    expect(con.gente(con.bandos[0]!)).toEqual(sin.gente(sin.bandos[0]!));
    h.nivel = 5;
    expect(con.comoBando(con.bandos[0]!).tropas[5]).toBeUndefined();
    expect(vuela(h)).toBe(false);
    con.despide(con.bandos[0]!, h.id);
    expect(con.heroeDe(con.bandos[0]!)).toBe(h);
  });
  it("en el nivel 1 tiene el mismo poder que los demás; en el 6, tanto como un Wendigo de su nivel, y en el 7, más que un Wendigo", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const otro = p.unidades.find((u) => u.bando === 0 && u.profesion === "guerrero" && !u.heroe)!;
    const fuerza = (u: typeof h) => ataque(p.comoBando(b), u, "cuerpo").fuerza;
    expect([p.lleno(h), fuerza(h)]).toEqual([p.lleno(otro), fuerza(otro)]);
    h.nivel = 6;
    expect(p.lleno(h)).toBeGreaterThan(nivel(5).energia);
    expect(fuerza(h)).toBe(ataque(p.comoBando(b), { nivel: 6, profesion: "guerrero" }, "cuerpo").fuerza);
    h.nivel = 7;
    expect(p.lleno(h)).toBeGreaterThan(nivel(6).energia);
  });
  it("ocho niveles, por su experiencia", () => {
    expect(HEROE.niveles.map((x) => nivelHeroe(x))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(nivelHeroe(HEROE.niveles[1] - 1)).toBe(1);
    expect(siguienteNivel(45)).toEqual({ k: 0.5, falta: 45 });
    expect(siguienteNivel(5000)).toBeUndefined();
  });
  it("aprende sus cuatro hechizos especiales en los niveles 2, 4, 6 y 8, los de su santuario", () => {
    for (const { escenario } of SANTUARIOS_GUERRA) {
      const sabe = (n: Nivel) => especialesDe(escenario, "heroe", 0, n);
      expect(([1, 2, 3, 4, 5, 6, 7, 8] as const).map((n) => new Set(sabe(n)).size), escenario).toEqual([0, 1, 1, 2, 2, 3, 3, 4]);
      for (const id of sabe(8)) expect(hechizo(id), id).toBeDefined();
      expect(sabe(2)).toEqual([`esfera-${santuarioGuerra(escenario)!.esfera}`]);
    }
  });
  it("entra en un edificio a formarse: mientras, no está en el campo; al acabar sale con su experiencia, y esa ya está hecha", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const e = casa(p, "principal");
    expect(p.puedeFormarse(b, e.id, "cocina")).toEqual({ ok: false, motivo: "edificio" });
    expect(p.puedeFormarse(b, e.id, "grimorio")).toEqual({ ok: false, motivo: "grado" });
    expect(p.formar(b, e.id, "acogida")).toEqual({ ok: true });
    p.avanza(5);
    expect(h.heroe!.dentro?.actividad).toBe("acogida");
    expect([enCampo(h), p.donde(h.id)]).toEqual([false, undefined]);
    p.avanza(actividad("acogida")!.s);
    expect([enCampo(h), h.heroe!.experiencia, h.heroe!.formadas]).toEqual([true, 20, ["acogida"]]);
    expect(p.sucesos.filter((s) => s.tipo === "formada")).toHaveLength(1);
    expect(p.puedeFormarse(b, e.id, "acogida")).toEqual({ ok: false, motivo: "hecha" });
  });
  it("las formaciones se encolan: sigue con ellas al quedar libre, también tras descansar, y manejarlo las cancela", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const principal = casa(p, "principal").id;
    const taller = casa(p, "taller").id;
    expect([p.formar(b, principal, "acogida").ok, p.formar(b, taller, "componentes").ok]).toEqual([true, true]);
    expect(p.formar(b, taller, "componentes")).toEqual({ ok: false, motivo: "ocupado" });
    expect(h.heroe!.cola.map((c) => c.actividad)).toEqual(["componentes"]);
    for (let i = 0; i < 1200 && h.heroe!.formadas.length < 2; i++) p.avanza(0.1);
    expect(h.heroe!.formadas).toEqual(["acogida", "componentes"]);
    // Resting, it is asked for and waits.
    const q = guerra();
    const u = q.heroeDe(q.bandos[0]!)!;
    u.descansa = 5;
    expect(q.formar(q.bandos[0]!, casa(q, "principal").id, "acogida")).toEqual({ ok: true });
    q.avanza(7);
    expect(u.heroe!.dentro?.actividad ?? (u.orden.tipo === "formarse" && u.orden.actividad)).toBe("acogida");
    q.formar(q.bandos[0]!, casa(q, "taller").id, "componentes");
    q.mandar(q.bandos[0]!, [u.id], { x: u.x, z: u.z });
    q.avanza(5);
    expect([u.heroe!.cola, u.heroe!.dentro, u.orden.tipo]).toEqual([[], undefined, "quieto"]);
  });
  it("construye y repara más rápido con cada nivel, y al acabar sigue con la obra más cercana, no con lo gastado", () => {
    const tarda = (n: number) => {
      const p = guerra();
      const b = p.bandos[0]!;
      const h = p.heroeDe(b)!;
      const e = casa(p, "taller");
      e.solidez = 100;
      e.calma = 99;
      Object.assign(b.recursos, { energia: 9999, biomasa: 9999, materiaTecnica: 9999, alimentos: 9999 });
      if (n) Object.assign(h, { nivel: n, energia: p.lleno({ bando: 0, nivel: n as 1 }), x: e.x, z: e.z + 14 }), (h.heroe!.experiencia = HEROE.niveles[n - 1]!), p.mandar(b, [h.id], { id: e.id });
      while (p.pideManos(e) && p.tiempo < 200) p.avanza(0.1);
      return { s: p.tiempo, p, h };
    };
    const [sin, uno, seis] = [tarda(0), tarda(1), tarda(6)];
    // Nobody at it, it is never mended.
    expect(sin.s).toBeGreaterThanOrEqual(200);
    expect(uno.s).toBeLessThan(100);
    expect(seis.s).toBeLessThan(uno.s * 0.6);
    const { p, h } = uno;
    const otro = casa(p, "principal");
    Object.assign(otro, { solidez: otro.solidez - 500, calma: 99 });
    h.orden = { tipo: "obrar", edificio: casa(p, "taller").id };
    p.avanza(0.2);
    expect(h.orden.tipo).toBe("quieto");
    const obra = casa(p, "residencias");
    Object.assign(obra, { obra: 0.1, x: h.x + 20, z: h.z });
    h.orden = { tipo: "obrar", edificio: casa(p, "taller").id };
    p.avanza(0.2);
    expect(h.orden).toEqual({ tipo: "obrar", edificio: obra.id });
    // Sent to help, its queue of training is forgotten too.
    p.mandar(p.bandos[0]!, [h.id], h);
    p.formar(p.bandos[0]!, otro.id, "acogida");
    p.formar(p.bandos[0]!, casa(p, "taller").id, "componentes");
    expect(h.heroe!.cola).toHaveLength(1);
    p.mandar(p.bandos[0]!, [h.id], { id: otro.id });
    expect([h.heroe!.cola, h.orden.tipo]).toEqual([[], "obrar"]);
  });
  it("mandado a otro sitio mientras se forma, sale y no gana nada; si el edificio cae, también sale", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    p.formar(b, casa(p, "principal").id, "acogida");
    p.avanza(5);
    p.mandar(b, [h.id], { x: b.x * 0.9, z: b.z * 0.9 });
    p.avanza(1);
    expect([enCampo(h), h.heroe!.experiencia]).toEqual([true, 0]);
    const taller = casa(p, "taller");
    p.formar(b, taller.id, "componentes");
    for (let i = 0; i < 400 && !h.heroe!.dentro; i++) p.avanza(0.1);
    taller.solidez = 1;
    const malo = p.unidades.find((u) => u.bando === 1 && u.profesion === "guerrero")!;
    Object.assign(malo, { x: taller.x, z: taller.z + radioDe("taller") + 1.5, orden: { tipo: "atacar", a: taller.id } });
    for (const u of p.unidades) if (u.bando === 0 && u !== h) u.descansa = 999;
    p.avanza(4);
    expect(p.edificios).not.toContain(taller);
    expect([enCampo(h), h.heroe!.formadas]).toEqual([true, []]);
  });
  it("vencer a un animal da experiencia a quienes participan, menos si ya vencieron a su especie, y cuenta para su santuario", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const otro = p.unidades.find((u) => u.bando === 0 && !u.heroe)!;
    const lejano = p.unidades.find((u) => u.bando === 0 && !u.heroe && u !== otro)!;
    const [una, dos] = p.fauna.animales.filter((x) => x.especie === "gacela-thomson" && x.manada.casa.lado === 0 && !x.cria);
    const vence = (a: typeof una) => {
      p.duelos.siente(a!, otro.id, 1);
      (p as unknown as { reta(...x: unknown[]): void }).reta(b, h, a, 1e6);
    };
    vence(una);
    const da = experienciaDuelo(energiaLlena(una!), 0);
    expect(da).toBeGreaterThan(0);
    expect([h.heroe!.experiencia, otro.miembro!.experiencia, lejano.miembro!.experiencia]).toEqual([da, da * HEROE.duelo.otros, 0]);
    expect(b.vencidos).toEqual(["gacela-thomson"]);
    vence(dos);
    expect(h.heroe!.experiencia - da).toBe(experienciaDuelo(energiaLlena(dos!), 1));
    expect(h.heroe!.experiencia - da).toBeLessThan(da);
  });
  it("si un duelo lo lleva al 7 cuando iba a formarse, sigue con ello: aún le queda un nivel", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    h.heroe!.experiencia = HEROE.niveles[6]! - 200;
    h.nivel = 6;
    Object.assign(b.recursos, { energia: 9999, alimentos: 9999 });
    for (const [tipo, que] of [["taller", "componentes"], ["principal", "acogida"]] as const) expect(p.formar(b, casa(p, tipo).id, que).ok).toBe(true);
    const a = p.fauna.animales.find((x) => x.grande === "abominacion")!;
    a.fuera = undefined;
    p.duelos.siente(a, h.id, 1);
    (p as unknown as { reta(...x: unknown[]): void }).reta(b, p.unidades.find((u) => u.bando === 0 && !u.heroe)!, a, 1e6);
    expect([h.nivel, h.heroe!.cola, h.orden.tipo]).toMatchObject([7, [{ actividad: "acogida" }], "formarse"]);
  });
  it("de un duelo se sube un nivel como mucho, y nunca al 8", () => {
    for (const e of [0, 100, 300, 500, 900]) expect(nivelHeroe(trasDuelo(e, 99999, 1))).toBe(nivelHeroe(e) + 1);
    for (const e of [1249, 1250, 1475, 1700]) expect(trasDuelo(e, 99999, 1)).toBe(Math.max(e, HEROE.niveles[6]!));
    expect(trasDuelo(0, 20, 0.5)).toBe(10);
  });
  it("cada formación se paga al pedirla, según el nivel que tendrá para entonces, y se devuelve si no se acaba", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const antes = { ...b.recursos };
    const [principal, taller] = [casa(p, "principal").id, casa(p, "taller").id];
    // (Nobody of its own has more level yet: whoever comes from outside is in the price.)
    const con = (que: string, n: Nivel) => {
      const p = precioFormacion(actividad(que)!, n);
      const mas = precioExterno(p, 2);
      return { energia: p.energia! + mas.energia!, alimentos: p.alimentos! + mas.alimentos! };
    };
    const c = con("acogida", 1);
    // One short of the second level: what comes after is priced as of the second.
    h.heroe!.experiencia = HEROE.niveles[1] - 1;
    expect(p.precioFormarse(h, "componentes", taller)).toEqual(con("componentes", 1));
    p.formar(b, principal, "acogida");
    expect([antes.energia - b.recursos.energia, antes.alimentos - b.recursos.alimentos]).toEqual([c.energia, c.alimentos]);
    expect(p.precioFormarse(h, "componentes", taller)).toEqual(con("componentes", 2));
    p.formar(b, taller, "componentes");
    p.dejaFormarse(b);
    expect(b.recursos).toEqual(antes);
    b.recursos.energia = 1;
    expect(p.puedeFormarse(b, principal, "acogida")).toEqual({ ok: false, motivo: "energia" });
    expect(p.formar(b, principal, "acogida").ok).toBe(false);
    expect(b.recursos.energia).toBe(1);
  });
  it("al subir queda entero, aprende su hechizo y puede repetir todas las formaciones", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    h.heroe!.experiencia = HEROE.niveles[1] - 1;
    h.energia = 5;
    p.formar(b, casa(p, "principal").id, "acogida");
    p.avanza(actividad("acogida")!.s + 5);
    expect([h.nivel, h.hechizos, p.lleno(h), h.heroe!.formadas]).toEqual([2, ["esfera-tierra"], nivel(2).energia, []]);
    expect(p.sucesos.some((s) => s.tipo === "sube" && s.nivel === 2)).toBe(true);
    expect(p.puedeFormarse(b, casa(p, "principal").id, "acogida")).toEqual({ ok: true });
  });
  it("el héroe del rival también crece, y las partidas acaban", () => {
    const p = guerra(["kushal", "lale"], true);
    const rs = p.bandos.map((b) => new Rival(p, b));
    const maximo = [1, 1];
    while (p.ganador === undefined && p.tiempo < 2400) {
      p.avanza(0.5);
      for (const r of rs) r.piensa();
      for (const b of p.bandos) maximo[b.id] = Math.max(maximo[b.id]!, p.heroeDe(b)?.nivel ?? 1);
    }
    expect(p.ganador).toBeDefined();
    expect(Math.min(...maximo)).toBeGreaterThanOrEqual(3);
    expect(p.tiempo).toBeGreaterThan(PARTIDA.reclutaS[1]!);
  }, 60000);
});

describe("Nevaeh, escondida, enseña a cualquiera hasta el nivel 8 (Berón 2026-12-30 17:05 y 2026-12-31 14:03)", () => {
  /** A hero of the seventh level beside her, and its side rich. */
  const conNevaeh = () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    Object.assign(b.recursos, { energia: 9999, alimentos: 9999 });
    h.heroe!.experiencia = HEROE.niveles[6]!;
    h.nivel = 7;
    Object.assign(h, { x: p.nevaeh.x + 3, z: p.nevaeh.z, energia: p.lleno(h) });
    p.avanza(0.6);
    return { p, b, h, n: p.nevaeh };
  };
  it("se esconde lejos de las bases y de los puntos clave, donde todos pueden llegar, y nunca dos veces seguidas en el mismo sitio", () => {
    for (const s of SANTUARIOS_GUERRA) for (const n of [2, 5]) {
      const p = new Partida({ bandos: Array.from({ length: n }, () => ({ nombre: "", santuario: s.escenario, ia: false })), conJefes: false, suerte: n });
      const { puntos } = p.nevaeh;
      expect(puntos.length, s.escenario).toBe(NEVAEH.puntos + n);
      for (const q of puntos) for (const b of p.terreno.bases) {
        expect(Math.hypot(q.x - b.x, q.z - b.z)).toBeGreaterThanOrEqual(NEVAEH.baseM);
        expect(p.terreno.distancia(q.x, q.z, b)).toBeLessThan(Infinity);
      }
      // Nor in the lair of an abomination: one goes to her to learn, not to a duel.
      for (const q of puntos) expect(p.terreno.habitatEn(q.x, q.z)?.nucleo).not.toBe("guarida");
      const sitios = new Set<string>();
      for (let i = 0; i < 40; i++) {
        const antes = `${p.nevaeh.x},${p.nevaeh.z}`;
        p.nevaeh.salta();
        expect(`${p.nevaeh.x},${p.nevaeh.z}`).not.toBe(antes);
        sitios.add(`${p.nevaeh.x},${p.nevaeh.z}`);
      }
      expect(sitios.size).toBe(puntos.length);
    }
  });
  it("con sus dos formaciones se llega del 7 al 8; enseña a cualquiera, pero solo a quien la ve", () => {
    const { p, b, h, n } = conNevaeh();
    expect(p.sucesos.filter((s) => s.tipo === "nevaeh")).toEqual([{ tipo: "nevaeh", bando: 0, x: n.x, z: n.z, esta: true }]);
    const otro = p.unidades.find((u) => u.bando === 0 && !u.heroe)!;
    expect(p.puedeFormarse(b, n.id, LECCIONES[0]!.id, otro)).toEqual({ ok: true });
    expect(p.precioFormarse(otro, LECCIONES[0]!.id, n.id)).toEqual(precioFormacion(LECCIONES[0]!, 1));
    expect(p.puedeFormarse(p.bandos[1]!, n.id, LECCIONES[0]!.id, p.heroeDe(p.bandos[1]!)!)).toEqual({ ok: false, motivo: "escondida" });
    for (const l of LECCIONES) expect(p.formar(b, n.id, l.id)).toEqual({ ok: true });
    p.avanza(15);
    expect([enCampo(h), h.nivel]).toEqual([false, 7]);
    p.avanza(30);
    expect([enCampo(h), h.nivel, h.heroe!.cola]).toEqual([true, 8, []]);
    expect(p.puedeFormarse(b, n.id, LECCIONES[0]!.id)).toEqual({ ok: false, motivo: "tope" });
  });
  it("si se va antes de acabar, su alumno se queda allí y recupera lo pagado", () => {
    const { p, b, h, n } = conNevaeh();
    const en = { x: n.x, z: n.z };
    for (const l of LECCIONES) p.formar(b, n.id, l.id);
    p.avanza(5);
    n.falta = 0.05;
    const { energia } = b.recursos;
    p.avanza(0.1);
    expect([n.x, n.z]).not.toEqual([en.x, en.z]);
    expect(b.recursos.energia - energia).toBeGreaterThanOrEqual(LECCIONES.reduce((s, l) => s + precioFormacion(l, 7).energia!, 0));
    expect([enCampo(h), h.nivel, h.heroe!.cola, h.orden.tipo]).toEqual([true, 7, [], "quieto"]);
    expect(p.sucesos.filter((x) => x.tipo === "nevaeh").at(-1)).toMatchObject({ esta: false });
  });
  it("el rival, con alguien del nivel 7, la busca por sus escondites y aprende de ella", () => {
    const p = guerra(["kushal", "lale"], true);
    const b = p.bandos[1]!;
    const r = new Rival(p, b);
    const h = p.heroeDe(b)!;
    Object.assign(b.recursos, { energia: 99999, alimentos: 99999 });
    h.heroe!.experiencia = HEROE.niveles[6]!;
    h.nivel = 7;
    h.energia = p.lleno(h);
    while (p.tiempo < 900 && h.nivel < 8 && p.ganador === undefined) {
      Object.assign(b.recursos, { energia: 99999, alimentos: 99999 });
      p.avanza(0.5);
      r.piensa();
    }
    expect(h.nivel).toBe(8);
  }, 60000);
});

describe("los Wendigos, héroes secundarios (Berón 2026-12-30)", () => {
  /** A side with both of its Wendigos on the field, just arrived. */
  const conWendigos = (santuario = "sabana") => {
    const p = new Partida({ bandos: ["kushal", "lale"].map((heroe, i) => ({ nombre: `B${i}`, santuario, ia: false, heroe })), conJefes: true });
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4 });
    b.investigadas.push("grimorio");
    b.grado = 2;
    for (const j of [0, 1]) expect(p.reclutar(b, 5, "guerrero", j)).toEqual({ ok: true });
    p.avanza(PARTIDA.reclutaS[5]! * 2 + 1);
    return { p, b, w: p.unidades.filter((u) => u.bando === 0 && u.secundario) };
  };
  const aprende = (p: Partida, u: UnidadGuerra, mas: number) => (p as unknown as { experimenta(u: UnidadGuerra, h: unknown, mas: number): void }).experimenta(u, vivencia(u), mas);

  it("nacen en el nivel 1, como cualquiera, y suben con la experiencia del héroe hasta el 8, como el héroe", () => {
    for (const { escenario, jefes } of SANTUARIOS_GUERRA) {
      if (!jefes) continue;
      const { p, b, w } = conWendigos(escenario);
      expect(w.map((u) => [u.nivel, u.jefe, u.hechizos.length]), escenario).toEqual([[1, 0, 0], [1, 1, 0]]);
      const otro = p.unidades.find((u) => u.bando === 0 && u.profesion === "guerrero" && !u.heroe)!;
      expect(p.lleno(w[0]!)).toBe(p.lleno(otro));
      expect(ataque(p.comoBando(b), w[0]!, "cuerpo").fuerza).toBe(ataque(p.comoBando(b), otro, "cuerpo").fuerza);
      for (const [i, desde] of HEROE.niveles.entries()) {
        aprende(p, w[0]!, desde - w[0]!.secundario!.experiencia);
        const n = (i + 1) as Nivel;
        expect(w[0]!.nivel).toBe(n);
        // Two spells it casts, at the second and the fifth; freed, from the third on.
        expect(w[0]!.hechizos).toEqual(especialesDe(escenario, 5, 0, n));
        expect(w[0]!.hechizos).toHaveLength(n >= 5 ? 2 : n >= 2 ? 1 : 0);
        expect(seLibera(w[0]!)).toBe(n >= HEROE.secundario.libera);
        expect(vuela(w[0]!)).toBe(false);
      }
      expect(siguienteNivel(w[0]!.secundario!.experiencia)).toBeUndefined();
      const h = p.heroeDe(b)!;
      aprende(p, h, 5000);
      expect(h.nivel).toBe(8);
    }
  });
  it("en cualquier nivel sigue siendo uno de los suyos: ocupa lo mismo y no se llama a otro igual", () => {
    const { p, b, w } = conWendigos();
    const antes = p.gente(b);
    for (const n of [2, 3, 4] as const) {
      w[0]!.nivel = n;
      expect(claseDe(w[0]!)).toBe(5);
      expect(p.gente(b)).toEqual(antes);
      expect(p.puedeUnirse(b, 5, "guerrero", 0)).toEqual({ ok: false, motivo: "tope" });
      expect(p.cuantos(b, n, 0)).toBe(0);
    }
  });
  it("se forma en los edificios por su cuenta, a la vez que el héroe, y cada uno guarda lo que ha hecho", () => {
    const { p, b, w } = conWendigos();
    const [el, ella] = w as [UnidadGuerra, UnidadGuerra];
    const h = p.heroeDe(b)!;
    const e = casa(p, "principal");
    expect(p.crecientes(b)).toEqual([h, el, ella]);
    expect([p.formar(b, e.id, "acogida", el).ok, p.formar(b, casa(p, "taller").id, "componentes", el).ok, p.formar(b, e.id, "acogida").ok]).toEqual([true, true, true]);
    expect(p.puedeFormarse(b, e.id, "acogida", el)).toEqual({ ok: false, motivo: "ocupado" });
    expect(p.puedeFormarse(b, e.id, "acogida", ella)).toEqual({ ok: true });
    // Someone else's cannot be sent.
    expect(p.puedeFormarse(p.bandos[1]!, p.edificios.find((x) => x.bando === 1)!.id, "acogida", el).ok).toBe(false);
    p.avanza(90);
    expect(el.secundario!.formadas).toEqual(["acogida", "componentes"]);
    expect(el.secundario!.experiencia).toBe(actividad("acogida")!.da + actividad("componentes")!.da);
    expect(h.heroe!.formadas).toEqual(["acogida"]);
    expect(ella.secundario!.experiencia).toBe(0);
    p.formar(b, e.id, "acogida", ella);
    p.dejaFormarse(b, ella);
    expect([ella.orden.tipo, ella.secundario!.cola]).toEqual(["quieto", []]);
  });
  it("los del rival también llegan en el nivel 1 y suben", { timeout: 30000 }, () => {
    const p = guerra(["kushal", "lale"], true);
    const rs = p.bandos.map((b) => new Rival(p, b));
    // (Before the match is over: whoever loses it leaves the field.)
    for (let t = 0; t < 300; t += 0.5) {
      p.avanza(0.5);
      for (const r of rs) r.piensa();
    }
    for (const b of p.bandos) {
      const [w] = p.unidades.filter((u) => u.bando === b.id && u.secundario);
      expect(w, b.nombre).toBeDefined();
      expect(w!.nivel, b.nombre).toBeGreaterThan(1);
      expect(w!.nivel, b.nombre).toBeLessThanOrEqual(8);
    }
  });
});

describe("todos los miembros del santuario suben de nivel (Berón 2026-12-30 14:51)", () => {
  const rica = () => {
    const p = guerra(["kushal", "lale"]);
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4 });
    return { p, b };
  };
  const nace = (p: Partida, b: BandoGuerra, n: Nivel, oficio: Profesion = "guerrero", jefe?: number) => (p as unknown as { nace(b: BandoGuerra, n: Nivel, o: Profesion, i: number, jefe?: number): UnidadGuerra }).nace(b, n, oficio, 900 + n, jefe);
  const aprende = (p: Partida, u: UnidadGuerra, mas: number) => (p as unknown as { experimenta(u: UnidadGuerra, h: unknown, mas: number): void }).experimenta(u, vivencia(u), mas);

  it("cualquiera llega al nivel 8 (15:34); insignias y guardianes nacen en el suyo", () => {
    const { p, b } = rica();
    const llega = ([1, 2, 3, 4, 5] as const).map((n) => {
      const u = nace(p, b, n, "guerrero", n >= 3 ? 0 : undefined);
      const de = u.nivel;
      aprende(p, u, 99999);
      return [n, de, u.nivel, claseDe(u)];
    });
    expect(llega).toEqual([[1, 1, 8, 1], [2, 2, 8, 2], [3, 3, 8, 3], [4, 4, 8, 4], [5, 1, 8, 5]]);
    const h = p.heroeDe(b)!;
    aprende(p, h, 99999);
    expect(h.nivel).toBe(8);
  });
  it("un iniciado se forma en un edificio como el héroe, a tres cuartos de su ritmo, y sigue contando y ocupando como iniciado", () => {
    const { p, b } = rica();
    const u = p.unidades.find((x) => x.bando === 0 && x.profesion === "guerrero" && !x.heroe)!;
    const antes = [p.gente(b), p.unidades.filter((x) => claseDe(x) === 1).length];
    expect(p.formar(b, casa(p, "principal").id, "acogida", u)).toEqual({ ok: true });
    p.avanza(40);
    expect([u.miembro!.formadas, u.miembro!.experiencia]).toEqual([["acogida"], actividad("acogida")!.da * HEROE.ritmo]);
    aprende(p, u, HEROE.niveles[2]);
    expect([u.nivel, p.lleno(u), u.energia, vuela(u), manosDe(u)]).toEqual([3, nivel(3).energia, nivel(3).energia, false, PARTIDA.ayuda[2]]);
    expect([p.gente(b), p.unidades.filter((x) => claseDe(x) === 1).length]).toEqual(antes);
    // At its last level there is nothing more to learn.
    aprende(p, u, 99999);
    expect(p.puedeFormarse(b, casa(p, "taller").id, "componentes", u)).toEqual({ ok: false, motivo: "tope" });
  });
  it("un guardián vuela a cualquier nivel, y la esfera la da el rol de adepto, no el nivel general", () => {
    const { p, b } = rica();
    const g = nace(p, b, 4, "guerrero", 0);
    const m = nace(p, b, 2, "adepto");
    const i = nace(p, b, 1, "adepto");
    for (const u of [g, m, i]) aprende(p, u, 99999);
    expect([vuela(g), vuela(m), vuela(i)]).toEqual([true, false, false]);
    expect([m.hechizos, i.hechizos, g.hechizos]).toEqual([["esfera-tierra"], [], ["llamarada", "presencia"]]);
  });
  it("el rival también forma a los suyos, unos pocos a la vez", () => {
    const p = guerra(["kushal", "lale"], true);
    const rs = p.bandos.map((b) => new Rival(p, b));
    let maximo = 0;
    while (p.tiempo < 240 && p.ganador === undefined) {
      p.avanza(0.5);
      for (const r of rs) r.piensa();
      maximo = Math.max(maximo, p.unidades.filter((u) => u.bando === 0 && u.miembro && (u.miembro.dentro || u.orden.tipo === "formarse")).length);
    }
    expect(maximo).toBeGreaterThan(0);
    expect(maximo).toBeLessThanOrEqual(RIVAL.forman);
    expect(p.unidades.some((u) => u.bando === 0 && (u.miembro?.formadas.length ?? 0) > 0)).toBe(true);
  }, 30000);
});

describe("cada formación la da un instructor de nivel superior (Berón 2026-12-31 14:03)", () => {
  const rica = () => {
    const p = guerra();
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { energia: 9e4, alimentos: 9e4 });
    const h = p.heroeDe(b)!;
    const otro = p.unidades.find((u) => u.bando === 0 && !u.heroe && u.trabaja === undefined)!;
    const sube = (u: UnidadGuerra, n: Nivel) => {
      vivencia(u)!.experiencia = HEROE.niveles[n - 1]!;
      u.nivel = n;
      u.energia = p.lleno(u);
    };
    return { p, b, h, otro, sube, e: casa(p, "principal") };
  };
  it("los externos son los del mundo abierto que nadie juega, con el nivel de su historia; solo Nevaeh y Leo, infinito", () => {
    const de = Object.fromEntries(guerra(["linduarda", "lale"]).externos.map((e) => [e.id, e.nivel]));
    expect(de).toMatchObject({ irosene: 2, lizmibet: 2, leo: Infinity, nevaeh: Infinity, kushal: 1 });
    expect([de.linduarda, de.lale]).toEqual([undefined, undefined]);
    expect(externos([]).find((e) => e.id === "linduarda")!.nivel).toBe(4);
    expect(externos([]).filter((e) => e.nivel === Infinity).map((e) => e.id)).toEqual(["leo", "nevaeh"]);
  });
  it("sin nadie de más nivel se contrata al externo que menos sabe de los que bastan; al 7 solo le enseña Leo", () => {
    const { p, b, h, sube, e } = rica();
    const quien = () => p.instructorDe(b, e.id, h.nivel, h)?.externo?.id;
    expect(quien()).toBe("irosene");
    sube(h, 2);
    expect(quien()).toBe("linduarda");
    sube(h, 7);
    expect(quien()).toBe("leo");
    const c = precioFormacion(actividad("acogida")!, 7);
    expect(p.precioFormarse(h, "acogida", e.id).energia).toBe(c.energia! * (1 + INSTRUCTOR.infinito));
    h.heroe!.experiencia = HEROE.niveles[7]! - 1;
    p.formar(b, e.id, "acogida");
    p.avanza(20);
    expect(h.nivel).toBe(8);
  });
  it("con alguien de más nivel libre en casa no se paga a nadie: va al edificio, enseña, aprende algo y queda libre", () => {
    const { p, b, h, otro, sube, e } = rica();
    sube(h, 3);
    const antes = vivencia(h)!.experiencia;
    expect(p.instructorDe(b, e.id, 1, otro)?.suyo).toBe(h);
    expect(p.precioFormarse(otro, "acogida", e.id)).toEqual(precioFormacion(actividad("acogida")!, 1));
    p.formar(b, e.id, "acogida", otro);
    for (let i = 0; i < 100 && !otro.miembro!.dentro; i++) p.avanza(0.1);
    expect([h.orden, otro.miembro!.dentro?.maestro]).toEqual([{ tipo: "ensenar", edificio: e.id }, h.id]);
    p.avanza(25);
    expect([otro.miembro!.formadas, h.orden.tipo]).toEqual([["acogida"], "quieto"]);
    expect(h.heroe!.experiencia - antes).toBe(20 * HEROE.ritmo * INSTRUCTOR.aprende);
  });
  it("la clase espera a quien viene de lejos; si lo llaman a otra cosa, sigue otro, y si no hay con qué pagarlo, se devuelve", () => {
    const { p, b, h, otro, sube, e } = rica();
    sube(h, 3);
    p.formar(b, e.id, "acogida", otro);
    for (let i = 0; i < 100 && !otro.miembro!.dentro; i++) p.avanza(0.1);
    const falta = otro.miembro!.dentro!.falta;
    Object.assign(h, { x: b.x * 0.4, z: b.z * 0.4 });
    p.avanza(1);
    expect(otro.miembro!.dentro!.falta).toBe(falta);
    p.mandar(b, [h.id], { x: h.x, z: h.z });
    p.avanza(0.2);
    expect(otro.miembro!.dentro!.maestro).toBe("irosene");
    const q = rica();
    q.sube(q.h, 3);
    q.p.formar(q.b, q.e.id, "acogida", q.otro);
    for (let i = 0; i < 100 && !q.otro.miembro!.dentro; i++) q.p.avanza(0.1);
    q.b.recursos.energia = 0;
    q.p.mandar(q.b, [q.h.id], { x: q.b.x * 0.4, z: q.b.z * 0.4 });
    q.p.avanza(0.2);
    expect(q.otro.miembro!.dentro).toBeUndefined();
    expect(q.b.recursos.energia).toBeGreaterThanOrEqual(precioFormacion(actividad("acogida")!, 1).energia!);
    expect(q.p.sucesos.some((s) => s.tipo === "sin-instructor")).toBe(true);
  });
  it("los externos también suben, enseñando y con el tiempo, hasta el 7", () => {
    const { p, b, h, e } = rica();
    const iro = p.externos.find((x) => x.id === "irosene")!;
    p.formar(b, e.id, "acogida");
    p.avanza(20);
    expect(h.heroe!.formadas).toEqual(["acogida"]);
    expect(iro.experiencia).toBeCloseTo(HEROE.niveles[1] + 20 * INSTRUCTOR.aprende + 20 * INSTRUCTOR.porS, 3);
    for (let i = 0; i < 9; i++) iro.gana(9999);
    expect(iro.nivel).toBe(7);
  });
});

describe("todos ganan experiencia en los retos (Berón 2026-12-31 14:03)", () => {
  type Dentro = { siente(u: UnidadGuerra, f: number, a?: boolean, g?: boolean, quien?: number): boolean };
  it("la gente del rival que se rinde da experiencia a quienes la retaron, menos cada vez; el nivel 7 es lo más que se aprende así", () => {
    const p = guerra();
    const h = p.heroeDe(p.bandos[0]!)!;
    const otro = p.unidades.find((u) => u.bando === 0 && !u.heroe)!;
    const [uno, dos] = p.unidades.filter((u) => u.bando === 1 && !u.heroe && u.trabaja === undefined);
    const vence = (u: UnidadGuerra) => {
      (p as unknown as Dentro).siente(u, 1, true, true, otro.id);
      expect((p as unknown as Dentro).siente(u, 1e6, true, true, h.id)).toBe(true);
    };
    vence(uno!);
    const da = experienciaDuelo(nivel(1).energia, 0);
    expect([h.heroe!.experiencia, otro.miembro!.experiencia]).toEqual([da, da * HEROE.duelo.otros]);
    vence(dos!);
    expect(h.heroe!.experiencia).toBe(da + experienciaDuelo(nivel(1).energia, 1));
  });
  it("un animal aprende al vencer a alguien y al perder, hasta el nivel máximo de los suyos", () => {
    const p = guerra();
    const h = p.heroeDe(p.bandos[0]!)!;
    for (const grande of [undefined, "quimera", "abominacion"] as const) {
      const a = p.fauna.animales.find((x) => !x.cria && x.grande === grande)!;
      // (Born already, and at its post.)
      a.fuera = undefined;
      const e0 = a.experiencia;
      p.duelos.siente(a, h.id, 1);
      h.descansa = 0;
      h.energia = 1;
      p.responde(h.id, 1e6, a);
      expect(h.descansa).toBeGreaterThan(0);
      const e1 = a.experiencia;
      expect(e1).toBeGreaterThan(e0);
      const da = experienciaDuelo(energiaLlena(a), 0) * 0.25;
      p.duelos.siente(a, h.id, 1e9);
      expect(a.experiencia - e1).toBeCloseTo(da);
      for (let i = 0; i < 9; i++) p.duelos.gana(a, 9999);
      expect(a.nivel).toBe(TOPE_FAUNA[grande ?? "animal"]);
    }
  });
});
