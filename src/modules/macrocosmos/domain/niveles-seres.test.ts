import { describe, expect, it } from "vitest";
import { nivel, type Nivel } from "../data/ejercito";
import { HEROE } from "../data/heroes";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { TITAN } from "../data/neutrales";
import { altoDe, largoDe } from "../data/partida";
import { energiaLlena } from "./duelos-fauna";
import type { Animal } from "./fauna-campo";
import { fichaAnimal } from "./ficha";
import { Partida, type UnidadGuerra } from "./partida";

const guerra = () => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false, nacidos: true });
const uno = (p: Partida, especie: string): Animal => p.fauna.animales.find((a) => a.especie === especie && !a.cria && a.manada.casa.lado === 0)!;
const deBando = (p: Partida, b: number, n: number): UnidadGuerra[] => p.unidades.filter((u) => u.bando === b).slice(0, n);
/** With so much experience, as from its group's trainer or a duel. */
const hasta = (p: Partida, a: Animal, n: Nivel) => { while (a.nivel < n) p.duelos.gana(a, HEROE.niveles[Math.min(7, a.nivel) as 1]! - a.experiencia); };

describe("el nivel cambia a los seres del mapa como a la gente (Berón 2027-01-01)", () => {
  it("a igual nivel, la misma energía, el mismo golpe y el mismo tamaño, sea cual sea la especie", () => {
    const p = guerra();
    const [leon, elefante] = [uno(p, "leon"), uno(p, "elefante-africano")];
    for (const n of [1, 2, 3, 4, 5] as const) {
      for (const a of [leon, elefante]) {
        hasta(p, a, n);
        const f = fichaAnimal(p, a);
        // (Born at 1, its blow never reaches round.)
        expect([f.nivel, f.lleno, f.golpe, f.areaM]).toEqual([n, nivel(n).energia, nivel(n).energia * DUELO_FAUNA.golpe, 0]);
        expect(a.campoM).toBeCloseTo(largoDe(n));
      }
    }
    for (let n = 2; n <= 10; n++) expect(altoDe(n)).toBeGreaterThan(altoDe(n - 1));
  });
  it("la abominación también crece, y al subir en un duelo queda entera, como la gente", () => {
    const p = guerra();
    const a = p.fauna.animales.find((x) => x.grande === "abominacion")!;
    const antes = a.campoM;
    p.duelos.siente(a, p.unidades[0]!.id, 2000);
    hasta(p, a, 6);
    expect(a.campoM).toBeGreaterThan(antes);
    expect([energiaLlena(a), p.duelos.energia(a)]).toEqual([nivel(6).energia, nivel(6).energia]);
  });
  it("vencerlo enseña lo del nivel con que peleó, aunque suba al perder", () => {
    const gana = (experiencia: number) => {
      const p = guerra();
      const a = uno(p, "leon");
      a.experiencia = experiencia;
      const h = p.unidades.find((x) => x.bando === 0 && x.heroe) ?? p.unidades.find((x) => x.bando === 0)!;
      const v = (h.heroe ?? h.miembro)!;
      const antes = v.experiencia;
      (p as unknown as { reta(b: unknown, u: UnidadGuerra, a: Animal, f: number): void }).reta(p.bandos[0]!, h, a, 1e6);
      return { nivel: a.nivel, da: v.experiencia - antes };
    };
    const [queda, sube] = [gana(0), gana(HEROE.niveles[1]! - 0.01)];
    expect([queda.nivel, sube.nivel]).toEqual([1, 2]);
    expect(sube.da).toBe(queda.da);
    expect(queda.da).toBeGreaterThan(0);
  });
  it("el golpe de una quimera cae en área, el de un animal no, y solo sobre los bandos que retaron a su grupo", () => {
    for (const [grande, area] of [[undefined, false], ["quimera", true]] as const) {
      const p = guerra();
      const a = grande ? p.fauna.animales.find((x) => x.grande === grande)! : uno(p, "leon");
      if (!grande) hasta(p, a, 5);
      const [u, otro] = deBando(p, 0, 2) as [UnidadGuerra, UnidadGuerra];
      const [ajeno] = deBando(p, 1, 1) as [UnidadGuerra];
      for (const [i, x] of [u, otro, ajeno].entries()) Object.assign(x, { x: a.x + 3 + i, z: a.z, energia: 1e6 });
      p.avanza(0.1);
      a.manada.rivales.add(u.id);
      for (const x of [u, otro, ajeno]) x.energia = 1e6;
      p.responde(u.id, 100, a);
      const perdio = [u, otro, ajeno].map((x) => 1e6 - x.energia);
      expect([perdio[0]! > 0, perdio[1]! > 0, perdio[2]]).toEqual([true, area, 0]);
      if (area) expect(perdio[1]!).toBeLessThan(perdio[0]!);
    }
  });
  it("una abominación desgasta a su alrededor sin golpear, solo a quien la retó; un animal, a nadie, aunque suba", () => {
    for (const gasta of [false, true]) {
      const p = guerra();
      const a = gasta ? p.fauna.animales.find((x) => x.grande === "abominacion")! : uno(p, "guepardo");
      if (!gasta) hasta(p, a, 5);
      const [u, otro] = deBando(p, 0, 2) as [UnidadGuerra, UnidadGuerra];
      Object.assign(u, { x: a.x + 6, z: a.z, nivel: 4, energia: 3000, orden: { tipo: "quieto" } });
      Object.assign(otro, { x: a.x - 6, z: a.z, nivel: 4, energia: 2000, orden: { tipo: "quieto" } });
      p.avanza(0.1);
      p.duelos.siente(a, u.id, 1);
      // (No blow of its group's, nor spell, in the meantime.)
      for (const o of a.manada.grupo) if (o.duelo) Object.assign(o.duelo, { proximo: 1e9, callada: 1e9 });
      (p as unknown as { alcanza: () => void }).alcanza = () => undefined;
      u.proximo = otro.proximo = 1e9;
      const antes = [u.energia, otro.energia];
      p.avanza(1);
      expect(antes[0]! - u.energia > 20).toBe(gasta);
      expect(otro.energia).toBeGreaterThanOrEqual(antes[1]!);
    }
  });
});

