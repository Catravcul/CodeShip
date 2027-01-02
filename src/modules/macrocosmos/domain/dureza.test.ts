import { describe, expect, it } from "vitest";
import { COMBATE, DUREZA, EDIFICIOS, NIVELES, aguanta, edificio, nivel, rinde, type Nivel } from "../data/ejercito";
import { PARTIDA, RIVAL } from "../data/partida";
import { endurecimiento } from "./ejercito";
import { Partida, esNucleo, solidezDe, type EdificioGuerra } from "./partida";
import { Rival } from "./rival";

const dos = (ia: readonly [boolean, boolean] = [false, false]) => new Partida({ bandos: ia.map((x, i) => ({ nombre: `B${i}`, santuario: "sabana", ia: x })), conJefes: false });
const el = (p: Partida, tipo: string, b = 0): EdificioGuerra => p.edificios.find((e) => e.bando === b && e.tipo === tipo)!;
const rico = (p: Partida, b = 0) => Object.assign(p.bandos[b]!.recursos, { biomasa: 9e5, materiaTecnica: 9e5, energia: 9e5, alimentos: 9e5, conocimiento: 9e5 });

describe("la dureza de los edificios (Berón 2026-12-30 17:41)", () => {
  it("sube hasta el nivel 7 (la gente llega al 8, que sigue por encima), y en cada uno el edificio aguanta lo que la gente de ese nivel: los mismos golpes de los suyos", () => {
    expect(DUREZA.tope).toBe(7);
    expect(DUREZA.tope).toBeLessThan(NIVELES.length);
    expect(DUREZA.niveles.map((n) => n.nivel)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(aguanta(1)).toBe(1);
    expect(aguanta()).toBe(1);
    const golpes = (n: Nivel) => (edificio("invernadero")!.solidez * aguanta(n)) / (nivel(n).energia * COMBATE.golpe);
    for (const n of [2, 3, 4, 5, 6, 7] as const) {
      expect(aguanta(n)).toBeGreaterThan(aguanta((n - 1) as Nivel));
      expect(golpes(n)).toBeCloseTo(golpes(1));
    }
  });

  it("cada nivel cuesta una parte mayor del precio del edificio, tarda más y pide el grado del maestro; los núcleos también", () => {
    const pasos = [1, 2, 3, 4, 5, 6].map((d) => endurecimiento("invernadero", d)!);
    expect(pasos.map((x) => x.nivel)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(endurecimiento("invernadero", 7)).toBeUndefined();
    for (let i = 1; i < pasos.length; i++) {
      expect(pasos[i]!.coste.energia!).toBeGreaterThan(pasos[i - 1]!.coste.energia!);
      expect(pasos[i]!.s).toBeGreaterThanOrEqual(pasos[i - 1]!.s);
      expect(pasos[i]!.grado).toBeGreaterThanOrEqual(pasos[i - 1]!.grado);
    }
    expect(pasos[0]!.coste).toEqual({ energia: Math.round(120 * DUREZA.niveles[0]!.coste), materiaTecnica: Math.round(60 * DUREZA.niveles[0]!.coste) });
    // Every building may be hardened, its cores too: all have a price for it.
    for (const e of EDIFICIOS) {
      const x = endurecimiento(e.id, 1)!;
      expect(Object.values(x.coste).reduce((s, v) => s + v, 0), e.id).toBeGreaterThan(0);
    }
  });

  it("endurecer un edificio se paga, tarda y le sube la solidez sin devolverle lo perdido; va aparte de ampliarlo", () => {
    const p = dos();
    const b = p.bandos[0]!;
    rico(p);
    const e = el(p, "invernadero");
    expect(e.dureza).toBe(1);
    const x = endurecimiento("invernadero", 1)!;
    e.solidez -= 100;
    const energia = b.recursos.energia;
    expect(p.puedeEndurecer(b, e.id)).toEqual({ ok: true });
    expect(p.endurecer(b, e.id)).toEqual({ ok: true });
    expect(b.recursos.energia).toBe(energia - x.coste.energia!);
    expect(p.puedeEndurecer(b, e.id)).toEqual({ ok: false, motivo: "ocupado" });
    // Meanwhile it may grow a step too: one thing does not wait for the other.
    b.grado = 3;
    expect(p.puedeAmpliar(b, e.id)).toEqual({ ok: true });
    p.sucesos = [];
    p.avanza(x.s + 1);
    expect(e.dureza).toBe(2);
    expect(solidezDe(e)).toBeCloseTo(edificio("invernadero")!.solidez * aguanta(2));
    expect(e.solidez).toBeCloseTo(solidezDe(e) - 100);
    expect(p.sucesos.some((s) => s.tipo === "endurecido" && s.edificio === "invernadero")).toBe(true);
    // Both count: a step more and a level of hardness more.
    expect(p.ampliar(b, e.id)).toEqual({ ok: true });
    p.avanza(60);
    expect(solidezDe(e)).toBeCloseTo(edificio("invernadero")!.solidez * rinde(2) * aguanta(2));
  });

  it("pide el grado de su nivel y sus recursos, y en el 7 ya no sube más; el edificio maestro también se endurece", () => {
    const p = dos();
    const b = p.bandos[0]!;
    const casa = el(p, "principal");
    Object.assign(b.recursos, { energia: 0 });
    expect(p.puedeEndurecer(b, casa.id)).toEqual({ ok: false, motivo: "energia" });
    rico(p);
    const pide = DUREZA.niveles.find((n) => n.grado > 1)!;
    casa.dureza = pide.nivel - 1;
    expect(p.puedeEndurecer(b, casa.id)).toEqual({ ok: false, motivo: "grado" });
    b.grado = 3;
    casa.dureza = 6;
    expect(p.endurecer(b, casa.id)).toEqual({ ok: true });
    p.avanza(endurecimiento("principal", 6)!.s + 1);
    expect(casa.dureza).toBe(7);
    expect(solidezDe(casa)).toBeCloseTo(edificio("principal")!.solidez * aguanta(7));
    expect(p.puedeEndurecer(b, casa.id)).toEqual({ ok: false, motivo: "maximo" });
    // Its rivals know it as they saw it.
    expect(p.endurecer(p.bandos[1]!, casa.id).ok).toBe(false);
  });

  it("repararlo lleva lo mismo sea cual sea su dureza: la misma parte por segundo", () => {
    const parte = (dureza: number) => {
      const p = dos();
      rico(p);
      const e = el(p, "invernadero");
      e.dureza = dureza;
      e.solidez = solidezDe(e) * 0.5;
      const u = p.unidades.find((x) => x.bando === 0 && !x.heroe && x.trabaja === undefined)!;
      Object.assign(u, { x: e.x + 12, z: e.z });
      p.mandar(p.bandos[0]!, [u.id], { id: e.id });
      p.avanza(8);
      return e.solidez / solidezDe(e);
    };
    expect(parte(1)).toBeGreaterThan(0.5);
    expect(parte(4)).toBeCloseTo(parte(1), 2);
  });

  it("el rival también endurece, con lo que le sobra: sus núcleos primero, y nunca sin tres veces el precio a mano", () => {
    const p = dos([false, true]);
    const b = p.bandos[1]!;
    const r = new Rival(p, b);
    const endurece = () => (r as unknown as { endurece: () => void }).endurece();
    const nucleos = () => p.edificios.filter((e) => e.bando === 1 && esNucleo(e.tipo));
    // Just short of plenty for the cheapest of them: nothing.
    const barato = Math.min(...p.edificios.filter((e) => e.bando === 1).map((e) => endurecimiento(e.tipo, 1)!.coste.energia!));
    Object.assign(b.recursos, { energia: barato * RIVAL.duroCon - 1, materiaTecnica: 9e5, biomasa: 9e5, alimentos: 9e5 });
    endurece();
    expect(p.edificios.some((e) => e.bando === 1 && e.endurece)).toBe(false);
    // With plenty, one of its cores first, one at a time.
    rico(p, 1);
    endurece();
    expect(nucleos().some((e) => e.endurece)).toBe(true);
    expect(p.edificios.filter((e) => e.bando === 1 && e.endurece)).toHaveLength(1);
    // And in a match, rich, all of them go up.
    p.trampa(b, "recursos", true);
    p.trampa(b, "prisa", true);
    while (p.tiempo < 400 && nucleos().some((e) => e.dureza < 3)) (p.avanza(0.5), r.piensa());
    expect(nucleos().every((e) => e.dureza >= 3)).toBe(true);
    // (The least hard first: by then those it began with are harder too; what it has just raised comes next.)
    expect(p.edificios.filter((e) => e.bando === 1 && e.dureza >= 2).length).toBeGreaterThanOrEqual(PARTIDA.inicio.edificios.length);
  });
});
