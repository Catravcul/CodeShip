import { describe, expect, it } from "vitest";
import { edificio, nivel, type Nivel } from "../data/ejercito";
import { SABER_TOTAL, investigacion } from "../data/investigaciones";
import { COMANDANTE, MAPA } from "../data/mapa";
import { ANILLOS, CANSA, PARTIDA, REPETIBLES, RIVAL } from "../data/partida";
import { abominacionDe } from "../data/abominaciones";
import { quimeraDe } from "../data/quimeras";
import { SANTUARIOS_GUERRA, colosalesDe, conJefes, santuarioGuerra, traeClave } from "../data/santuarios-guerra";
import { MARCAS, agua, ampliacion, ingreso, manutencion, reparacion } from "./ejercito";
import { PROTECCION_S } from "../data/natales";
import { radioNatal } from "./natales";
import { OBRAS, PRIMER_SOLAR_PUNTO, Partida, enCampo, esNucleo, manosDe, radioDe, solaresColosales, solaresDe, solidezDe, type BandoGuerra, type UnidadGuerra } from "./partida";
import { basesDe } from "./terreno";
import { Rival, planValido } from "./rival";

const dos = (ia: readonly [boolean, boolean] = [false, false], conJefes = false) =>
  new Partida({ bandos: ia.map((x, i) => ({ nombre: `B${i}`, santuario: "sabana", ia: x })), conJefes });
