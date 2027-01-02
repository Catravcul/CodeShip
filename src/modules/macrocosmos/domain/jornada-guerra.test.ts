import { describe, expect, it } from "vitest";
import { JORNADA_GUERRA } from "../data/jornada-guerra";
import { PARTIDA } from "../data/partida";
import { bloqueDe, cargaDe, guardiasFuera } from "./jornada-guerra";
import { enCampo, Partida, radioDe, type UnidadGuerra } from "./partida";

const dos = (): Partida => new Partida({ conJefes: true, bandos: [{ nombre: "Sabana", santuario: "sabana", ia: false }, { nombre: "Polo", santuario: "polo-dragon", ia: false }] });
const mios = (p: Partida): UnidadGuerra[] => p.unidades.filter((u) => u.bando === 0 && enCampo(u) && u.plantilla === undefined);
const lejos = (u: { x: number; z: number }, q: { x: number; z: number }): number => Math.hypot(u.x - q.x, u.z - q.z);
/** Runs that long, looking twice a second. */
const mira = (p: Partida, s: number, f: () => void): void => {
  for (let t = 0; t < s; t += 0.5) p.avanza(0.5), f();
};

describe("la jornada de los residentes en la guerra (Berón 2026-12-31)", () => {
  it("la hora dice qué toca: tareas, estudio y, en el tiempo libre, comer, pasarla bien y casa", () => {
    expect([bloqueDe("trabajo", 0), bloqueDe("alerta", 5), bloqueDe("estudio", 0), bloqueDe("libre", 0), bloqueDe("libre", 3), bloqueDe("libre", 9)]).toEqual(["tareas", "tareas", "estudio", "comida", "libre", "casa"]);
    expect([0, 2, 3, 6, 30].map(guardiasFuera)).toEqual([0, 0, 1, 2, 2]);
  });
  it("sin órdenes van de un sitio a otro de su base, y comen en el Centro de alimentación", () => {
    const p = dos();
    const campos = p.edificios.find((e) => e.bando === 0 && e.tipo === "campos")!;
    const us = mios(p);
    const antes = us.map((u) => ({ x: u.x, z: u.z }));
    const movidos = new Set<number>();
    const comen = new Set<number>();
    // (A day and a half: each one eats once in theirs, and no two at the same hour.)
    mira(p, 300, () => us.forEach((u, i) => {
      if (lejos(u, antes[i]!) > 15) movidos.add(u.id);
      if (u.quehacer?.ahi && u.quehacer.bloque === "comida" && lejos(u, campos) < radioDe("campos") + 8) comen.add(u.id);
    }));
    expect([movidos.size, comen.size]).toEqual([us.length, us.length]);
    // They are still free for anything: nothing holds them.
    for (const u of us) expect(u.orden.tipo).toBe("quieto");
  });
  it("un guardia lleva comida a los animales de su tierra y vuelve; los demás se quedan en la base", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const guerreros = mios(p).filter((u) => u.profesion === "guerrero");
    for (const u of guerreros) p.ponRol(b, [u.id], "guerrero");
    let llegan = 0;
    let masFuera = 0;
    const fueron = new Set<UnidadGuerra>();
    mira(p, 400, () => {
      masFuera = Math.max(masFuera, guerreros.filter((u) => lejos(u, b) > 90).length);
      for (const u of guerreros) if (u.quehacer?.paso.en === "manada") {
        expect(cargaDe(u)).toBe("comida");
        if (u.quehacer.ahi && p.fauna.animales.some((a) => lejos(a, u) < 25)) llegan++, fueron.add(u);
      }
    });
    expect(llegan).toBeGreaterThan(0);
    expect(masFuera).toBe(1);
    mira(p, 60, () => { for (const u of fueron) if (lejos(u, b) < PARTIDA.casaM) fueron.delete(u); });
    expect(fueron.size).toBe(0);
  });
  it("el médico lleva su botiquín a quien está más cansado", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [medico, otro] = mios(p);
    p.ponRol(b, [medico!.id], "medico");
    let visto = false;
    mira(p, 180, () => {
      Object.assign(otro!, { energia: 40, x: b.x + 20, z: b.z + 15, quehacer: undefined, ocio: 0 });
      const q = medico!.quehacer;
      if (q?.paso.en === "herido" && q.ahi && lejos(medico!, otro!) < 12) visto = cargaDe(medico!) === "botiquin";
    });
    expect(visto).toBe(true);
  });
  it("quien construye va a por material y lo coloca en la obra, y sigue contando como manos", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const almacenes = p.edificios.filter((e) => e.bando === 0 && (e.tipo === "taller" || e.tipo === "principal"));
    const [u] = mios(p);
    p.construir(b, "biblioteca", undefined, [u!.id]);
    const obra = p.edificios.at(-1)!;
    // A long work, to see more than one trip.
    obra.dureza = 4;
    const visto = new Set<string>();
    mira(p, 30, () => {
      if (obra.obra >= 1 || !u!.acarreo) return;
      visto.add(u!.acarreo);
      // On its way with the first load it does not work yet; from then on, each trip is part of the work.
      expect(p.manos(obra)).toBe(u!.tanda === -1 ? 0 : 1);
      if (u!.tanda !== -1) visto.add("otra");
      if (u!.acarreo === "vuelta" && almacenes.some((e) => lejos(u!, e) < radioDe(e.tipo) + 9)) visto.add("almacen");
    });
    expect(visto).toEqual(new Set(["ida", "vuelta", "almacen", "otra"]));
    for (let i = 0; i < 500 && obra.obra < 1; i++) p.avanza(1);
    expect(obra.obra).toBe(1);
    p.avanza(0.2);
    expect(u!.acarreo).toBeUndefined();
  });
  it("el médico sigue a su paciente, que no para", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [medico, otro] = mios(p);
    p.ponRol(b, [medico!.id], "medico");
    let junto = 0;
    mira(p, 180, () => {
      otro!.energia = Math.min(otro!.energia, 100);
      const q = medico!.quehacer;
      if (q?.paciente === otro!.id && q.ahi && lejos(medico!, otro!) < 14) junto++;
    });
    expect(junto).toBeGreaterThan(5);
  });
  it("sin Centro de alimentación siguen descansando, y sin manadas en casa nadie se queda recogiendo comida", () => {
    const p = dos();
    p.edificios.splice(p.edificios.findIndex((e) => e.bando === 0 && e.tipo === "campos"), 1);
    for (const m of p.fauna.manadas) m.rivales.add(-999);
    const us = mios(p);
    const visto = new Set<string>();
    let seguidas = 0;
    let mas = 0;
    mira(p, 250, () => {
      us.forEach((u) => u.quehacer && visto.add(u.quehacer.bloque));
      seguidas = us.some((u) => u.quehacer?.paso.dice.startsWith("recoge comida")) ? seguidas + 0.5 : 0;
      mas = Math.max(mas, seguidas);
    });
    expect(visto).toEqual(new Set(["tareas", "estudio", "libre", "casa"]));
    expect(mas).toBeLessThan(30);
  });
  it("pasar a otra obra en mitad de un viaje no cuenta como manos allí hasta llegar", () => {
    const p = dos();
    const b = p.bandos[0]!;
    for (const k of ["energia", "biomasa", "materiaTecnica", "alimentos"] as const) b.recursos[k] = 9999;
    const [u, otro] = mios(p);
    p.construir(b, "biblioteca", undefined, [u!.id]);
    const una = p.edificios.at(-1)!;
    una.dureza = 7;
    for (let i = 0; i < 600 && !(u!.acarreo && u!.tanda !== -1); i++) p.avanza(0.1);
    expect(u!.acarreo).toBeDefined();
    p.construir(b, "residencias", p.libres(b).at(-1), [otro!.id]);
    const otra = p.edificios.at(-1)!;
    p.mandar(b, [otro!.id], { x: b.x, z: b.z + 20 });
    p.mandar(b, [u!.id], { id: otra.id });
    p.avanza(0.1);
    expect(p.manos(otra)).toBe(0);
  });
  it("mandado a un sitio de la base se queda allí una jornada entera, y luego vuelve a la suya", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [u] = mios(p);
    p.mandar(b, [u!.id], { x: b.x + 25, z: b.z + 8 });
    p.avanza(15);
    const aqui = { x: u!.x, z: u!.z };
    p.avanza(JORNADA_GUERRA.firmeS - 25);
    expect(lejos(u!, aqui)).toBeLessThan(4);
    p.avanza(40);
    expect(u!.quehacer).toBeDefined();
  });
  it("mandado lejos de casa no se va por su cuenta, y una orden corta la jornada", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const [u] = mios(p);
    mira(p, 10, () => {});
    expect(u!.quehacer).toBeDefined();
    p.mandar(b, [u!.id], { x: b.x * 0.4, z: b.z * 0.4 });
    p.avanza(0.1);
    expect(u!.quehacer).toBeUndefined();
    p.avanza(200);
    expect(lejos(u!, b)).toBeGreaterThan(PARTIDA.casaM);
  });
  it("con un ataque a la base dejan la jornada", () => {
    const p = dos();
    const us = mios(p);
    p.avanza(10);
    expect(us.some((u) => u.quehacer)).toBe(true);
    const b = p.bandos[0]!;
    const casa = p.edificios.find((e) => e.bando === 0 && e.tipo === "principal")!;
    const [r] = p.unidades.filter((o) => o.bando === 1 && enCampo(o));
    Object.assign(r!, { x: b.x, z: b.z - 13, energia: 1e9, orden: { tipo: "atacar", a: casa.id } });
    Object.assign(us[0]!, { x: b.x + 6, z: b.z - 16 });
    p.avanza(3);
    for (const u of us) expect(u.rival !== undefined || !u.quehacer).toBe(true);
    expect(us.some((u) => u.rival !== undefined)).toBe(true);
  });
});