describe("el titán golpea en área (Berón 2027-01-01)", () => {
  const llegado = () => {
    const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false });
    const t = p.titanes!.todos[0]!;
    t.falta = 0;
    p.avanza(0.2 + TITAN.bajaS);
    return { p, t };
  };
  it("el golpe alcanza a la gente y a los edificios de alrededor", () => {
    const { p, t } = llegado();
    const [e, ...otros] = p.edificios.filter((x) => x.bando === 0);
    const vecino = otros[0]!;
    Object.assign(vecino, { x: e!.x + 20, z: e!.z });
    const [u] = deBando(p, 0, 1) as [UnidadGuerra];
    Object.assign(u, { x: e!.x + 14, z: e!.z, energia: 1e6, descansa: 0, trabaja: undefined });
    Object.assign(t.a, { x: e!.x, z: e!.z + 16 });
    p.avanza(0.1);
    const antes = [e!.solidez, vecino.solidez];
    u.energia = 1e6;
    (p as unknown as { anfitrionTitanes(): { golpea(de: Animal, lado: number, x: number, z: number, e?: number): void } }).anfitrionTitanes().golpea(t.a, 0, e!.x, e!.z, e!.id);
    const quita = [antes[0]! - e!.solidez, antes[1]! - vecino.solidez];
    expect(quita[1]!).toBeGreaterThan(0);
    expect(quita[0]!).toBeGreaterThan(quita[1]!);
    expect(u.energia).toBeLessThan(1e6);
  });
  it("sin golpear desgasta a la gente de su santuario que le rodea, y a nadie más", () => {
    const { p, t } = llegado();
    const [cerca, lejos] = deBando(p, 0, 2) as [UnidadGuerra, UnidadGuerra];
    const [ajeno] = deBando(p, 1, 1) as [UnidadGuerra];
    t.a.duelo!.proximo = 1e9;
    for (const [x, d] of [[cerca, 8], [lejos, 60], [ajeno, 8]] as const) Object.assign(x, { x: t.a.x + d, z: t.a.z, nivel: 4, energia: 3000, descansa: 0, trabaja: undefined, orden: { tipo: "quieto" }, proximo: 1e9 });
    p.avanza(1);
    const [a, b, c] = [cerca, lejos, ajeno].map((x) => 3000 - x.energia) as [number, number, number];
    expect(a).toBeGreaterThan(TITAN.desgasteS / 2);
    expect([b, c]).toEqual([0, 0]);
  });
});
