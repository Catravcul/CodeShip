import { describe, expect, it } from "vitest";
import { EDIFICIOS, GASTABLES, HEROES, NIVELES, PROFESIONES, RECURSOS, SIN_NIVEL } from "../data/ejercito";
import { MARCAS, agua, ataque, inclinacion, inclinar, coste, desgaste, ingreso, manutencion, poblacion, puedeReclutar, reconstruccion, reposo, saberNivel, soplo, type Bando } from "./ejercito";

const mucho = { biomasa: 5000, materiaTecnica: 5000, energia: 5000, alimentos: 5000, conocimiento: 5000 };
const base: Bando = { recursos: mucho, grado: 1, edificios: ["principal", "residencias", "residencias", "acogida", "salon"], tropas: {} };

describe("macrocosmos: el ejército (Berón 2026-12-17 21:03)", () => {
  it("cinco niveles por poder (Berón 2026-12-26): iniciados, maestros, insignias, guardianes y jefes finales; la Magnate, sin nivel", () => {
    expect(NIVELES.map((n) => n.nivel)).toEqual([1, 2, 3, 4, 5]);
    for (const n of NIVELES) expect(EDIFICIOS.some((e) => e.id === n.edificio), n.nombre).toBe(true);
    // Power in times the most powerful normal animal: a normal human, ×1, ×1000, ×1 000 000, ×1 sexdecillion (10^96, long scale).
    expect(NIVELES.map((n) => n.poder)).toEqual([0, 1, 1e3, 1e6, 1e96]);
    expect(SIN_NIVEL.find((p) => p.id === "nevaeh")!.poder).toBe(Infinity);
    // Each level lasts longer in the match than the one below.
    for (let i = 1; i < 5; i++) expect(NIVELES[i]!.energia).toBeGreaterThan(NIVELES[i - 1]!.energia);
    expect(NIVELES[4]!.tope).toBe(3);
    expect(HEROES.lista[0]).toMatchObject({ id: "wendigo", altoM: 3 });
  });
  it("la manutención recorta el ingreso cuanto más sustento usa el ejército", () => {
    expect(manutencion(30)).toBe(1);
    expect(manutencion(75)).toBe(0.7);
    expect(manutencion(110)).toBe(0.45);
  });
  it("el primer héroe solo cuesta su sustento; el 2.º pide grado 2 y el 3.º grado 3; nunca más de 3", () => {
    expect(coste(base, 5)).toEqual({});
    expect(puedeReclutar(base, 5)).toEqual({ ok: true });
    const uno = { ...base, tropas: { 5: 1 } };
    expect(coste(uno, 5).energia).toBeGreaterThan(0);
    expect(coste(uno, 5)).not.toHaveProperty("poblacion");
    expect(puedeReclutar(uno, 5)).toEqual({ ok: false, motivo: "grado" });
    expect(puedeReclutar({ ...uno, grado: 2 }, 5)).toEqual({ ok: true });
    expect(puedeReclutar({ ...base, grado: 3, tropas: { 5: 2 } }, 5)).toEqual({ ok: true });
    expect(puedeReclutar({ ...base, grado: 3, tropas: { 5: 3 } }, 5)).toEqual({ ok: false, motivo: "tope" });
  });
  it("los niveles altos se desbloquean con su edificio, el grado del edificio principal y el conocimiento reunido", () => {
    expect(puedeReclutar(base, 2)).toEqual({ ok: false, motivo: "edificio" });
    const escuela = { ...base, edificios: [...base.edificios, "escuela"] };
    expect(puedeReclutar(escuela, 2)).toEqual({ ok: false, motivo: "grado" });
    expect(puedeReclutar({ ...escuela, grado: 2, recursos: { ...mucho, conocimiento: saberNivel(2) - 1 } }, 2)).toEqual({ ok: false, motivo: "conocimiento" });
    expect(puedeReclutar({ ...escuela, grado: 2, recursos: { ...mucho, conocimiento: saberNivel(2) } }, 2)).toEqual({ ok: true });
    const todo = { ...base, grado: 3 as const, edificios: [...base.edificios, "nucleo"] };
    expect(puedeReclutar(todo, 4)).toEqual({ ok: true });
    expect(puedeReclutar({ ...todo, tropas: { 4: 1 } }, 4)).toEqual({ ok: false, motivo: "tope" });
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
    for (const r of RECURSOS) expect(EDIFICIOS.some((e) => (e.produce?.[r] ?? 0) > 0), r).toBe(true);
    expect(EDIFICIOS.find((e) => e.id === "residencias")).toMatchObject({ sab: "SAB-004" });
  });
  it("el conocimiento desbloquea y no se gasta: ningún precio lo pide, y cada marca abre algo (Berón 2026-12-26)", () => {
    expect(GASTABLES).not.toContain("conocimiento");
    for (const x of [...EDIFICIOS, ...NIVELES]) expect(x.coste, x.nombre).not.toHaveProperty("conocimiento");
    expect(MARCAS.map((m) => m.saber)).toEqual([...MARCAS.map((m) => m.saber)].sort((a, b) => a - b));
    for (const m of MARCAS) expect(m.edificios.length + m.niveles.length).toBeGreaterThan(0);
    // Each level's building is unlocked before the level itself, and a higher level never before a lower one.
    for (const n of NIVELES) expect(EDIFICIOS.find((e) => e.id === n.edificio)!.conocimiento ?? 0, n.nombre).toBeLessThanOrEqual(n.conocimiento);
    expect(saberNivel(4)).toBeGreaterThan(saberNivel(3));
    expect(saberNivel(3)).toBeGreaterThan(saberNivel(2));
    // The first final boss asks for none; the next ones, for more and more.
    expect([0, 1, 2].map((t) => saberNivel(5, t))).toEqual([...HEROES.conocimientoPorHeroe]);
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
    const m = reconstruccion(["campos", "principal", "acogida"]);
    expect(m.map((x) => x.id)).toEqual(["principal", "campos", "acogida"]);
    expect(m[0]!.coste.energia).toBeGreaterThan(0);
  });
  it("cada unidad es nivel × profesión × inclinación: el cuerpo a cuerpo también es hechicería (Berón 2026-12-25)", () => {
    expect(PROFESIONES.map((p) => p.id)).toEqual(["constructor", "agricultor", "cientifico", "ingeniero", "guerrero", "estratega", "medico", "explorador", "piloto", "simbiosis"]);
    for (const p of PROFESIONES) {
      expect(p.cuerpo).toBeGreaterThan(0);
      expect(p.cuerpo).toBeLessThan(1);
    }
    expect(inclinacion({ nivel: 1, profesion: "guerrero" })).toEqual({ cuerpo: 0.8, invocacion: expect.closeTo(0.2) });
    const sabio = { nivel: 1 as const, profesion: "cientifico" as const };
    const guerrero = { nivel: 1 as const, profesion: "guerrero" as const };
    // The warrior hits harder up close, the scientist from afar; invocation reaches further.
    expect(ataque(base, guerrero, "cuerpo").fuerza).toBeGreaterThan(ataque(base, sabio, "cuerpo").fuerza);
    expect(ataque(base, sabio, "invocacion").fuerza).toBeGreaterThan(ataque(base, guerrero, "invocacion").fuerza);
    expect(ataque(base, sabio, "invocacion").alcanceM).toBeGreaterThan(ataque(base, sabio, "cuerpo").alcanceM);
    // A higher level strikes harder; the gym strengthens the body and yoga the invocations.
    expect(ataque(base, { ...guerrero, nivel: 5 }, "cuerpo").fuerza).toBeGreaterThan(ataque(base, guerrero, "cuerpo").fuerza);
    const gym = { ...base, edificios: [...base.edificios, "gimnasio"] };
    expect(ataque(gym, guerrero, "cuerpo").fuerza).toBeGreaterThan(ataque(base, guerrero, "cuerpo").fuerza);
    expect(ataque(gym, guerrero, "invocacion").fuerza).toBe(ataque(base, guerrero, "invocacion").fuerza);
    // With experience a unit leans further to one side, never past 0–1.
    expect(inclinacion(inclinar(guerrero, 0.5)).cuerpo).toBe(1);
    expect(inclinacion(inclinar(sabio, -0.1)).cuerpo).toBeCloseTo(0.1);
  });
});
