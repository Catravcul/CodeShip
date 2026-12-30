import { describe, expect, it } from "vitest";
import { EDIFICIOS, GASTABLES, HEROES, NIVELES, OFICIOS_DE_CAMPO, PROFESIONES, RECURSOS, SIN_NIVEL, casaDe, combateDe, edificio, nivel, nombreMaestro, type Nivel } from "../data/ejercito";
import { INVESTIGACIONES, SABER_TOTAL, investigacion, investigacionesDe } from "../data/investigaciones";
import { MARCAS, agua, ampliacion, ataque, aura, auraEn, energiaDe, impacto, inclinacion, inclinar, coste, desgaste, ingreso, manutencion, mejora, poblacion, puedeInvestigar, puedeReclutar, reconstruccion, reparacion, reposo, saberNivel, soplo, type Bando } from "./ejercito";

const mucho = { biomasa: 5000, materiaTecnica: 5000, energia: 5000, alimentos: 5000, conocimiento: 5000 };
const base: Bando = { recursos: mucho, grado: 1, edificios: ["principal", "residencias", "residencias", "gimnasio"], tropas: {} };

describe("macrocosmos: el ejército (Berón 2026-12-17 21:03)", () => {
  it("el daño va con el nivel (Berón 2026-12-27): golpe directo hasta el 3, de área desde el 4, y un aura que gasta a quien rodea al 5 y al 6", () => {
    expect([1, 2, 3].map((n) => impacto(n as Nivel))).toEqual([0, 0, 0]);
    for (const n of [4, 5, 6] as const) expect(impacto(n)).toBeGreaterThan(0);
    for (const n of [1, 2, 3, 4] as const) expect(aura(n, 600)).toBeUndefined();
    const cinco = aura(5, 600)!;
    const seis = aura(6, 600)!;
    // Round a final boss, the same for all within its few metres; the hero at 6 reaches a third of the field across.
    expect(cinco.radioM).toBeLessThan(20);
    expect(auraEn(cinco, 0)).toBe(auraEn(cinco, cinco.radioM - 0.1));
    expect(auraEn(cinco, cinco.radioM + 0.1)).toBe(0);
    expect(seis.radioM).toBeCloseTo(400);
    expect(auraEn(seis, 10)).toBeGreaterThan(auraEn(seis, 300));
    expect(auraEn(seis, 400)).toBe(0);
    expect(auraEn(seis, 0)).toBeGreaterThan(auraEn(cinco, 0));
  });
  it("ocho niveles por poder (Berón 2026-12-26, 12-27 y 12-30): iniciados, maestros, insignias, guardianes, jefes finales y el héroe pleno; la Magnate, sin nivel", () => {
    expect(NIVELES.map((n) => n.nivel)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    for (const n of NIVELES) expect(n.edificio === undefined || EDIFICIOS.some((e) => e.id === n.edificio), n.nombre).toBe(true);
    // Power in times the most powerful normal animal, as powers of ten: a normal human (none), ×1, ×1000, ×1 000 000,
    // ×1 sexdecillion (10^96, long scale) and that to the eighth (10^768: beyond what a number holds).
    expect(NIVELES.map((n) => n.poder10)).toEqual([undefined, 0, 3, 6, 96, 96 * 8, 96 * 64, 96 * 512]);
    // Nobody is recruited at level 6: the hero grows into it.
    expect(NIVELES[5]!.edificio).toBeUndefined();
    expect(puedeReclutar({ recursos: { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4, conocimiento: 9e4 }, grado: 3, edificios: EDIFICIOS.map((e) => e.id), tropas: {}, investigadas: ["grimorio"] }, 6)).toEqual({ ok: false, motivo: "edificio" });
    expect(SIN_NIVEL.find((p) => p.id === "nevaeh")!.poder).toBe(Infinity);
    // Each level lasts longer in the match than the one below.
    for (let i = 1; i < 8; i++) expect(NIVELES[i]!.energia).toBeGreaterThan(NIVELES[i - 1]!.energia);
    // One of each insignia (six), of each guardian (two) and of each Wendigo (two): Berón 2026-12-27 22:44.
    expect(NIVELES.map((n) => n.tope)).toEqual([undefined, undefined, 6, 2, 2, undefined, undefined, undefined]);
    expect(HEROES.lista[0]).toMatchObject({ id: "wendigo", altoM: 3 });
  });
  it("la manutención recorta el ingreso cuanto más sustento usa el ejército", () => {
    expect(manutencion(30)).toBe(1);
    expect(manutencion(75)).toBe(0.7);
    expect(manutencion(110)).toBe(0.45);
  });
  it("el primer héroe solo cuesta su sustento; el 2.º pide grado 2 y el 3.º grado 3; nunca más de 3", () => {
    expect(coste(base, 5)).toEqual({});
    // They answer once the grimoire's hall is open: a room of the main building (a research), where they come out.
    expect(puedeReclutar(base, 5)).toEqual({ ok: false, motivo: "investigacion" });
    const salon = { ...base, investigadas: ["grimorio"] };
    expect(puedeReclutar(salon, 5)).toEqual({ ok: true });
    const uno = { ...salon, tropas: { 5: 1 } };
    expect(coste(uno, 5).energia).toBeGreaterThan(0);
    expect(coste(uno, 5)).not.toHaveProperty("poblacion");
    expect(puedeReclutar(uno, 5)).toEqual({ ok: false, motivo: "grado" });
    expect(puedeReclutar({ ...uno, grado: 2 }, 5)).toEqual({ ok: true });
    // One of each Wendigo, and a sanctuary has two (Berón 2026-12-27 22:44).
    expect(puedeReclutar({ ...salon, grado: 3, tropas: { 5: 2 } }, 5)).toEqual({ ok: false, motivo: "tope" });
  });
  it("los niveles altos se desbloquean con su edificio, el grado del edificio principal y el conocimiento reunido", () => {
    expect(puedeReclutar(base, 2)).toEqual({ ok: false, motivo: "edificio" });
    // The masters are born in the living-together centre, once its animal shelter is open (Berón 2026-12-27).
    const sinRefugio = { ...base, edificios: [...base.edificios, "convivencia"] };
    expect(puedeReclutar(sinRefugio, 2)).toEqual({ ok: false, motivo: "investigacion" });
    // A master comes of a symbiosis with the sanctuary's animals (Berón 2026-12-27 10:01): besides science, an
    // advance in combat (the body's for a warrior, invocation's for a sorcerer) and having faced the animals.
    const refugio = { ...sinRefugio, investigadas: ["cuidado-animales"] };
    expect(puedeReclutar(refugio, 2)).toEqual({ ok: false, motivo: "combate" });
    expect(puedeReclutar({ ...refugio, investigadas: ["cuidado-animales", "yoga"] }, 2, "guerrero")).toEqual({ ok: false, motivo: "combate" });
    expect(puedeReclutar({ ...refugio, investigadas: ["cuidado-animales", "fuerza"] }, 2, "adepto")).toEqual({ ok: false, motivo: "combate" });
    expect(combateDe(2, "guerrero")).toBe("fuerza");
    expect(combateDe(2, "adepto")).toBe("yoga");
    expect(combateDe(1, "guerrero")).toBeUndefined();
    for (const id of ["fuerza", "yoga"]) expect(investigacion(id)!.edificio).toBe("gimnasio");
    const fuerte = { ...refugio, investigadas: ["cuidado-animales", "fuerza", "yoga"] };
    expect(puedeReclutar(fuerte, 2)).toEqual({ ok: false, motivo: "animales" });
    expect(puedeReclutar({ ...fuerte, vencidos: nivel(2).animales! - 1 }, 2, "adepto")).toEqual({ ok: false, motivo: "animales" });
    const escuela = { ...fuerte, vencidos: nivel(2).animales! };
    expect(nivel(2).animales).toBeGreaterThan(0);
    expect(nombreMaestro("guerrero")).toBe("Maestro guerrero");
    expect(nombreMaestro("adepto")).toBe("Maestro hechicero");
    expect(puedeReclutar(escuela, 2)).toEqual({ ok: false, motivo: "grado" });
    expect(puedeReclutar({ ...escuela, grado: 2, recursos: { ...mucho, conocimiento: saberNivel(2) - 1 } }, 2)).toEqual({ ok: false, motivo: "conocimiento" });
    expect(puedeReclutar({ ...escuela, grado: 2, recursos: { ...mucho, conocimiento: saberNivel(2) } }, 2)).toEqual({ ok: true });
    // The insignias and the guardian come out of the colossal Commander of Water.
    expect(puedeReclutar({ ...base, grado: 3 }, 3)).toEqual({ ok: false, motivo: "edificio" });
    const todo = { ...base, grado: 3 as const, edificios: [...base.edificios, "comandante"] };
    expect(puedeReclutar(todo, 3)).toEqual({ ok: false, motivo: "quimera" });
    expect(puedeReclutar({ ...todo, grandes: ["quimera"] }, 3)).toEqual({ ok: true });
    expect(puedeReclutar({ ...todo, grandes: ["quimera"] }, 4)).toEqual({ ok: false, motivo: "abominacion" });
    expect(puedeReclutar({ ...todo, grandes: ["abominacion"] }, 4)).toEqual({ ok: true });
    expect(puedeReclutar({ ...todo, tropas: { 4: 2 } }, 4)).toEqual({ ok: false, motivo: "tope" });
  });
  it("sin población libre no se recluta: las Residencias suben el tope, como las granjas", () => {
    const s = poblacion(base);
    expect(s.tope).toBe(36);
    expect(poblacion({ ...base, edificios: ["principal", "campos"] }).tope).toBe(12);
    expect(puedeReclutar({ ...base, tropas: { 1: 36 } }, 1)).toEqual({ ok: false, motivo: "poblacion" });
    expect(puedeReclutar({ ...base, recursos: { ...mucho, energia: 10 } }, 1)).toEqual({ ok: false, motivo: "energia" });
    expect(puedeReclutar({ ...base, recursos: { ...mucho, alimentos: 0 } }, 1)).toEqual({ ok: false, motivo: "alimentos" });
  });
  it("cinco recursos del maestro de la Sabana (§07), cada uno con un edificio que lo produce", () => {
    expect([...RECURSOS]).toEqual(["biomasa", "materiaTecnica", "energia", "alimentos", "conocimiento"]);
    for (const r of GASTABLES) expect(EDIFICIOS.some((e) => (e.produce?.[r] ?? 0) > 0), r).toBe(true);
    expect(EDIFICIOS.find((e) => e.id === "residencias")).toMatchObject({ sab: "SAB-004" });
  });
  it("el conocimiento desbloquea y no se gasta: ningún precio lo pide, y cada marca abre algo (Berón 2026-12-26)", () => {
    expect(GASTABLES).not.toContain("conocimiento");
    for (const x of [...EDIFICIOS, ...NIVELES]) expect(x.coste, x.nombre).not.toHaveProperty("conocimiento");
    expect(MARCAS.map((m) => m.saber)).toEqual([...MARCAS.map((m) => m.saber)].sort((a, b) => a - b));
    for (const m of MARCAS) expect(m.edificios.length + m.niveles.length).toBeGreaterThan(0);
    // Each level's building is unlocked before the level itself, and a higher level never before a lower one.
    for (const n of NIVELES) if (n.edificio) expect(EDIFICIOS.find((e) => e.id === n.edificio)!.conocimiento ?? 0, n.nombre).toBeLessThanOrEqual(n.conocimiento);
    expect(saberNivel(4)).toBeGreaterThan(saberNivel(3));
    expect(saberNivel(3)).toBeGreaterThan(saberNivel(2));
    // The first final boss asks for none; the next ones, for more and more.
    expect(saberNivel(5)).toBe(0);
    expect(HEROES.gradoPorHeroe).toHaveLength(NIVELES[4]!.tope!);
  });
  it("el agua es un sistema secundario: no se gasta, pero sin ella los productores rinden menos", () => {
    const seco = ["principal", "campos", "campos", "invernadero"];
    expect(agua(seco).cubre).toBeLessThan(1);
    expect(agua(seco).cubre).toBeGreaterThanOrEqual(0.25);
    expect(agua([...seco, "depuradora"]).cubre).toBe(1);
    // A new side (main building + its first producers) is not starved of water before it builds the Gestión hídrica.
    expect(agua(["principal", "invernadero", "taller", "residencias"]).cubre).toBe(1);
    const b: Bando = { ...base, edificios: seco };
    expect(ingreso({ ...b, edificios: [...seco, "depuradora"] }).alimentos).toBeGreaterThan(ingreso(b).alimentos);
    // The army's upkeep cuts income too.
    expect(ingreso({ ...b, edificios: [...seco, "depuradora"], tropas: { 1: 100 } }).energia).toBeLessThan(ingreso({ ...b, edificios: [...seco, "depuradora"] }).energia);
  });
  it("guerra amistosa: los soplos solo gastan energía; a cero se rinde y descansa (la mitad con hospital)", () => {
    expect(soplo({ energia: 100 }, 40)).toEqual({ energia: 60, rendido: false });
    expect(soplo({ energia: 30 }, 40)).toEqual({ energia: 0, rendido: true });
    expect(reposo({ ...base, edificios: [...base.edificios, "hospital"] }, 1)).toBe(reposo(base, 1) / 2);
  });
  it("un edificio sin solidez lo absorbe el agujero negro y tras la guerra se reconstruye, el principal primero", () => {
    expect(desgaste(100, 150)).toEqual({ solidez: 0, absorbido: true });
    const m = reconstruccion(["campos", "principal", "convivencia"]);
    expect(m.map((x) => x.id)).toEqual(["principal", "campos", "convivencia"]);
    expect(m[0]!.coste.energia).toBeGreaterThan(0);
  });
  it("reparar cuesta la parte del edificio que se repara: su coste repartido entre sus puntos de solidez (Berón 2026-12-27 12:11)", () => {
    const taller = edificio("taller")!;
    expect(reparacion("taller", 1)).toEqual(taller.coste);
    expect(reparacion("taller", 0)).toEqual(Object.fromEntries(Object.keys(taller.coste).map((k) => [k, 0])));
    for (const [k, v] of Object.entries(reparacion("taller", 0.25))) expect(v).toBeCloseTo((taller.coste as Record<string, number>)[k]! / 4);
  });
  it("cada unidad es nivel × profesión × inclinación: el cuerpo a cuerpo también es hechicería (Berón 2026-12-25)", () => {
    expect(PROFESIONES.map((p) => p.id)).toEqual(["constructor", "agricultor", "cientifico", "ingeniero", "guerrero", "adepto", "estratega", "medico", "explorador", "piloto", "simbiosis"]);
    for (const p of PROFESIONES) {
      expect(p.cuerpo).toBeGreaterThan(0);
      expect(p.cuerpo).toBeLessThan(1);
    }
    expect(inclinacion({ nivel: 1, profesion: "guerrero" })).toEqual({ cuerpo: 0.8, invocacion: expect.closeTo(0.2) });
    const sabio = { nivel: 1 as const, profesion: "adepto" as const };
    const guerrero = { nivel: 1 as const, profesion: "guerrero" as const };
    // The warrior hits harder up close, the scientist from afar; invocation reaches further.
    expect(ataque(base, guerrero, "cuerpo").fuerza).toBeGreaterThan(ataque(base, sabio, "cuerpo").fuerza);
    expect(ataque(base, sabio, "invocacion").fuerza).toBeGreaterThan(ataque(base, guerrero, "invocacion").fuerza);
    expect(ataque(base, sabio, "invocacion").alcanceM).toBeGreaterThan(ataque(base, sabio, "cuerpo").alcanceM);
    // A higher level strikes harder; the gym's research strengthens the body and the yoga room's the invocations.
    expect(ataque(base, { ...guerrero, nivel: 5 }, "cuerpo").fuerza).toBeGreaterThan(ataque(base, guerrero, "cuerpo").fuerza);
    const gym = { ...base, investigadas: ["fuerza"] };
    expect(ataque(gym, guerrero, "cuerpo").fuerza).toBeCloseTo(ataque(base, guerrero, "cuerpo").fuerza * 1.15);
    expect(ataque(gym, guerrero, "invocacion").fuerza).toBe(ataque(base, guerrero, "invocacion").fuerza);
    expect(ataque({ ...base, investigadas: ["yoga"] }, sabio, "invocacion").fuerza).toBeCloseTo(ataque(base, sabio, "invocacion").fuerza * 1.15);
    // With experience a unit leans further to one side, never past 0–1.
    expect(inclinacion(inclinar(guerrero, 0.5)).cuerpo).toBe(1);
    expect(inclinacion(inclinar(sabio, -0.05)).cuerpo).toBeCloseTo(0.05);
  });
  it("solo salen al campo unidades de guerra, cada una de su edificio; nadie sale de las Residencias (Berón 2026-12-27)", () => {
    expect(OFICIOS_DE_CAMPO.map((o) => o.id).sort()).toEqual(["adepto", "estratega", "explorador", "guerrero", "medico", "piloto"]);
    for (const o of OFICIOS_DE_CAMPO) expect(EDIFICIOS.some((e) => e.id === o.edificio), o.id).toBe(true);
    expect(OFICIOS_DE_CAMPO.some((o) => o.edificio === "residencias")).toBe(false);
    expect([casaDe(1, "guerrero"), casaDe(1, "adepto"), casaDe(1, "explorador"), casaDe(2, "guerrero"), casaDe(3, "guerrero"), casaDe(4, "guerrero"), casaDe(5, "guerrero")]).toEqual(["gimnasio", "biblioteca", "principal", "convivencia", "comandante", "comandante", "principal"]);
    // A warrior asks for the training centre; whoever works inside a building is never a unit.
    expect(puedeReclutar({ ...base, edificios: ["principal", "residencias"] }, 1, "guerrero")).toEqual({ ok: false, motivo: "edificio" });
    expect(puedeReclutar(base, 1, "guerrero")).toEqual({ ok: true });
    // The builders too (Berón 2026-12-27 12:11: «se debe retirar al constructor como unidad»): buildings go up by themselves.
    expect(puedeReclutar(base, 1, "constructor")).toEqual({ ok: false, motivo: "edificio" });
    expect(casaDe(1, "constructor")).toBeUndefined();
    expect(puedeReclutar({ ...base, edificios: [...base.edificios, "biblioteca"] }, 1, "cientifico")).toEqual({ ok: false, motivo: "edificio" });
  });
  it("solo están los edificios con lámina: las salas inventadas son ahora investigaciones de su edificio (Berón 2026-12-27)", () => {
    for (const id of ["yoga", "escuela", "acogida", "vivero", "nucleo", "salon"]) expect(EDIFICIOS.some((e) => e.id === id), id).toBe(false);
    for (const e of EDIFICIOS) expect(e.sab, e.id).toBeTruthy();
    for (const i of INVESTIGACIONES) {
      expect(EDIFICIOS.some((e) => e.id === i.edificio), i.id).toBe(true);
      expect(Object.values(i.coste).reduce((s, v) => s + v, 0), i.id).toBeGreaterThan(0);
      expect(i.coste, i.id).not.toHaveProperty("conocimiento");
      if (i.requiere) expect(investigacion(i.requiere)?.edificio, i.id).toBe(i.edificio);
    }
    expect(new Set(INVESTIGACIONES.map((i) => i.id)).size).toBe(INVESTIGACIONES.length);
    // Yoga and the martial arts, in the training centre; the animal shelter, in the living-together centre.
    expect(investigacionesDe("gimnasio").map((i) => i.id)).toEqual(expect.arrayContaining(["yoga", "tecnicas", "fuerza"]));
    expect(investigacion("cuidado-animales")!.edificio).toBe("convivencia");
  });
  it("el conocimiento se compra por paquetes en el centro de ciencias: nada lo produce solo, y alcanza para todo (Berón 2026-12-27)", () => {
    for (const e of EDIFICIOS) expect(e.produce?.conocimiento ?? 0, e.id).toBe(0);
    const paquetes = investigacionesDe("biblioteca");
    expect(paquetes).toHaveLength(10);
    for (const p of paquetes) expect(p.efecto.conocimiento).toBeGreaterThan(0);
    expect(SABER_TOTAL).toBeGreaterThanOrEqual(Math.max(...MARCAS.map((m) => m.saber)));
    // In order: the second asks for the first; and each one, for its price.
    const centro = { ...base, edificios: [...base.edificios, "biblioteca"] };
    expect(puedeInvestigar(base, "fundamentos")).toEqual({ ok: false, motivo: "edificio" });
    expect(puedeInvestigar(centro, "fundamentos")).toEqual({ ok: true });
    expect(puedeInvestigar(centro, "canalizacion")).toEqual({ ok: false, motivo: "requiere" });
    expect(puedeInvestigar({ ...centro, investigadas: ["fundamentos"] }, "fundamentos")).toEqual({ ok: false, motivo: "hecha" });
    expect(puedeInvestigar({ ...centro, recursos: { ...mucho, energia: 10 } }, "fundamentos")).toEqual({ ok: false, motivo: "energia" });
    expect(puedeInvestigar({ ...centro, investigadas: paquetes.slice(0, 4).map((p) => p.id) }, paquetes[4]!.id)).toEqual({ ok: false, motivo: "grado" });
  });
  it("las mejoras compradas cuentan: más energía, descansos más cortos, más población y más alimentos", () => {
    expect(energiaDe({ investigadas: ["resistencia", "nutricion"] }, 1)).toBeCloseTo(energiaDe({}, 1) * 1.2 * 1.1);
    expect(reposo({ ...base, investigadas: ["recuperacion-mental"] }, 1)).toBeCloseTo(reposo(base, 1) * 0.75);
    expect(poblacion({ ...base, investigadas: ["ampliacion-residencial"] }).tope).toBe(poblacion(base).tope + 8);
    const granja = { ...base, edificios: [...base.edificios, "campos", "depuradora"] };
    expect(ingreso({ ...granja, investigadas: ["conservacion"] }).alimentos).toBeCloseTo(ingreso(granja).alimentos * 1.25);
    expect(ingreso({ ...granja, investigadas: ["conservacion"] }).biomasa).toBe(ingreso(granja).biomasa);
    expect(mejora({ investigadas: ["nutricion-intelectual"] }, "investiga")).toBe(0.75);
  });
  it("un edificio crece dos veces, con el grado del principal, y da la mitad más cada vez; el principal crece por sus grados", () => {
    expect(ampliacion("principal", 1)).toBeUndefined();
    expect(ampliacion("campos", 1)).toMatchObject({ paso: 2, grado: 2 });
    expect(ampliacion("campos", 2)).toMatchObject({ paso: 3, grado: 3 });
    expect(ampliacion("campos", 3)).toBeUndefined();
    expect(ampliacion("campos", 2)!.coste.energia).toBeGreaterThan(ampliacion("campos", 1)!.coste.energia!);
    const granja: Bando = { ...base, edificios: ["principal", "campos", "depuradora", "residencias"] };
    expect(ingreso({ ...granja, pasos: [1, 2, 1, 1] }).alimentos).toBeCloseTo(ingreso(granja).alimentos * 1.5);
    expect(poblacion({ ...granja, pasos: [1, 1, 1, 3] }).tope).toBe(12 + 24);
    expect(agua(["campos", "depuradora"], 0, [1, 2]).oferta).toBe(60);
  });
});
