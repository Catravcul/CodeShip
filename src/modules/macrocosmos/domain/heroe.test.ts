import { describe, expect, it } from "vitest";
import { nivel, type Nivel, type Profesion } from "../data/ejercito";
import { hechizo } from "../data/hechizos";
import { SANTUARIOS_GUERRA, santuarioGuerra } from "../data/santuarios-guerra";
import { hechizosDeHeroe, hechizosDeJefe } from "./hechizos";
import { HEROE, actividad } from "../data/heroes";
import { PARTIDA, RIVAL } from "../data/partida";
import { ataque } from "./ejercito";
import { experienciaDuelo, nivelHeroe, siguienteNivel } from "./heroe";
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
  it("siete niveles, por su experiencia", () => {
    expect(HEROE.niveles.map((x) => nivelHeroe(x))).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(nivelHeroe(HEROE.niveles[1] - 1)).toBe(1);
    expect(siguienteNivel(45)).toEqual({ k: 0.5, falta: 45 });
    expect(siguienteNivel(5000)).toBeUndefined();
    expect(experienciaDuelo(100, 0)).toBeGreaterThan(experienciaDuelo(100, 1) * 2);
  });
  it("aprende un hechizo con cada nivel desde el 2, los de su santuario", () => {
    for (const { escenario } of SANTUARIOS_GUERRA) {
      expect(hechizosDeHeroe(escenario, 1)).toEqual([]);
      for (const n of [2, 3, 4, 5, 6, 7] as const) expect(new Set(hechizosDeHeroe(escenario, n)).size, escenario).toBe(n - 1);
      for (const id of hechizosDeHeroe(escenario, 7)) expect(hechizo(id), id).toBeDefined();
      expect(hechizosDeHeroe(escenario, 2)).toEqual([`esfera-${santuarioGuerra(escenario)!.esfera}`]);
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
  it("ayuda a construir y a reparar: más rápido con cada nivel, aprendiendo, y sigue con el siguiente", () => {
    const tarda = (n: number) => {
      const p = guerra();
      const b = p.bandos[0]!;
      const h = p.heroeDe(b)!;
      const e = casa(p, "taller");
      e.solidez = 100;
      e.calma = 99;
      Object.assign(b.recursos, { energia: 9999, biomasa: 9999, materiaTecnica: 9999, alimentos: 9999 });
      if (n) Object.assign(h, { nivel: n, energia: p.lleno({ bando: 0, nivel: n as 1 }), x: e.x, z: e.z + 14 }), (h.heroe!.experiencia = HEROE.niveles[n - 1]!), p.mandar(b, [h.id], { id: e.id });
      const de = h.heroe!.experiencia;
      while (p.pideManos(e) && p.tiempo < 200) p.avanza(0.1);
      return { s: p.tiempo, da: h.heroe!.experiencia - de, p, h };
    };
    const [sin, uno, seis] = [tarda(0), tarda(1), tarda(6)];
    expect(sin.da).toBe(0);
    expect(uno.s).toBeLessThan(sin.s * 0.75);
    expect(seis.s).toBeLessThan(uno.s * 0.6);
    expect(uno.da).toBeGreaterThan(2);
    expect(seis.da).toBeGreaterThan(uno.da);
    const { p, h } = uno;
    const otro = casa(p, "principal");
    Object.assign(otro, { solidez: otro.solidez - 500, calma: 99 });
    h.orden = { tipo: "obrar", edificio: casa(p, "taller").id };
    p.avanza(0.2);
    expect(h.orden).toEqual({ tipo: "obrar", edificio: otro.id });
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
    expect([enCampo(h), h.heroe!.experiencia]).toEqual([true, 0]);
  });
  it("vencer a un animal le da experiencia, menos si ya venció a su especie; al subir de nivel queda entero", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const h = p.heroeDe(b)!;
    const reta = (id: number) => {
      const a = p.fauna.animales.find((x) => x.id === id)!;
      Object.assign(h, p.terreno.pisable(a.x + 4, a.z), { energia: 100 });
      p.avanza(0.6);
      p.mandar(b, [h.id], { id });
      const n = h.heroe!.duelos.get(a.especie) ?? 0;
      for (let i = 0; i < 400 && (h.heroe!.duelos.get(a.especie) ?? 0) === n; i++) (h.energia = Math.max(h.energia, 60)), p.avanza(0.1);
      p.mandar(b, [h.id], h);
    };
    const gacelas = p.fauna.animales.filter((a) => a.especie === "gacela-thomson" && a.manada.casa.lado === 0);
    reta(gacelas[0]!.id);
    const uno = h.heroe!.experiencia;
    expect(uno).toBeGreaterThan(0);
    reta(gacelas[1]!.id);
    expect(h.heroe!.experiencia - uno).toBeLessThan(uno);
    h.heroe!.experiencia = HEROE.niveles[1] - 1;
    h.energia = 5;
    reta(gacelas[2]!.id);
    expect(h.nivel).toBe(2);
    expect(h.hechizos).toEqual(["esfera-tierra"]);
    expect(p.puedeLanzar(b, h.id, "esfera-tierra", { x: h.x + 5, z: h.z })).toEqual({ ok: true });
    expect(p.puedeLanzar(b, h.id, "savia")).toEqual({ ok: false, motivo: "no" });
    expect(p.lleno(h)).toBe(nivel(2).energia);
    expect(p.sucesos.some((s) => s.tipo === "sube" && s.nivel === 2)).toBe(true);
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

  it("nacen en el nivel 1, como cualquiera, y suben con la experiencia del héroe hasta el 6; el héroe, hasta el 7", () => {
    for (const { escenario, jefes } of SANTUARIOS_GUERRA) {
      if (!jefes) continue;
      const { p, b, w } = conWendigos(escenario);
      expect(w.map((u) => [u.nivel, u.jefe, u.hechizos.length]), escenario).toEqual([[1, 0, 0], [1, 1, 0]]);
      const otro = p.unidades.find((u) => u.bando === 0 && u.profesion === "guerrero" && !u.heroe)!;
      expect(p.lleno(w[0]!)).toBe(p.lleno(otro));
      expect(ataque(p.comoBando(b), w[0]!, "cuerpo").fuerza).toBe(ataque(p.comoBando(b), otro, "cuerpo").fuerza);
      for (const [i, desde] of HEROE.niveles.entries()) {
        aprende(p, w[0]!, desde - w[0]!.secundario!.experiencia);
        const n = Math.min(i + 1, 6) as 1 | 2 | 3 | 4 | 5 | 6;
        expect(w[0]!.nivel).toBe(n);
        // One spell more with each level; freed, from the third on.
        expect(w[0]!.hechizos).toEqual(hechizosDeJefe(escenario, 0, n));
        expect(w[0]!.hechizos).toHaveLength(n - 1);
        expect(seLibera(w[0]!)).toBe(n >= HEROE.secundario.libera);
        expect(vuela(w[0]!)).toBe(false);
      }
      expect(siguienteNivel(w[0]!.secundario!.experiencia, w[0]!.secundario!.tope)).toBeUndefined();
      const h = p.heroeDe(b)!;
      aprende(p, h, 5000);
      expect(h.nivel).toBe(7);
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
  it("echa una mano en las obras, menos que un héroe de su nivel, y aprende de ello", () => {
    const { p, b, w } = conWendigos();
    const h = p.heroeDe(b)!;
    for (const n of [1, 3, 5] as const) expect(manosDe({ ...w[0]!, nivel: n })).toBe(manosDe({ ...h, nivel: n }) * HEROE.secundario.manos);
    p.construir(b, "biblioteca");
    p.mandar(b, [w[0]!.id], { id: casa(p, "biblioteca").id });
    p.avanza(20);
    expect(w[0]!.secundario!.experiencia).toBeGreaterThan(0);
    expect([w[1]!.secundario!.experiencia, h.heroe!.experiencia]).toEqual([0, 0]);
  });
  it("los del rival también llegan en el nivel 1 y suben", { timeout: 30000 }, () => {
    const p = guerra(["kushal", "lale"], true);
    const rs = p.bandos.map((b) => new Rival(p, b));
    for (let t = 0; t < 200; t += 0.5) {
      p.avanza(0.5);
      for (const r of rs) r.piensa();
    }
    for (const b of p.bandos) {
      const [w] = p.unidades.filter((u) => u.bando === b.id && u.secundario);
      expect(w, b.nombre).toBeDefined();
      expect(w!.nivel, b.nombre).toBeGreaterThan(1);
      expect(w!.nivel, b.nombre).toBeLessThanOrEqual(6);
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

  it("cada uno hasta su tope: los reclutados, 4; las insignias, 5; guardianes y Wendigos, 6; el héroe, 7; insignias y guardianes nacen en el suyo", () => {
    const { p, b } = rica();
    const llega = ([1, 2, 3, 4, 5] as const).map((n) => {
      const u = nace(p, b, n, "guerrero", n >= 3 ? 0 : undefined);
      const de = u.nivel;
      aprende(p, u, 99999);
      return [n, de, u.nivel, claseDe(u)];
    });
    expect(llega).toEqual([[1, 1, 4, 1], [2, 2, 4, 2], [3, 3, 5, 3], [4, 4, 6, 4], [5, 1, 6, 5]]);
    const h = p.heroeDe(b)!;
    aprende(p, h, 99999);
    expect(h.nivel).toBe(7);
  });
  it("un iniciado se forma en un edificio como el héroe, a la mitad de su ritmo, y sigue contando y ocupando como iniciado", () => {
    const { p, b } = rica();
    const u = p.unidades.find((x) => x.bando === 0 && x.profesion === "guerrero" && !x.heroe)!;
    const antes = [p.gente(b), p.unidades.filter((x) => claseDe(x) === 1).length];
    expect(p.formar(b, casa(p, "principal").id, "acogida", u)).toEqual({ ok: true });
    p.avanza(40);
    expect([u.miembro!.formadas, u.miembro!.experiencia]).toEqual([["acogida"], actividad("acogida")!.da * HEROE.ritmo]);
    aprende(p, u, 2 * HEROE.niveles[2]);
    expect([u.nivel, p.lleno(u), u.energia, vuela(u), manosDe(u)]).toEqual([3, nivel(3).energia, nivel(3).energia, false, 0]);
    expect([p.gente(b), p.unidades.filter((x) => claseDe(x) === 1).length]).toEqual(antes);
    // At its last level there is nothing more to learn.
    aprende(p, u, 99999);
    expect(p.puedeFormarse(b, casa(p, "taller").id, "componentes", u)).toEqual({ ok: false, motivo: "tope" });
  });
  it("un guardián vuela a cualquier nivel, y un maestro hechicero conserva su esfera", () => {
    const { p, b } = rica();
    const g = nace(p, b, 4, "guerrero", 0);
    const m = nace(p, b, 2, "adepto");
    const i = nace(p, b, 1, "adepto");
    for (const u of [g, m, i]) aprende(p, u, 99999);
    expect([vuela(g), vuela(m), vuela(i)]).toEqual([true, false, false]);
    expect([m.hechizos, i.hechizos, g.hechizos]).toEqual([["esfera-tierra"], ["esfera-tierra"], []]);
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
