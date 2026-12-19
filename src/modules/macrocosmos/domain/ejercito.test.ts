import { describe, expect, it } from "vitest";
import { EDIFICIOS, HEROES, NIVELES } from "../data/ejercito";
import { coste, desgaste, manutencion, puedeReclutar, reconstruccion, reposo, soplo, sustento, type Bando } from "./ejercito";

const base: Bando = { energia: 5000, materiales: 5000, grado: 1, avance: 0, edificios: ["principal", "campos", "campos", "acogida", "salon"], tropas: {} };

describe("macrocosmos: el ejército (Berón 2026-12-17 21:03)", () => {
  it("cinco niveles: fauna humana, maestros, emblemas, guardianes y barreras, héroes; cada uno con su edificio", () => {
    expect(NIVELES.map((n) => n.nivel)).toEqual([1, 2, 3, 4, 5]);
    for (const n of NIVELES) expect(EDIFICIOS.some((e) => e.id === n.edificio), n.nombre).toBe(true);
    // Stronger levels cost more and last longer (heroes: the strongest single units after the guardian).
    for (let i = 1; i < 4; i++) expect(NIVELES[i]!.energia).toBeGreaterThan(NIVELES[i - 1]!.energia);
    expect(NIVELES[4]!.tope).toBe(3);
    expect(HEROES.lista[0]).toMatchObject({ id: "wendigo", altoM: 3 });
  });
  it("la manutención recorta el ingreso cuanto más sustento usa el ejército", () => {
    expect(manutencion(30)).toBe(1);
    expect(manutencion(75)).toBe(0.7);
    expect(manutencion(110)).toBe(0.45);
  });
  it("el primer héroe solo cuesta su sustento; el 2.º pide grado 2 y el 3.º grado 3; nunca más de 3", () => {
    expect(coste(base, 5)).toEqual({ energia: 0, materiales: 0 });
    expect(puedeReclutar(base, 5)).toEqual({ ok: true });
    const uno = { ...base, tropas: { 5: 1 } };
    expect(coste(uno, 5).energia).toBeGreaterThan(0);
    expect(puedeReclutar(uno, 5)).toEqual({ ok: false, motivo: "grado" });
    expect(puedeReclutar({ ...uno, grado: 2 }, 5)).toEqual({ ok: true });
    expect(puedeReclutar({ ...base, grado: 3, tropas: { 5: 2 } }, 5)).toEqual({ ok: true });
    expect(puedeReclutar({ ...base, grado: 3, tropas: { 5: 3 } }, 5)).toEqual({ ok: false, motivo: "tope" });
  });
  it("los niveles altos se desbloquean con su edificio, el grado del edificio principal y los avances", () => {
    expect(puedeReclutar(base, 2)).toEqual({ ok: false, motivo: "edificio" });
    const escuela = { ...base, edificios: [...base.edificios, "escuela"] };
    expect(puedeReclutar(escuela, 2)).toEqual({ ok: false, motivo: "grado" });
    expect(puedeReclutar({ ...escuela, grado: 2 }, 2)).toEqual({ ok: false, motivo: "avance" });
    expect(puedeReclutar({ ...escuela, grado: 2, avance: 1 }, 2)).toEqual({ ok: true });
    const todo = { ...base, grado: 3 as const, avance: 3 as const, edificios: [...base.edificios, "nucleo"] };
    expect(puedeReclutar(todo, 4)).toEqual({ ok: true });
    expect(puedeReclutar({ ...todo, tropas: { 4: 1 } }, 4)).toEqual({ ok: false, motivo: "tope" });
  });
  it("sin sustento libre no se recluta: hay que cosechar más", () => {
    const s = sustento(base);
    expect(s.tope).toBe(36);
    expect(puedeReclutar({ ...base, tropas: { 1: 36 } }, 1)).toEqual({ ok: false, motivo: "sustento" });
    expect(puedeReclutar({ ...base, energia: 10 }, 1)).toEqual({ ok: false, motivo: "energia" });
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
    expect(m[0]!.energia).toBeGreaterThan(0);
  });
});