const rica = (p: Partida) => Object.assign(p.bandos[0]!.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
const suya = (p: Partida, b = 0) => p.unidades.filter((u) => u.bando === b);
const quedaSolo = (p: Partida, u: UnidadGuerra) => { for (const o of suya(p, u.bando)) if (o !== u) o.descansa = 9999; };
/** Someone inside each of that side's buildings that has nobody: whoever attends it (Berón 2026-12-31 14:03), come for that. */
const atendidos = (p: Partida, b = 0) => {
  for (const e of p.edificios.filter((x) => x.bando === b && x.obra >= 1 && !p.atiende(x)))
    Object.assign((p as unknown as { nace: (b: BandoGuerra, n: 1, para: undefined, i: number) => UnidadGuerra }).nace(p.bandos[b]!, 1, undefined, 0), { trabaja: e.id, plantilla: e.id, x: e.x, z: e.z, horas: { trabajo: -1e6, libre: 0, despierto: 0 } });
};

describe("una partida de la guerra amistosa", () => {
  it("cada bando empieza con su edificio principal, sus primeros edificios y su gente, y nada se pisa", () => {
    for (const n of [2, 3, 8]) {
      const p = new Partida({ bandos: Array.from({ length: n }, () => ({ nombre: "", santuario: "sabana", ia: true })), conJefes: false });
      // Its first buildings and its colossal commander, which nobody builds.
      expect(p.edificios).toHaveLength(n * (PARTIDA.inicio.edificios.length + 1));
      const sitios = basesDe(n).flatMap((b) => [{ ...b, r: 17 }, ...solaresDe(b).map((s) => ({ ...s, r: 11 }))]);
      for (const [i, a] of sitios.entries()) {
        expect(Math.hypot(a.x, a.z) + a.r).toBeLessThan(p.radio);
        for (const c of sitios.slice(i + 1)) expect(Math.hypot(a.x - c.x, a.z - c.z), `${n}`).toBeGreaterThan(a.r + c.r + 2);
      }
    }
  });
  it("el comandante colosal ya está al empezar, detrás del edificio maestro, y nadie lo construye (Berón 2026-12-28 04:53)", () => {
    for (const s of SANTUARIOS_GUERRA) {
      const p = new Partida({ bandos: [0, 1, 2].map(() => ({ nombre: "", santuario: s.escenario, ia: true })), conJefes: false });
      for (const b of p.bandos) {
        const suyos = p.edificios.filter((e) => e.bando === b.id);
        const colosales = suyos.filter((e) => edificio(e.tipo)!.nucleo);
        expect(colosales.map((e) => e.tipo), s.escenario).toEqual(colosalesDe(s.escenario));
        for (const c of colosales) {
          expect(c.obra).toBe(1);
          expect(c.solidez).toBe(solidezDe(c));
          // Behind the main building, seen from the middle of the field, and inside its base's open ground.
          expect(Math.hypot(c.x, c.z)).toBeGreaterThan(Math.hypot(b.x, b.z) + 30);
          expect(Math.hypot(c.x - b.x, c.z - b.z) + radioDe(c.tipo)).toBeLessThanOrEqual(MAPA.claroBaseM);
          expect(p.terreno.libre(c.x, c.z)).toBe(true);
          // Nothing of its own treads on it, and nobody builds on its plot.
          for (const o of suyos) if (o !== c) expect(Math.hypot(o.x - c.x, o.z - c.z), o.tipo).toBeGreaterThan(radioDe(o.tipo) + radioDe(c.tipo) + 2);
          for (const i of p.libres(b)) expect(Math.hypot(p.solar(b, i).x - c.x, p.solar(b, i).z - c.z)).toBeGreaterThan(radioDe(c.tipo) + radioDe("residencias") + 2);
          expect(p.libres(b)).not.toContain(c.solar);
        }
        // Rich and at the top tier: still nobody builds one.
        Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 });
        b.grado = 3;
        for (const t of colosalesDe(s.escenario)) {
          expect(p.puedeConstruir(b, t)).toEqual({ ok: false, motivo: "existe" });
          expect(p.construir(b, t)).toEqual({ ok: false, motivo: "existe" });
          expect(OBRAS).not.toContain(t);
        }
      }
    }
    expect(OBRAS).not.toContain("principal");
    expect(OBRAS).toContain("residencias");
  });
  it("donde hay más de un colosal, cada uno tiene su solar detrás del edificio maestro, a un lado y a otro", () => {
    const b = basesDe(2)[0]!;
    const detras = Math.atan2(b.z, b.x);
    const giro = (i: number) => {
      const s = solaresDe(b)[i]!;
      return Math.atan2(Math.sin(Math.atan2(s.z - b.z, s.x - b.x) - detras), Math.cos(Math.atan2(s.z - b.z, s.x - b.x) - detras));
    };
    const [uno] = solaresColosales(1);
    expect(solaresColosales(1)).toHaveLength(1);
    expect(giro(uno!)).toBeCloseTo(0);
    const dos = solaresColosales(2);
    expect(new Set(dos).size).toBe(2);
    expect(giro(dos[0]!) + giro(dos[1]!)).toBeCloseTo(0);
    expect(Math.abs(giro(dos[0]!))).toBeLessThan(1);
    const tres = solaresColosales(3);
    expect(new Set(tres).size).toBe(3);
    expect(tres).toContain(uno);
    // Each on the outer ring, with room for its size between them.
    for (const k of [1, 2, 3]) for (const i of solaresColosales(k)) expect(Math.hypot(solaresDe(b)[i]!.x - b.x, solaresDe(b)[i]!.z - b.z)).toBeCloseTo(ANILLOS.at(-1)![1]);
    const [p, q] = dos.map((i) => solaresDe(b)[i]!);
    expect(Math.hypot(p!.x - q!.x, p!.z - q!.z)).toBeGreaterThan(radioDe("comandante") * 2 + 2);
  });
  it("perder el comandante colosal acaba la partida, igual que perder el edificio maestro", () => {
    for (const tipo of ["comandante", "principal"]) {
      const p = dos();
      for (const u of suya(p, 1)) u.descansa = 9999;
      const e = p.edificios.find((x) => x.bando === 1 && x.tipo === tipo)!;
      e.solidez = 1;
      e.proximo = Infinity;
      const us = suya(p, 0).filter((u) => u.profesion === "guerrero");
      for (const u of us) Object.assign(u, { x: e.x, z: e.z - radioDe(tipo) - 2 });
      p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: e.id });
      p.sucesos = [];
      p.avanza(3);
      expect(p.bandos[1]!.fuera, tipo).toBe(true);
      expect(p.ganador, tipo).toBe(0);
      expect(suya(p, 1)).toHaveLength(0);
      expect(p.sucesos.filter((s) => s.tipo === "fuera")).toEqual([{ tipo: "fuera", bando: 1, por: tipo }]);
      // The other one still stands: what is lost is the match.
      expect(p.edificios.some((x) => x.bando === 1 && x.tipo === (tipo === "comandante" ? "principal" : "comandante"))).toBe(true);
    }
  });
  it("un jefe final nace del edificio que diga su santuario (de su colosal, donde hay dos); si no dice nada, del edificio maestro", () => {
    const jefes = santuarioGuerra("sabana")!.jefes as unknown as { casa?: string }[];
    try {
      jefes[1]!.casa = "comandante";
      const p = dos([false, false], true);
      const b = p.bandos[0]!;
      rica(p);
      b.grado = 3;
      b.investigadas.push("grimorio");
      expect([p.casa(b, 5, "guerrero", 0), p.casa(b, 5, "guerrero", 1), p.casa(b, 5, "guerrero"), p.casa(b, 3, "guerrero", 1)]).toEqual(["principal", "comandante", "principal", "comandante"]);
      for (const j of [0, 1]) expect(p.reclutar(b, 5, "guerrero", j)).toEqual({ ok: true });
      // Each in its own building's line: both at once.
      p.avanza(PARTIDA.reclutaS[5]! + 1);
      const [el, ella] = [0, 1].map((j) => suya(p).find((u) => u.secundario && u.jefe === j)!);
      const [casa, arbol] = ["principal", "comandante"].map((t) => p.edificios.find((e) => e.bando === 0 && e.tipo === t)!);
      expect(Math.hypot(el!.x - casa!.x, el!.z - casa!.z)).toBeLessThan(radioDe("principal") + 6);
      expect(Math.hypot(ella!.x - arbol!.x, ella!.z - arbol!.z)).toBeLessThan(radioDe("comandante") + 6);
    } finally {
      delete jefes[1]!.casa;
    }
  });
  it("el colosal está, pero sus insignias y sus guardianes nacen cuando el santuario llega a su grado", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    expect(p.puedeUnirse(b, 3)).toEqual({ ok: false, motivo: "grado" });
    expect(p.puedeUnirse(b, 4)).toEqual({ ok: false, motivo: "grado" });
    b.grado = 3;
    b.vencidos.push("quimera-sabana", "abominacion-sabana");
    expect(p.puedeUnirse(b, 3)).toEqual({ ok: true });
    // Its water runs from the first moment.
    expect(agua(p.comoBando(b).edificios).oferta).toBeGreaterThanOrEqual(edificio("comandante")!.agua! + edificio("principal")!.agua!);
  });
  it("produce con sus edificios; quien trabaja dentro de ellos no es una unidad y el conocimiento no se produce solo", () => {
    const p = dos();
    const b = p.bandos[0]!;
    expect(p.puedeUnirse(b, 1, "agricultor")).toEqual({ ok: false, motivo: "edificio" });
    p.avanza(6);
    expect(b.recursos.materiaTecnica).toBeGreaterThan(PARTIDA.inicio.recursos.materiaTecnica);
    expect(p.gana(b).conocimiento).toBe(0);
    expect(b.recursos.conocimiento).toBe(0);
  });
  it("los residentes salen todos del edificio maestro, sea cual sea su rol; cada edificio tiene su cola (Berón 2026-12-30 15:34)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    expect(p.puedeUnirse(b, 1, "constructor")).toEqual({ ok: false, motivo: "edificio" });
    const antes = new Set(suya(p));
    expect(p.reclutar(b, 1, "adepto")).toEqual({ ok: true });
    p.avanza(6);
    const nuevo = suya(p).find((u) => !antes.has(u))!;
    expect(nuevo).toMatchObject({ profesion: "adepto", rota: false, clase: 1 });
    expect(Math.hypot(nuevo.x - b.x, nuevo.z - b.z)).toBeLessThan(radioDe("principal") + 6);
    for (let i = 0; i < PARTIDA.cola; i++) p.reclutar(b, 1);
    expect(p.puedeUnirse(b, 1)).toEqual({ ok: false, motivo: "maximo" });
  });
  it("construir se paga y tarda, y nada sube solo: sin nadie elegido va la unidad más cercana; en obras no cuenta (Berón 2026-12-30 17:05)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    expect(p.construir(b, "biblioteca").ok).toBe(true);
    expect(p.puedeConstruir(b, "biblioteca")).toEqual({ ok: false, motivo: "existe" });
    const obra = p.edificios.find((e) => e.bando === 0 && e.tipo === "biblioteca")!;
    const [va, ...mas] = p.obreros(obra);
    expect(mas).toEqual([]);
    const lejos = (u: UnidadGuerra) => p.terreno.distancia(u.x, u.z, obra);
    expect(lejos(va!)).toBe(Math.min(...suya(p).map(lejos)));
    // Called away, the work stops where it was; another one called, it goes on.
    while (obra.obra < 0.3) p.avanza(0.1);
    p.mandar(b, [va!.id], { x: b.x, z: b.z + 30 });
    const quedo = obra.obra;
    p.avanza(5);
    expect(obra.obra).toBe(quedo);
    expect(p.gente(b).tope).toBe(dos().gente(dos().bandos[0]!).tope);
    expect(p.llama(b, obra.id)).toBeDefined();
    p.avanza(40);
    expect(obra.obra).toBe(1);
    expect(p.llama(b, obra.id)).toBeUndefined();
    expect(dos().puedeConstruir(dos().bandos[0]!, "hospital")).toEqual({ ok: false, motivo: "grado" });
    for (const t of ["yoga", "escuela", "acogida", "salon"]) expect(dos().puedeConstruir(dos().bandos[0]!, t)).toEqual({ ok: false, motivo: "existe" });
  });
  it("el grupo elegido construye entero: cuantos más, menos tarda, y a cada uno le cuesta energía", () => {
    const con = (n: number) => {
      const p = dos();
      const b = p.bandos[0]!;
      const us = suya(p).slice(0, n);
      const solar = p.libres(b)[0]!;
      const en = p.solar(b, solar);
      us.forEach((u, i) => Object.assign(u, { x: en.x + (radioDe("biblioteca") + 2) * Math.cos(i), z: en.z + (radioDe("biblioteca") + 2) * Math.sin(i) }));
      p.construir(b, "biblioteca", solar, us.map((u) => u.id));
      const obra = p.edificios.at(-1)!;
      expect(p.obreros(obra).map((u) => u.id).sort()).toEqual(us.map((u) => u.id).sort());
      while (obra.obra < 1) p.avanza(0.1);
      for (const u of us) expect(u.energia).toBeLessThan(p.lleno(u));
      for (const u of suya(p).filter((x) => !us.includes(x) && x.trabaja === undefined)) expect(u.energia).toBe(p.lleno(u));
      return { s: p.tiempo, cada: p.lleno(us[0]!) - us[0]!.energia };
    };
    const [uno, cuatro] = [con(1), con(4)];
    expect(cuatro.s).toBeLessThan(uno.s * 0.6);
    expect(cuatro.cada).toBeLessThan(uno.cada);
  });
  it("sin nadie libre, la obra espera y la empieza el primero que pueda", () => {
    const p = dos();
    const b = p.bandos[0]!;
    // (Nor money for a crew from outside: partida-economia.test.ts.)
    b.dinero = 0;
    for (const u of suya(p)) u.descansa = 3;
    expect(p.construir(b, "biblioteca").ok).toBe(true);
    const obra = p.edificios.at(-1)!;
    expect(obra.espera).toBe(true);
    p.avanza(2);
    expect([p.obreros(obra).length, obra.obra]).toEqual([0, 0]);
    p.avanza(3);
    expect([p.obreros(obra).length, obra.espera]).toEqual([1, false]);
  });
  it("la obra que espera no se lleva a quien va a otro sitio ni a quien tiene formaciones en cola", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [u, o] = suya(p);
    quedaSolo(p, u!);
    u!.descansa = 9999;
    expect(p.construir(b, "biblioteca").ok).toBe(true);
    const obra = p.edificios.at(-1)!;
    u!.descansa = 0;
    p.mandar(b, [u!.id], { x: b.x, z: b.z + 60 });
    p.avanza(1.5);
    expect([u!.orden.tipo, p.obreros(obra).length]).toEqual(["ir", 0]);
    // (asked for, it does turn round)
    expect(p.llama(b, obra.id)).toBe(u);
    Object.assign(u!, { descansa: 9999, orden: { tipo: "quieto" } });
    o!.descansa = 0;
    o!.miembro!.cola.push({ edificio: p.edificios[0]!.id, actividad: "acogida", pagado: {} } as never);
    expect(p.llama(b, obra.id)).toBeUndefined();
  });
  it("reparar cansa según lo que se repara: sin con qué pagar, casi nada", () => {
    const gasta = (tiene: number) => {
      const p = dos();
      const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "taller")!;
      const u = suya(p)[0]!;
      // (Nothing else comes in.)
      for (const x of p.edificios) if (x !== e) x.obra = 0.01;
      Object.assign(e, { solidez: 100, calma: 99 });
      Object.assign(u, { x: e.x + radioDe("taller") + 2, z: e.z });
      p.mandar(p.bandos[0]!, [u.id], { id: e.id });
      for (let i = 0; i < 50; i++) {
        for (const k of ["energia", "biomasa", "materiaTecnica", "alimentos"] as const) p.bandos[0]!.recursos[k] = tiene;
        p.avanza(0.1);
      }
      return p.lleno(u) - u.energia;
    };
    expect(gasta(9e4)).toBeGreaterThan(5);
    expect(gasta(1e-4)).toBeLessThan(1);
  });
  it("todo lo que uno hace le cansa, sin rendirlo: agotado no golpea ni construye hasta recuperar el aliento; andar no cansa", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const u = suya(p).find((x) => x.profesion === "guerrero")!;
    const c = suya(p, 1)[0]!;
    const lleno = p.lleno(u);
    quedaSolo(p, u);
    quedaSolo(p, c);
    p.mandar(b, [u.id], { x: b.x, z: b.z + 30 });
    p.avanza(3);
    expect(u.energia).toBe(lleno);
    // A blow takes energy from both.
    Object.assign(u, { x: 0, z: 32, orden: { tipo: "quieto" } });
    Object.assign(c, { x: 1.5, z: 32, callada: 1e9 });
    p.sucesos = [];
    while (!p.sucesos.some((s) => s.tipo === "hechizo")) p.avanza(0.1);
    expect(u.energia).toBeCloseTo(lleno * (1 - CANSA.golpe));
    expect(c.energia).toBeLessThan(p.lleno(c));
    // Down to its floor it stops, and never gives up for it.
    Object.assign(c, { energia: 1e6 });
    u.energia = lleno * (CANSA.suelo + CANSA.golpe / 2);
    p.avanza(2);
    expect([u.cansada, u.descansa, u.energia]).toEqual([true, 0, lleno * CANSA.suelo]);
    p.sucesos = [];
    p.avanza(4);
    expect(p.sucesos.some((s) => s.tipo === "hechizo")).toBe(false);
    expect(p.puedeLanzar(b, u.id, "esfera-tierra").ok).toBe(false);
    // In peace it gets its breath back, and goes on.
    while (u.cansada && p.tiempo < 60) p.avanza(0.1);
    expect(u.energia).toBeGreaterThanOrEqual(lleno * CANSA.vuelve - 1e-6);
    p.avanza(2);
    expect(p.sucesos.some((s) => s.tipo === "hechizo")).toBe(true);
  });
  it("un edificio gastado no se repara solo: lo reparan los que se mandan, cuando lo dejan en paz, pagando la parte de su coste que repara; sin con qué pagar, espera (Berón 2026-12-27 12:11 y 2026-12-30 17:05)", () => {
    const [rota, entera, ayudada, sola] = [dos(), dos(), dos(), dos()];
    const taller = (p: Partida) => p.edificios.find((e) => e.bando === 0 && e.tipo === "taller")!;
    const total = solidezDe(taller(rota));
    // Told to: one, or three.
    const van = (p: Partida, n: number) => {
      const us = suya(p).slice(0, n);
      us.forEach((u, i) => Object.assign(u, { x: taller(p).x + radioDe("taller") + 2, z: taller(p).z + i * 2 }));
      p.mandar(p.bandos[0]!, us.map((u) => u.id), { id: taller(p).id });
    };
    for (const p of [rota, ayudada, sola]) Object.assign(taller(p), { solidez: total / 2, calma: 0 });
    van(rota, 1);
    van(ayudada, 3);
    for (const p of [rota, entera, ayudada, sola]) p.avanza(PARTIDA.calmaS - 0.5);
    expect(taller(rota).solidez).toBe(total / 2);
    for (const p of [rota, entera, ayudada, sola]) p.avanza(4);
    expect(taller(rota).solidez).toBeGreaterThan(total / 2);
    expect(taller(ayudada).solidez - total / 2).toBeGreaterThan((taller(rota).solidez - total / 2) * 1.2);
    for (const p of [rota, entera, ayudada, sola]) p.avanza(120);
    expect(taller(rota).solidez).toBe(total);
    expect([taller(sola).solidez, sola.repara(taller(sola))]).toEqual([total / 2, "manos"]);
    // What it paid: half of what the workshop cost, and not a thing more.
    const precio = reparacion("taller", 0.5);
    expect(Object.keys(precio).length).toBeGreaterThan(0);
    // (Not the food: a sanctuary just struck has no visitors to feed.)
    for (const k of ["energia", "biomasa", "materiaTecnica"] as const) {
      expect(entera.bandos[0]!.recursos[k] - rota.bandos[0]!.recursos[k]).toBeCloseTo(precio[k] ?? 0, 3);
      expect(entera.bandos[0]!.recursos[k] - ayudada.bandos[0]!.recursos[k]).toBeCloseTo(precio[k] ?? 0, 3);
      expect(precio[k] ?? 0).toBeCloseTo((edificio("taller")!.coste[k] ?? 0) / 2);
    }
    // In debt, nothing is repaired; and what is being struck waits for the calm.
    const p = dos();
    Object.assign(taller(p), { solidez: total / 2, calma: 99 });
    van(p, 1);
    for (const k of ["energia", "biomasa", "materiaTecnica", "alimentos"] as const) p.bandos[0]!.recursos[k] = -1e6;
    p.avanza(5);
    expect(taller(p).solidez).toBe(total / 2);
    expect(p.repara(taller(p))).toBe("falta");
    expect(rota.repara(taller(rota))).toBe("no");
    // With next to nothing it mends what that pays for, and never runs into debt.
    const pobre = dos();
    Object.assign(taller(pobre), { solidez: total / 2, calma: 99 });
    van(pobre, 1);
    for (const k of ["energia", "biomasa", "materiaTecnica", "alimentos"] as const) pobre.bandos[0]!.recursos[k] = 0.01;
    for (let i = 0; i < 30; i++) {
      pobre.avanza(0.1);
      for (const k of ["energia", "biomasa", "materiaTecnica", "alimentos"] as const) expect(pobre.bandos[0]!.recursos[k]).toBeGreaterThanOrEqual(0);
    }
    expect(taller(pobre).solidez).toBeGreaterThan(total / 2);
  });
  it("mandado a un edificio suyo en obras o gastado, quien sea va a su lado y se queda hasta que acaba", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [w, g] = suya(p).filter((u) => u.profesion === "guerrero");
    expect(p.construir(b, "biblioteca", undefined, [w!.id]).ok).toBe(true);
    const obra = p.edificios.find((e) => e.bando === 0 && e.tipo === "biblioteca")!;
    p.mandar(b, [w!.id, g!.id], { id: obra.id });
    expect(w!.orden).toEqual({ tipo: "obrar", edificio: obra.id });
    expect(g!.orden).toEqual(w!.orden);
    p.mandar(b, [g!.id], { x: b.x, z: b.z + 30 });
    for (let i = 0; i < 300 && p.manos(obra) === 0 && obra.obra < 1; i++) p.avanza(0.1);
    expect(obra.obra).toBeLessThan(1);
    expect(p.manos(obra)).toBe(manosDe(w!));
    expect(Math.hypot(w!.x - obra.x, w!.z - obra.z)).toBeLessThan(radioDe("biblioteca") + PARTIDA.ayudaM);
    p.avanza(30);
    expect(obra.obra).toBe(1);
    // Done: it is free again. Sent back to it whole, he goes in to attend it (its post is free); with it taken, there is
    // nothing to do there. Worn later, he may be sent back to mend it.
    expect(w!.orden.tipo).toBe("quieto");
    p.mandar(b, [w!.id], { id: obra.id });
    expect(w!.orden).toEqual({ tipo: "trabajar", edificio: obra.id });
    atendidos(p);
    w!.orden = { tipo: "quieto" };
    p.mandar(b, [w!.id], { id: obra.id });
    expect(w!.orden.tipo).toBe("ir");
    Object.assign(obra, { solidez: solidezDe(obra) / 2, calma: 99 });
    p.mandar(b, [w!.id], { id: obra.id });
    expect(w!.orden).toEqual({ tipo: "obrar", edificio: obra.id });
    // Nobody is sent to work on a rival's building: that is an attack.
    const suyo = p.edificios.find((e) => e.bando === 1)!;
    p.mandar(b, [w!.id], { id: suyo.id });
    expect(w!.orden.tipo).not.toBe("obrar");
  });
  it("el conocimiento se compra por paquetes en el centro de ciencias y nada lo gasta; con el refugio de animales, nacen los maestros en convivencia", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.recursos.conocimiento = 0;
    p.mejorar(b);
    expect(p.puedeMejorar(b)).toEqual({ ok: false, motivo: "ocupado" });
    expect(p.puedeInvestigar(b, "fundamentos")).toEqual({ ok: false, motivo: "edificio" });
    p.construir(b, "biblioteca");
    p.construir(b, "convivencia");
    p.avanza(30);
    atendidos(p);
    expect(b.grado).toBe(2);
    expect(p.puedeConstruir(b, "hospital")).toEqual({ ok: false, motivo: "conocimiento" });
    const energia = b.recursos.energia;
    expect(p.investigar(b, "fundamentos")).toEqual({ ok: true });
    expect(b.recursos.energia).toBe(energia - investigacion("fundamentos")!.coste.energia!);
    // What is under way is not bought twice; the next one is paid now and waits its turn in the same building, in order.
    const ciencias = p.edificios.find((e) => e.bando === 0 && e.tipo === "biblioteca")!;
    expect(p.puedeInvestigar(b, "fundamentos")).toEqual({ ok: false, motivo: "ocupado" });
    expect(p.puedeInvestigar(b, "nucleo-explosivo")).toEqual({ ok: false, motivo: "requiere" });
    expect(p.investigar(b, "canalizacion")).toEqual({ ok: true });
    expect(b.recursos.energia).toBe(energia - investigacion("fundamentos")!.coste.energia! - investigacion("canalizacion")!.coste.energia!);
    expect(ciencias.investiga?.id).toBe("fundamentos");
    expect(ciencias.enCola).toEqual(["canalizacion"]);
    expect(p.puedeInvestigar(b, "canalizacion")).toEqual({ ok: false, motivo: "ocupado" });
    p.sucesos = [];
    p.avanza(13);
    expect(b.investigadas).toEqual(["fundamentos"]);
    expect(b.recursos.conocimiento).toBe(100);
    expect(ciencias.investiga?.id).toBe("canalizacion");
    expect(ciencias.enCola).toEqual([]);
    p.sucesos = [];
    p.avanza(15);
    expect(b.recursos.conocimiento).toBe(200);
    expect(p.sucesos.filter((s) => s.tipo === "desbloquea" && s.bando === 0)).toHaveLength(1);
    expect(p.sucesos.filter((s) => s.tipo === "investigada" && s.bando === 0)).toHaveLength(1);
    expect(p.construir(b, "hospital").ok).toBe(true);
    expect(b.recursos.conocimiento).toBe(200);
    b.recursos.conocimiento = 400;
    expect(p.puedeUnirse(b, 2, "medico")).toEqual({ ok: false, motivo: "investigacion" });
    expect(p.investigar(b, "cuidado-animales")).toEqual({ ok: true });
    p.avanza(investigacion("cuidado-animales")!.s + 1);
    // Science is not all a master asks for: an advance in combat and the sanctuary's animals faced.
    expect(p.puedeUnirse(b, 2, "medico")).toEqual({ ok: false, motivo: "combate" });
    b.investigadas.push("yoga");
    expect(p.puedeUnirse(b, 2, "medico")).toEqual({ ok: false, motivo: "animales" });
    b.vencidos.push("leon", "cebra", "nu");
    expect(p.reclutar(b, 2, "medico")).toEqual({ ok: true });
    expect(b.recursos.conocimiento).toBe(400);
    p.avanza(13);
    const maestro = suya(p).find((u) => u.nivel === 2 && u.profesion === "medico")!;
    const centro = p.edificios.find((e) => e.bando === 0 && e.tipo === "convivencia")!;
    expect(Math.hypot(maestro.x - centro.x, maestro.z - centro.z)).toBeLessThan(radioDe("convivencia") + 6);
  });
  it("un maestro nace de una de las especies que su bando ha vencido en el mapa, al azar entre ellas, sea del bioma que sea y no de las de su santuario (Berón 2026-12-30 11:24)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.investigadas.push("cuidado-animales", "yoga");
    // The Sabana's people, on a map of several biomes: animals of the ice, of the gorge and of the caves beaten. A chimera and an abomination are no species to be born of.
    const vencidas = ["oso-polar", "ibice", "proteo"];
    b.vencidos.push(quimeraDe("sabana")!.id, abominacionDe("sabana")!.id, ...vencidas);
    for (const e of ["convivencia", "residencias", "residencias"]) expect(p.construir(b, e), e).toEqual({ ok: true });
    p.avanza(60);
    atendidos(p);
    for (let i = 0; i < 8; i++) {
      expect(p.reclutar(b, 2, i % 2 ? "medico" : "adepto"), `${i}`).toEqual({ ok: true });
      p.avanza(PARTIDA.reclutaS[2]! + 1);
    }
    const maestros = suya(p).filter((u) => u.nivel === 2);
    expect(maestros).toHaveLength(8);
    for (const m of maestros) expect(vencidas).toContain(m.especie);
    // Random among them: more than one species among eight masters, and none of them of the Sabana.
    expect(new Set(maestros.map((m) => m.especie)).size).toBeGreaterThan(1);
    for (const m of maestros) expect(santuarioGuerra("sabana")!.maestros).not.toContain(m.especie);
    // It is theirs for life: what it was born of does not change with what the side beats later.
    const antes = maestros.map((m) => m.especie);
    b.vencidos.push("leon", "cebra");
    p.avanza(5);
    expect(maestros.map((m) => m.especie)).toEqual(antes);
    // Only a master is born of an animal.
    for (const u of suya(p)) if (u.clase !== 2) expect(u.especie).toBeUndefined();
  });
  it("el rival también: sus maestros nacen de las especies que él ha vencido en el mapa", () => {
    const p = dos([false, true]);
    const r = new Rival(p, p.bandos[1]!);
    const b = p.bandos[1]!;
    while (p.tiempo < 900 && p.ganador === undefined && !suya(p, 1).some((u) => u.clase === 2)) (p.avanza(0.5), r.piensa());
    const maestros = suya(p, 1).filter((u) => u.clase === 2);
    expect(maestros.length).toBeGreaterThan(0);
    for (const m of maestros) expect(b.vencidos).toContain(m.especie);
  });
  it("en cada edificio se encolan investigaciones, hasta el tope de su cola; si un agujero negro se lo lleva, se pierden (Berón 2026-12-27)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    p.construir(b, "gimnasio");
    p.avanza(30);
    atendidos(p);
    const centro = p.edificios.find((e) => e.bando === 0 && e.tipo === "gimnasio")!;
    // One that asks for another waits behind it, never before.
    expect(p.puedeInvestigar(b, "tecnicas")).toEqual({ ok: false, motivo: "requiere" });
    const ids = ["fuerza", "tecnicas", "yoga", "resistencia", "agilidad"];
    expect(ids).toHaveLength(PARTIDA.cola);
    for (const id of ids) expect(p.investigar(b, id), id).toEqual({ ok: true });
    expect(centro.investiga?.id).toBe("fuerza");
    expect(centro.enCola).toEqual(ids.slice(1));
    expect(p.puedeInvestigar(b, "recuperacion")).toEqual({ ok: false, motivo: "maximo" });
    // Another building's line is its own.
    expect(p.investigar(b, "grimorio")).toEqual({ ok: false, motivo: "jefe" });
    p.avanza(investigacion("fuerza")!.s + investigacion("tecnicas")!.s + 1);
    expect(b.investigadas).toEqual(["fuerza", "tecnicas"]);
    expect(centro.investiga?.id).toBe("yoga");
    expect(p.puedeInvestigar(b, "recuperacion")).toEqual({ ok: true });
    centro.solidez = 1;
    const a = suya(p, 1).find((u) => u.profesion === "guerrero")!;
    Object.assign(a, { x: centro.x + radioDe("gimnasio") + 1, z: centro.z, energia: 1e6 });
    p.mandar(p.bandos[1]!, [a.id], { id: centro.id });
    for (let i = 0; i < 100 && p.edificios.includes(centro); i++) p.avanza(0.1);
    expect(p.edificios).not.toContain(centro);
    p.avanza(120);
    expect(b.investigadas).toEqual(["fuerza", "tecnicas"]);
  });
  it("las mejoras del centro de entrenamiento se pagan y se notan: más fuerza y más energía", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 2;
    p.construir(b, "gimnasio");
    p.avanza(20);
    atendidos(p);
    const u = suya(p).find((x) => x.profesion === "guerrero")!;
    expect(p.lleno(u)).toBe(nivel(1).energia);
    expect(p.investigar(b, "resistencia")).toEqual({ ok: true });
    // One research at a time: another may be asked for meanwhile, and waits.
    expect(p.puedeInvestigar(b, "yoga")).toEqual({ ok: true });
    p.avanza(investigacion("resistencia")!.s + 1);
    expect(p.lleno(u)).toBe(nivel(1).energia * 1.2);
    expect(p.lleno(suya(p, 1)[0]!)).toBe(nivel(1).energia);
    p.avanza(40);
    expect(u.energia).toBe(nivel(1).energia * 1.2);
    expect(p.investigar(b, "yoga")).toEqual({ ok: true });
  });
  it("un edificio se amplía dos veces, con el grado del principal: aguanta más y da más; el principal, no", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "invernadero")!;
    expect(p.puedeAmpliar(b, e.id)).toEqual({ ok: false, motivo: "grado" });
    expect(p.puedeAmpliar(p.bandos[1]!, e.id)).toEqual({ ok: false, motivo: "ocupado" });
    b.grado = 2;
    const antes = p.gana(b).energia;
    const energia = b.recursos.energia;
    expect(p.ampliar(b, e.id)).toEqual({ ok: true });
    expect(b.recursos.energia).toBe(energia - ampliacion("invernadero", 1)!.coste.energia!);
    expect(p.puedeAmpliar(b, e.id)).toEqual({ ok: false, motivo: "ocupado" });
    p.sucesos = [];
    p.avanza(ampliacion("invernadero", 1)!.s + 1);
    expect(e.paso).toBe(2);
    expect(e.solidez).toBe(solidezDe(e));
    expect(solidezDe(e)).toBe(edificio("invernadero")!.solidez * 1.5);
    // It gives more with its new post taken (domain/partida-trabajo.test.ts): one of the field goes in.
    expect(p.gana(b).energia).toBeCloseTo(antes);
    const nuevo = suya(p).find((u) => enCampo(u) && !u.heroe)!;
    Object.assign(nuevo, { x: e.x + radioDe(e.tipo) + 2, z: e.z });
    expect(p.trabajar(b, [nuevo.id], e.id)).toHaveLength(1);
    p.avanza(2);
    expect(p.gana(b).energia).toBeGreaterThan(antes);
    expect(p.sucesos.some((s) => s.tipo === "ampliado")).toBe(true);
    expect(p.puedeAmpliar(b, e.id)).toEqual({ ok: false, motivo: "grado" });
    expect(p.puedeAmpliar(b, p.edificios.find((x) => x.bando === 0 && x.tipo === "principal")!.id)).toEqual({ ok: false, motivo: "maximo" });
  });
  it("la trampa de invencibilidad: a la gente y a los edificios de quien la activa nada les quita energía ni solidez, y al quitarla vuelven a sentirlo (Berón 2026-12-30 14:51)", () => {
    const p = dos();
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    const mio = suya(p)[0]!;
    const suyo = suya(p, 1)[0]!;
    const casa = p.edificios.find((e) => e.bando === 0 && e.tipo === "principal")!;
    const lleno = [mio.energia, suyo.energia, casa.solidez] as const;
    p.trampa(b, "invencible", true);
    // Blows of every kind: an animal's reply on each of them, and the rival's people on one's main building.
    p.responde(mio.id, 30, p.fauna.animales[0]!);
    p.responde(suyo.id, 30, p.fauna.animales[0]!);
    expect(mio.energia).toBe(lleno[0]);
    expect(suyo.energia).toBeLessThan(lleno[1]);
    for (const u of suya(p, 1)) Object.assign(u, { x: casa.x + radioDe("principal") + 2, z: casa.z });
    p.mandar(r, suya(p, 1).map((u) => u.id), { id: casa.id });
    p.avanza(20);
    expect(casa.solidez).toBe(lleno[2]);
    for (const u of suya(p)) expect(u.descansa, "nadie se rinde").toBe(0);
    // Its own blows still land: the rival's people, by the main building's defence and its people, are spent.
    expect(suya(p, 1).some((u) => u.energia < p.lleno(u) || u.descansa > 0)).toBe(true);
    // Taken off, it is as ever.
    p.trampa(b, "invencible", false);
    p.responde(mio.id, 30, p.fauna.animales[0]!);
    expect(mio.energia).toBeLessThan(p.lleno(mio));
    for (const u of suya(p, 1)) Object.assign(u, { descansa: 0, energia: p.lleno(u), x: casa.x + radioDe("principal") + 2, z: casa.z });
    for (const u of suya(p)) u.descansa = 9999;
    p.mandar(r, suya(p, 1).map((u) => u.id), { id: casa.id });
    p.avanza(20);
    expect(casa.solidez).toBeLessThan(lleno[2]);
  });
  it("las trampas de la pausa: ver todo el mapa, recursos sin límite y todo ultrarrápido, solo para quien las activa", () => {
    const p = dos();
    const [b, r] = p.bandos as [typeof p.bandos[0], typeof p.bandos[0]];
    p.trampa(b, "vision", true);
    p.avanza(1);
    expect(p.niebla.ve(b.id, r.x, r.z)).toBe(true);
    expect(p.niebla.ve(r.id, b.x, b.z)).toBe(false);
    expect(p.niebla.recuerdos[b.id]!.size).toBeGreaterThan(0);
    p.trampa(b, "vision", false);
    expect(p.niebla.ve(b.id, r.x, r.z)).toBe(false);
    expect(p.niebla.ve(b.id, b.x, b.z)).toBe(true);
    p.trampa(b, "recursos", true);
    p.avanza(0.1);
    expect(b.recursos.energia).toBeGreaterThanOrEqual(PARTIDA.trampas.recursos);
    expect(r.recursos.energia).toBeLessThan(1000);
    // Conocimiento too (Berón 2026-12-27 12:11: «de ese modo puedo probar cualquier unidad fácilmente»), with its marks told.
    expect(b.recursos.conocimiento).toBeGreaterThanOrEqual(SABER_TOTAL);
    expect(p.sucesos.filter((s) => s.tipo === "desbloquea" && s.bando === 0)).toHaveLength(MARCAS.length);
    expect(r.recursos.conocimiento).toBe(0);
    p.trampa(b, "prisa", true);
    p.construir(b, "biblioteca");
    p.construir(r, "gimnasio");
    // (whoever goes to build walks at the usual pace)
    for (const e of p.edificios.filter((x) => x.obra < 1)) Object.assign(p.obreros(e)[0]!, { x: e.x + radioDe(e.tipo) + 2, z: e.z });
    p.avanza(1);
    expect(p.edificios.find((e) => e.bando === 0 && e.tipo === "biblioteca")!.obra).toBe(1);
    expect(p.edificios.find((e) => e.bando === 1 && e.tipo === "gimnasio")!.obra).toBeLessThan(1);
    atendidos(p);
    p.investigar(b, "fundamentos");
    p.reclutar(b, 1, "adepto");
    p.mejorar(b);
    p.avanza(1.2);
    expect(b.investigadas).toEqual(["fundamentos"]);
    expect(suya(p).some((u) => u.profesion === "adepto")).toBe(true);
    expect(b.grado).toBe(2);
    p.trampa(b, "recursos", false);
    const energia = b.recursos.energia;
    p.construir(b, "gimnasio");
    expect(b.recursos.energia).toBeLessThan(energia);
  });
  it("los jefes finales solo juegan si todos los santuarios tienen el suyo; salen del edificio maestro y el primero solo cuesta su población", () => {
    expect(dos().puedeUnirse(dos().bandos[0]!, 5)).toEqual({ ok: false, motivo: "jefe" });
    const p = dos([false, false], true);
    const b = p.bandos[0]!;
    // The grimoire's hall is a room of the main building: a research, not a building.
    expect(dos().puedeInvestigar(dos().bandos[0]!, "grimorio")).toEqual({ ok: false, motivo: "jefe" });
    expect(p.puedeUnirse(b, 5)).toEqual({ ok: false, motivo: "investigacion" });
    expect(p.investigar(b, "grimorio")).toEqual({ ok: true });
    p.avanza(investigacion("grimorio")!.s + 1);
    const energia = b.recursos.energia;
    expect(p.reclutar(b, 5, "guerrero")).toEqual({ ok: true });
    expect(b.recursos.energia).toBe(energia);
    p.avanza(PARTIDA.reclutaS[5]! + 1);
    const jefe = suya(p).find((u) => u.secundario)!;
    expect(jefe.nivel).toBe(1);
    expect(Math.hypot(jefe.x - b.x, jefe.z - b.z)).toBeLessThan(radioDe("principal") + 6);
  });
  it("cada santuario lleva a sus dos Wendigos: se elige a cuál llamar y, sin elegir, viene de quien menos hay", () => {
    const p = dos([false, false], true);
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.investigadas.push("grimorio");
    expect(p.puedeUnirse(b, 5, "guerrero", 2)).toEqual({ ok: false, motivo: "jefe" });
    expect(p.reclutar(b, 5, "guerrero", 1)).toEqual({ ok: true });
    expect(p.reclutar(b, 5, "guerrero")).toEqual({ ok: true });
    expect(b.colas.map((c) => c.jefe)).toEqual([1, 0]);
    p.sucesos = [];
    p.avanza(PARTIDA.reclutaS[5]! * 2 + 1);
    expect(suya(p).filter((u) => u.secundario).map((u) => u.jefe)).toEqual([1, 0]);
    expect(p.sucesos.flatMap((s) => (s.tipo === "llega" && s.nivel === 5 ? [s.jefe] : []))).toEqual([1, 0]);
    // Nobody of the first levels carries one.
    for (const u of suya(p).filter((x) => x.nivel < 3 && !x.secundario)) expect(u.jefe).toBeUndefined();
  });
  it("solo uno de cada Wendigo (Berón 2026-12-27 22:44): en camino o en el campo, no se llama al mismo otra vez; si se va, sí", () => {
    const p = dos([false, false], true);
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.investigadas.push("grimorio");
    expect(p.reclutar(b, 5, "guerrero", 0)).toEqual({ ok: true });
    // On its way: not again.
    expect(p.puedeUnirse(b, 5, "guerrero", 0)).toEqual({ ok: false, motivo: "tope" });
    expect(p.reclutar(b, 5, "guerrero", 0)).toEqual({ ok: false, motivo: "tope" });
    expect(p.puedeUnirse(b, 5, "guerrero", 1)).toEqual({ ok: true });
    expect(p.reclutar(b, 5, "guerrero")).toEqual({ ok: true });
    expect(b.colas.map((c) => c.jefe)).toEqual([0, 1]);
    // Both called: nobody else, chosen or not.
    for (const j of [undefined, 0, 1]) expect(p.puedeUnirse(b, 5, "guerrero", j), `${j}`).toEqual({ ok: false, motivo: "tope" });
    const antes = { ...b.recursos };
    expect(p.reclutar(b, 5, "guerrero")).toEqual({ ok: false, motivo: "tope" });
    expect(b.recursos).toEqual(antes);
    p.avanza(PARTIDA.reclutaS[5]! * 2 + 1);
    expect(suya(p).filter((u) => u.secundario).map((u) => u.jefe)).toEqual([0, 1]);
    expect(p.puedeUnirse(b, 5, "guerrero", 1)).toEqual({ ok: false, motivo: "tope" });
    // Resting at home it is still its side's; sent away, its place is free again.
    const ella = suya(p).find((u) => u.secundario && u.jefe === 1)!;
    p.despide(b, ella.id);
    expect(p.puedeUnirse(b, 5, "guerrero", 1)).toEqual({ ok: true });
    expect(p.puedeUnirse(b, 5, "guerrero", 0)).toEqual({ ok: false, motivo: "tope" });
    // The hero that reaches their level is not one of them.
    expect(p.cuantos(b, 5, 0)).toBe(1);
  });
  it("un punto clave en tierra del Polo es del Comandante Solar: a quien construye a su lado le trae energía además de agua", () => {
    const con = (...santuarios: string[]) => new Partida({ bandos: santuarios.map((santuario) => ({ nombre: "", santuario, ia: false })), conJefes: false });
    const solar = traeClave("polo-dragon");
    const deAgua = { agua: COMANDANTE.agua, energia: 0 };
    const p = con("sabana", "polo-dragon");
    const b = p.bandos[0]!;
    rica(p);
    const de = (santuario: string) => p.terreno.puntos.findIndex((q, k) => k > 0 && p.santuarioClave(q.x, q.z) === santuario);
    const toma = (punto: number) => {
      const q = p.terreno.puntos[punto]!;
      p.niebla.despeja(b.id);
      const sitio = p.libres(b).find((i) => i >= PRIMER_SOLAR_PUNTO + punto * COMANDANTE.solares)!;
      expect(Math.hypot(p.solar(b, sitio).x - q.x, p.solar(b, sitio).z - q.z)).toBeCloseTo(COMANDANTE.solaresM);
      expect(p.construir(b, "campos", sitio)).toEqual({ ok: true });
      p.avanza(40);
    };
    expect(p.traen(b)).toEqual({ agua: 0, energia: 0 });
    const antes = p.gana(b).energia;
    // In its own land, of the Sabana: BIO-001's, water alone.
    toma(de("sabana"));
    expect(p.traen(b)).toEqual(deAgua);
    // In the Pole's land: the Solar one's, for whoever holds it.
    const sin = ingreso(p.comoBando(b), COMANDANTE.agua).energia;
    toma(de("polo-dragon"));
    expect(p.traen(b)).toEqual({ agua: COMANDANTE.agua + solar.agua, energia: solar.energia });
    // (the water it brings makes the other producers yield more too)
    expect(ingreso(p.comoBando(b), COMANDANTE.agua + solar.agua, solar.energia).energia - ingreso(p.comoBando(b), COMANDANTE.agua + solar.agua).energia).toBeCloseTo(solar.energia * manutencion(p.gente(b).usado));
    expect(ingreso(p.comoBando(b), COMANDANTE.agua + solar.agua, solar.energia).energia).toBeGreaterThan(sin);
    expect(p.gana(b).energia).toBeGreaterThan(antes);
    // The same for both whoever goes first: two key places in each one's land, and the centre, nobody's, of Water.
    for (const q of [p, con("polo-dragon", "sabana"), con("sabana", "polo-dragon", "sabana")]) {
      const traen = q.terreno.puntos.map((k) => q.traeEn(k.x, k.z));
      expect(traen[0]).toEqual(deAgua);
      expect(traen.filter((x) => x.energia > 0)).toHaveLength(2);
    }
    // With the Pole alone, all of them are the Solar one's.
    const polos = con("polo-dragon", "polo-dragon");
    for (const k of polos.terreno.puntos) expect(polos.traeEn(k.x, k.z)).toEqual(solar);
  });
  it("los mini del Comandante Solar dan energía por cada edificio que rondan, desde el principio y hasta su alcance", () => {
    const p = new Partida({ bandos: ["polo-dragon", "sabana"].map((santuario) => ({ nombre: "", santuario, ia: false })), conJefes: false });
    const b = p.bandos[0]!;
    const { rinde } = santuarioGuerra("polo-dragon")!.comandante!;
    // Its commander stands from the start (Berón 2026-12-28 04:53), and so do its minis.
    const otros = p.edificios.filter((e) => e.bando === 0 && e.tipo !== "comandante").length;
    expect(otros).toBe(PARTIDA.inicio.edificios.length);
    // Without it, none.
    expect(ingreso({ ...p.comoBando(b), edificios: p.comoBando(b).edificios.filter((t) => t !== "comandante") }).energia).toBeLessThan(ingreso(p.comoBando(b)).energia);
    // (against the same side with no minis: its water makes its other producers yield more too)
    const aOscuras = ingreso({ ...p.comoBando(b), solar: { ...rinde, energia: 0 } }).energia * PARTIDA.ritmo;
    expect(p.gana(b).energia - aOscuras).toBeCloseTo(otros * rinde.energia * PARTIDA.ritmo);
    // Past its reach, no more.
    const lleno = { ...p.comoBando(b), edificios: ["comandante", ...Array<string>(rinde.hasta + 4).fill("hospital")], pasos: [], tropas: {} };
    expect(ingreso(lleno).energia).toBe(rinde.hasta * rinde.energia);
    // With people of the other side's sanctuary, none: theirs is of water.
    expect(p.comoBando(p.bandos[1]!).solar).toBeUndefined();
  });
  it("las fresas del Comandante Solar alimentan a su santuario mientras está en pie, sin agua de por medio", () => {
    const p = new Partida({ bandos: ["polo-dragon", "sabana"].map((santuario) => ({ nombre: "", santuario, ia: false })), conJefes: false });
    const [polo, sabana] = p.bandos.map((b) => p.comoBando(b)) as [ReturnType<Partida["comoBando"]>, ReturnType<Partida["comoBando"]>];
    const { alimentos } = santuarioGuerra("polo-dragon")!.comandante!.rinde;
    const solo = { ...polo, edificios: ["comandante"], pasos: [], tropas: {} };
    expect(ingreso(solo).alimentos).toBe(alimentos);
    expect(ingreso({ ...solo, edificios: ["hospital"] }).alimentos).toBe(0);
    // A side whose colossal is of water gets none.
    expect(ingreso({ ...sabana, edificios: ["comandante"], pasos: [], tropas: {} }).alimentos).toBe(0);
  });
  it("las insignias y el guardián nacen del Comandante del Agua colosal, que además da agua y se defiende", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.vencidos.push("quimera-sabana", "abominacion-sabana");
    const arbol = p.edificios.find((e) => e.bando === 0 && e.tipo === "comandante")!;
    expect(arbol.obra).toBe(1);
    const suyos = p.comoBando(b).edificios;
    expect(agua(suyos).oferta).toBeGreaterThan(agua(suyos.filter((t) => t !== "comandante")).oferta);
    expect(PARTIDA.defensas.comandante).toBeDefined();
    expect(p.reclutar(b, 3, "guerrero")).toEqual({ ok: true });
    expect(p.reclutar(b, 4, "guerrero")).toEqual({ ok: true });
    p.avanza(PARTIDA.reclutaS[3]! + PARTIDA.reclutaS[4]! + 1);
    for (const n of [3, 4]) {
      const u = suya(p).find((x) => x.nivel === n)!;
      expect(Math.hypot(u.x - arbol.x, u.z - arbol.z), `${n}`).toBeLessThan(radioDe("comandante") + 6);
    }
  });
  it("seis insignias por santuario (Berón 2026-12-27): se elige cuál nace del colosal y, sin elegir, de la que menos hay", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.vencidos.push("quimera-sabana", "abominacion-sabana");
    expect(p.puedeUnirse(b, 3, "guerrero", 6)).toEqual({ ok: false, motivo: "jefe" });
    expect(p.reclutar(b, 3, "guerrero", 2)).toEqual({ ok: true });
    // Only one of each insignia (Berón 2026-12-27 22:44): that one is on its way.
    expect(p.puedeUnirse(b, 3, "guerrero", 2)).toEqual({ ok: false, motivo: "tope" });
    expect(p.reclutar(b, 3, "guerrero", 2)).toEqual({ ok: false, motivo: "tope" });
    for (let i = 0; i < 2; i++) expect(p.reclutar(b, 3, "guerrero")).toEqual({ ok: true });
    expect(b.colas.map((c) => c.jefe)).toEqual([2, 0, 1]);
    p.sucesos = [];
    p.avanza(PARTIDA.reclutaS[3]! * 3 + 1);
    expect(suya(p).filter((u) => u.nivel === 3).map((u) => u.jefe)).toEqual([2, 0, 1]);
    expect(p.sucesos.flatMap((s) => (s.tipo === "llega" && s.nivel === 3 ? [s.jefe] : []))).toEqual([2, 0, 1]);
  });
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("el rival de %s llama a sus seis insignias, no siempre empezando por la primera (Berón 2026-12-27: «solo se generaba pangolín»)", (santuario) => {
    const bandos = [santuario === "sabana" ? "polo-dragon" : "sabana", santuario];
    const p = new Partida({ bandos: bandos.map((x) => ({ nombre: x, santuario: x, ia: true })), conJefes: conJefes(bandos), nacidos: true });
    const r = new Rival(p, p.bandos[1]!, 3);
    // (With everyone of Nevaeh's born and no titan: this is about whom it calls, not about how it fares.)
    // The other side only holds out. (Stronger from its duels, it beats the abomination sooner and its guardians come among them.)
    p.trampa(p.bandos[0]!, "invencible", true);
    const salen: number[] = [];
    while (p.tiempo < 1900 && p.ganador === undefined && new Set(salen).size < 6) {
      p.avanza(0.5);
      r.piensa();
      for (const s of p.sucesos.splice(0)) if (s.tipo === "llega" && s.nivel === 3 && s.bando === 1) salen.push(s.jefe!);
    }
    expect(salen[0]).toBe(4);
    expect(new Set(salen).size).toBe(6);
  }, 60_000);
  it("solo una de cada insignia (Berón 2026-12-27 22:44): con las seis, el colosal no da más", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.vencidos.push("quimera-sabana", "abominacion-sabana");
    // Six of them are more than its first houses hold.
    for (let i = 0; i < 2; i++) expect(p.construir(b, "residencias")).toEqual({ ok: true });
    p.avanza(60);
    for (let i = 0; i < 6; i++) {
      expect(p.reclutar(b, 3, "guerrero"), `${i}`).toEqual({ ok: true });
      p.avanza(PARTIDA.reclutaS[3]! + 1);
      rica(p);
    }
    expect(suya(p).filter((u) => u.nivel === 3).map((u) => u.jefe).sort()).toEqual([0, 1, 2, 3, 4, 5]);
    for (const j of [undefined, 0, 3, 5]) expect(p.puedeUnirse(b, 3, "guerrero", j), `${j}`).toEqual({ ok: false, motivo: "tope" });
    expect(p.reclutar(b, 3, "guerrero")).toEqual({ ok: false, motivo: "tope" });
    // One goes home for good: only its place is free.
    p.despide(b, suya(p).find((u) => u.nivel === 3 && u.jefe === 4)!.id);
    expect(p.puedeUnirse(b, 3, "guerrero", 4)).toEqual({ ok: true });
    expect(p.puedeUnirse(b, 3, "guerrero", 0)).toEqual({ ok: false, motivo: "tope" });
    expect(p.jefeQueFalta(b, 3)).toBe(4);
  });
  it("de las que menos hay, la primera desde donde se le diga", () => {
    const p = dos();
    expect([0, 4, 5].map((d) => p.jefeQueFalta(p.bandos[0]!, 3, d))).toEqual([0, 4, 5]);
  });
  it("nadie se hace daño: a cero de energía se rinde, descansa en casa y vuelve entero", () => {
    const p = dos();
    const a = suya(p, 0).find((u) => u.profesion === "guerrero")!;
    const c = suya(p, 1).find((u) => u.profesion === "explorador")!;
    quedaSolo(p, a);
    quedaSolo(p, c);
    Object.assign(a, { x: 0, z: 32 });
    Object.assign(c, { x: 1.5, z: 32 });
    p.mandar(p.bandos[0]!, [a.id], { id: c.id });
    for (let i = 0; i < 300 && c.descansa === 0; i++) p.avanza(0.1);
    expect(c.descansa).toBeGreaterThan(0);
    expect(Math.hypot(c.x - p.bandos[1]!.x, c.z - p.bandos[1]!.z)).toBeLessThan(80);
    p.avanza(22);
    expect(c.descansa).toBe(0);
    expect(c.energia).toBe(nivel(1).energia);
    expect(p.unidades).toContain(c);
  });
  it("quien nace en el 3 o más golpea en área: lo siente también quien está junto al blanco; quien nace por debajo, solo el blanco, aunque suba al 8 (Berón 2026-12-27 y 2027-01-01)", () => {
    const junto = (clase: Nivel, n: Nivel) => {
      const p = dos();
      const a = suya(p, 0).find((u) => u.profesion === "guerrero")!;
      const [c, d, lejos] = suya(p, 1);
      for (const u of p.unidades) if (![a, c, d, lejos].includes(u)) u.descansa = 9999;
      Object.assign(a, { clase, nivel: n, energia: 1e5, calma: 0, x: 0, z: 32 });
      // They only stand there.
      Object.assign(c!, { energia: 1e4, calma: 0, x: 1.5, z: 32, callada: 1e9 });
      Object.assign(d!, { energia: 1e4, calma: 0, x: 4, z: 34, callada: 1e9 });
      Object.assign(lejos!, { energia: 1e4, calma: 0, x: 30, z: 32, callada: 1e9 });
      p.mandar(p.bandos[0]!, [a.id], { id: c!.id });
      // Until its first blow, and not one more.
      const suyo = () => p.sucesos.find((x) => x.tipo === "hechizo" && x.bando === 0);
      for (let i = 0; i < 40 && !suyo(); i++) p.avanza(PARTIDA.pasoS);
      const s = suyo();
      // Whichever of the two it took on, the other stands beside it.
      const [vecino, blanco] = [1e4 - c!.energia, 1e4 - d!.energia].sort((x, y) => x - y);
      return { blanco: blanco!, vecino: vecino!, lejos: 1e4 - lejos!.energia, radio: s?.tipo === "hechizo" ? s.radio : undefined };
    };
    for (const [clase, n] of [[1, 3], [2, 8]] as const) {
      expect(junto(clase, n), `${clase}`).toMatchObject({ vecino: 0, lejos: 0, radio: undefined });
      expect(junto(clase, n).blanco).toBeGreaterThan(0);
    }
    for (const n of [3, 4, 5] as const) {
      const r = junto(n, n);
      expect(r.radio, `${n}`).toBe(radioNatal({ clase: n, nivel: n }, "impacto"));
      // The one beside feels a share of it; the one beyond its reach, nothing.
      expect(r.vecino, `${n}`).toBeGreaterThan(0);
      expect(r.vecino, `${n}`).toBeLessThan(r.blanco);
      expect(r.lejos).toBe(0);
    }
  });
  it("en el medio ajeno se construye dentro de una burbuja: de aire bajo el agua, de agua en la superficie; en el propio, sin ella, y cuesta lo mismo (Berón 2026-12-27)", () => {
    const p = new Partida({ bandos: ["fondo", "sabana"].map((santuario) => ({ nombre: santuario, santuario, ia: false })), conJefes: false });
    const [mar, tierra] = p.bandos as [BandoGuerra, BandoGuerra];
    for (const e of p.edificios) expect(p.burbuja(e), e.tipo).toBeUndefined();
    const en = (lado: number | undefined) => PRIMER_SOLAR_PUNTO + p.terreno.puntos.findIndex((_, k) => p.terreno.ladoPunto(k) === lado) * COMANDANTE.solares;
    p.niebla.despeja(0);
    p.niebla.despeja(1);
    const alza = (b: BandoGuerra, solar: number) => {
      const { energia, biomasa } = Object.assign(b.recursos, { biomasa: 1e4, materiaTecnica: 1e4, energia: 1e4 });
      expect(p.construir(b, "campos", solar)).toEqual({ ok: true });
      return { e: p.edificios.at(-1)!, gasta: [energia - b.recursos.energia, biomasa - b.recursos.biomasa] };
    };
    const [enTierra, enCasa] = [alza(mar, en(1)), alza(mar, en(0))];
    expect([p.burbuja(enTierra.e), p.burbuja(enCasa.e)]).toEqual(["agua", undefined]);
    expect(enTierra.gasta).toEqual(enCasa.gasta);
    // (each plot, one building: the next one's)
    expect(p.burbuja(alza(tierra, en(0) + 1).e)).toBe("aire");
    expect(p.burbuja(alza(tierra, en(1) + 1).e)).toBeUndefined();
    // The middle is dry: there it is those of the water who need one.
    expect(p.burbuja(alza(mar, en(undefined)).e)).toBe("agua");
    expect(p.burbuja(alza(tierra, en(undefined) + 1).e)).toBeUndefined();
  });
  it("los del subterráneo se agarran a su roca en casa, flotan en la superficie y van en burbuja en el mar; dentro de su tierra nadie la necesita (Berón 2026-12-28)", () => {
    const en = (otro: string) => {
      const p = new Partida({ bandos: ["oasis", otro].map((santuario) => ({ nombre: santuario, santuario, ia: false })), conJefes: false });
      const suelo = (lado: number) => p.solar(p.bandos[0]!, PRIMER_SOLAR_PUNTO + p.terreno.puntos.findIndex((_, k) => p.terreno.ladoPunto(k) === lado) * COMANDANTE.solares);
      const de = (bando: number, lado: number) => {
        const e = { bando, ...suelo(lado) };
        return { agarra: p.agarra(e), flota: p.flota(e) > 0, burbuja: p.burbuja(e) };
      };
      for (const e of p.edificios.filter((x) => x.bando === 0)) expect([p.agarra(e), p.flota(e)], e.tipo).toEqual([true, 0]);
      return { casa: de(0, 0), fuera: de(0, 1), visita: de(1, 0) };
    };
    const casa = { agarra: true, flota: false, burbuja: undefined };
    const nada = { agarra: false, flota: false, burbuja: undefined };
    expect(en("sabana")).toEqual({ casa, fuera: { agarra: false, flota: true, burbuja: undefined }, visita: nada });
    expect(en("fondo")).toMatchObject({ casa, fuera: { agarra: false, burbuja: "aire" }, visita: { agarra: false, burbuja: "agua" } });
  });
  it("los edificios que flotan se atacan como los demás: los gasta también quien pelea cuerpo a cuerpo, y ocupan el mismo suelo (Berón 2026-12-27)", () => {
    const gasta = (santuario: string, profesion: "guerrero" | "adepto") => {
      const p = new Partida({ bandos: [{ nombre: "A", santuario: "sabana", ia: false }, { nombre: "B", santuario, ia: false }], conJefes: false });
      const u = suya(p)[0]!;
      quedaSolo(p, u);
      for (const o of suya(p, 1)) o.descansa = 9999;
      const e = p.edificios.find((q) => q.bando === 1 && q.tipo !== "principal")!;
      Object.assign(u, { profesion, x: e.x, z: e.z + radioDe(e.tipo) + 2 });
      p.avanza(0.6);
      p.mandar(p.bandos[0]!, [u.id], { id: e.id });
      const antes = e.solidez;
      p.avanza(6);
      return antes - e.solidez;
    };
    for (const profesion of ["guerrero", "adepto"] as const) {
      expect(gasta("reino", profesion), profesion).toBeGreaterThan(0);
      expect(gasta("reino", profesion), profesion).toBeCloseTo(gasta("sabana", profesion), 6);
    }
  });
  it("un golpe de área gasta también los edificios rivales que alcanza", () => {
    const p = dos();
    const a = suya(p, 0).find((u) => u.profesion === "guerrero")!;
    const c = suya(p, 1)[0]!;
    quedaSolo(p, a);
    quedaSolo(p, c);
    const e = p.edificios.find((x) => x.bando === 1 && x.tipo === "residencias")!;
    const fuera = radioDe(e.tipo) + 3;
    Object.assign(a, { clase: 4, nivel: 4, profesion: "guerrero", energia: 1e6, calma: 0, x: e.x + fuera + 2, z: e.z });
    Object.assign(c, { energia: 1e5, calma: 0, x: e.x + fuera, z: e.z });
    p.mandar(p.bandos[0]!, [a.id], { id: c.id });
    p.avanza(2);
    expect(e.solidez).toBeLessThan(solidezDe(e));
  });
  it("quien nace con la protección gasta sin golpear a los rivales que le rodean, y a nadie más lejos; quien sube al 8 sin ella, no (Berón 2027-01-01)", () => {
    for (const [clase, n, gasta] of [[1, 8, false], [4, 8, false], [5, 5, true]] as const) {
      const p = dos();
      const a = suya(p, 0).find((u) => u.profesion === "guerrero")!;
      const [c, d] = suya(p, 1);
      for (const u of p.unidades) if (![a, c, d].includes(u)) u.descansa = 9999;
      const radio = radioNatal({ clase: 5, nivel: 5 }, "proteccion");
      Object.assign(a, { clase, nivel: n, energia: 1e5, calma: 0, x: 0, z: 32, proximo: 1e9 });
      Object.assign(c!, { energia: 1e4, calma: 0, x: radio - 2, z: 32, orden: { tipo: "quieto" }, callada: 1e9 });
      Object.assign(d!, { energia: 1e4, calma: 0, x: -radio - 20, z: 32, callada: 1e9 });
      for (const u of [a, c!, d!]) expect(p.terreno.libre(u.x, u.z)).toBe(true);
      p.avanza(1.5);
      expect(1e4 - c!.energia > nivel(5).energia * PROTECCION_S, `${clase}`).toBe(gasta);
      expect(d!.energia).toBe(1e4);
    }
  });
  it("andan a donde se les manda rodeando los edificios, y ninguno acaba dentro de uno", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const us = suya(p).filter((u) => u.profesion === "guerrero" && u.plantilla === undefined);
    const a = { x: b.x, z: b.z + 24 };
    p.mandar(b, us.map((u) => u.id), a);
    p.avanza(25);
    for (const u of us) {
      expect(Math.hypot(u.x - a.x, u.z - a.z)).toBeLessThan(7);
      for (const e of p.edificios) expect(Math.hypot(u.x - e.x, u.z - e.z)).toBeGreaterThan(radioDe(e.tipo) - 0.5);
    }
  });
  it("con todos los solares levantados, una tropa de todos los tamaños cruza la base entre los edificios, sin atascarse ni pisar ninguno (Berón 2026-12-30)", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const { levantar, nace } = p as unknown as { levantar(b: unknown, tipo: string, solar: number, obra: number): void; nace(b: unknown, n: number, o: string, i: number, jefe?: number): UnidadGuerra };
    for (const i of p.libres(b).filter((i) => i < PRIMER_SOLAR_PUNTO)) levantar.call(p, b, "residencias", i, 1);
    for (const lado of [1, -1]) {
      const us = [...Array(6).fill(1), 2, 2, 3, 3, 5, 5].map((n, i) => Object.assign(nace.call(p, b, n, "guerrero", i, n > 2 ? i % 2 : undefined), { x: b.x - lado * 50 + (i % 4) * 2.5, z: b.z - 6 + Math.floor(i / 4) * 5 }));
      const a = p.terreno.pisable(b.x + lado * 48, b.z);
      p.mandar(b, us.map((u) => u.id), a);
      let falta = 0;
      for (; falta < 30 && us.some((u) => Math.hypot(u.x - a.x, u.z - a.z) > 16); falta++) {
        p.avanza(1);
        for (const u of us) for (const e of p.edificios) expect(Math.hypot(u.x - e.x, u.z - e.z)).toBeGreaterThan(radioDe(e.tipo));
      }
      expect(falta).toBeLessThan(30);
      for (const u of us) u.descansa = 9999;
    }
  });
  it("mandados a un edificio en obras, llegan a su lado y vuelven a trabajar; mandados a casa, dejan la pelea", () => {
    const p = dos();
    const b = p.bandos[0]!;
    p.construir(b, "biblioteca");
    const obra = p.edificios.at(-1)!;
    const us = suya(p).filter((u) => u.profesion === "guerrero").slice(0, 2);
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
  it("el ejército mandado a casa vuelve a su base y allí se queda, vivo y con su nivel (Berón 2026-12-30: «parece que han desaparecido»)", () => {
    const p = dos([false, false], true);
    const b = p.bandos[0]!;
    rica(p);
    b.grado = 3;
    b.investigadas.push(nivel(5).investigacion!);
    expect(p.reclutar(b, 5, "guerrero", 0)).toEqual({ ok: true });
    p.avanza(PARTIDA.reclutaS[5]! + 1);
    const us = suya(p).filter((u) => enCampo(u) && u.plantilla === undefined);
    const wendigo = us.find((u) => u.secundario)!;
    wendigo.nivel = 3;
    wendigo.secundario!.experiencia = 220;
    const antes = { ids: us.map((u) => u.id), gente: p.gente(b) };
    // Out on the field, a good way from the base, towards its middle.
    p.mandar(b, antes.ids, { x: b.x * 0.45, z: b.z * 0.45 });
    p.avanza(40);
    const lejos = (u: UnidadGuerra) => Math.hypot(u.x - b.x, u.z - b.z);
    for (const u of us) expect(lejos(u), u.profesion).toBeGreaterThan(PARTIDA.casaM);
    p.aCasa(b, antes.ids);
    p.avanza(90);
    expect(suya(p).filter((u) => enCampo(u) && u.plantilla === undefined).map((u) => u.id)).toEqual(antes.ids);
    expect(p.gente(b)).toEqual(antes.gente);
    for (const u of us) {
      expect(lejos(u), u.profesion).toBeLessThan(PARTIDA.casaM);
      expect([u.orden.tipo, u.descansa]).toEqual(["quieto", 0]);
      // In front of the building, as the camera sees it: behind it they would seem gone.
      expect(u.z, u.profesion).toBeGreaterThan(b.z);
    }
    expect([wendigo.nivel, wendigo.secundario!.experiencia]).toEqual([3, 220]);
    // And there they are, to be sent out again.
    p.mandar(b, [wendigo.id], { x: b.x * 0.45, z: b.z * 0.45 });
    p.avanza(40);
    expect(lejos(wendigo)).toBeGreaterThan(PARTIDA.casaM);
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
    const u = suya(p).find((x) => x.profesion === "guerrero")!;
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
    expect(c.energia).toBe(nivel(1).energia);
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
  const guerra = (n: number, ia: (i: number) => boolean, conJefes: boolean, hastaS: number, santuario = "sabana") => {
    const p = new Partida({ bandos: Array.from({ length: n }, (_, i) => ({ nombre: `${i}`, santuario, ia: ia(i) })), conJefes });
    const rs = p.bandos.filter((b) => b.ia).map((b) => new Rival(p, b));
    while (p.ganador === undefined && p.tiempo < hastaS) {
      p.avanza(0.5);
      rs.forEach((r) => r.piensa());
      p.sucesos = [];
    }
    return p;
  };
  it("lo que deja a medio levantar en un punto clave lo retoma su guardia", { timeout: 30000 }, () => {
    const p = dos([false, true]);
    const b = p.bandos[1]!;
    const r = new Rival(p, b);
    const lejos = () => p.edificios.find((e) => e.bando === 1 && e.obra < 1 && Math.hypot(e.x - b.x, e.z - b.z) > PARTIDA.casaM * 1.5 && p.manos(e) > 0);
    while (!lejos() && p.tiempo < 500) p.avanza(0.5), r.piensa();
    const e = lejos()!;
    expect(e).toBeDefined();
    // Called away from it.
    for (const u of p.obreros(e)) u.orden = { tipo: "quieto" };
    for (let t = 0; t < 120 && e.obra < 1; t += 0.5) p.avanza(0.5), r.piensa();
    expect(e.obra).toBe(1);
  });
  it("su plan son edificios que existen, y solo repite los que se pueden repetir", () => {
    expect(planValido()).toBe(true);
    // Its cores stand from the start: it builds none (Berón 2026-12-28 04:53), and its plan climbs to the tier its colossal's insignias ask for.
    for (const t of RIVAL.plan as readonly string[]) expect(esNucleo(t), t).toBe(false);
    expect(RIVAL.plan).toContain("grado:3");
    for (const t of new Set(["biblioteca", "convivencia", "comandante", "gimnasio"])) expect(REPETIBLES.has(t)).toBe(false);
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
    // (Four of them: between two or three it may be over before anyone gets that far, now that each producer asks for
    // people inside and the third tier comes later.)
    // (In the Pole, whose easy groups are few: there it comes soonest.)
    const q = guerra(4, () => true, true, 1000, "polo-dragon");
    expect(Math.max(...q.bandos.map((b) => b.grado))).toBe(3);
  }, 120_000); // ~18 s here, over 30 s on the CI runner
});
