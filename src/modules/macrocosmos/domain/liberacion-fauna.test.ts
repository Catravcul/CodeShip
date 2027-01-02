import { describe, expect, it } from "vitest";
import { nivel } from "../data/ejercito";
import { FORMA_LIBERADA, TRANSFORMACION } from "../data/hechizos";
import { TITAN } from "../data/neutrales";
import { energiaLlena } from "./duelos-fauna";
import type { Animal } from "./fauna-campo";
import { fichaAnimal } from "./ficha";
import { furiaDe } from "./hechizos";
import { energiaPorVencer, seLiberaAlSentir } from "./liberacion-fauna";
import { Partida, type UnidadGuerra } from "./partida";

const guerra = (nacidos = true) => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: false, ...(nacidos ? { nacidos } : {}) });
const grande = (p: Partida, cual: Animal["grande"]) => p.fauna.animales.find((a) => a.grande === cual && a.manada.casa.lado === 0)!;

describe("la forma liberada de las criaturas de Nevaeh (Berón 2027-01-01)", () => {
  it("bajo la mitad se libera una sola vez, con la energía entera, aunque el golpe la hubiera vencido", () => {
    const d = { energia: 60 } as Parameters<typeof seLiberaAlSentir>[0];
    expect(seLiberaAlSentir(d, 100)).toBe(false);
    d.energia = -20;
    expect(seLiberaAlSentir(d, 100)).toBe(true);
    expect([d.energia, d.liberado]).toEqual([100, true]);
    d.energia = 10;
    expect(seLiberaAlSentir(d, 100)).toBe(false);
    expect(d.energia).toBe(10);
  });
  it("lo que cuesta vencerla cuenta la liberación que le queda", () => {
    expect(energiaPorVencer(undefined, 100)).toBe(150);
    expect(energiaPorVencer({ energia: 80, liberado: true } as never, 100)).toBe(80);
  });
  it.each(["quimera", "abominacion"] as const)("%s: persona hasta la mitad; liberada, golpea el doble; vencida, vuelve a ser persona", (cual) => {
    const p = guerra();
    const a = grande(p, cual);
    const u = p.unidades.find((x) => x.bando === 0)!;
    const lleno = energiaLlena(a);
    p.duelos.siente(a, u.id, 1);
    expect(a.duelo!.liberado).toBeFalsy();
    const antes = fichaAnimal(p, a).golpe;
    p.sucesos.length = 0;
    p.duelos.siente(a, u.id, lleno * 50);
    expect([a.duelo!.liberado, a.duelo!.energia]).toEqual([true, lleno]);
    expect(p.sucesos).toContainEqual({ tipo: "liberado", bando: 0, id: a.id, x: a.x, z: a.z, especie: a.especie });
    expect(furiaDe(a.duelo!, p.tiempo)).toBeCloseTo(FORMA_LIBERADA.poder);
    expect(fichaAnimal(p, a).golpe).toBeCloseTo(antes * FORMA_LIBERADA.poder);
    p.duelos.siente(a, u.id, lleno * 50);
    expect(a.duelo!.descansa).toBeGreaterThan(0);
    expect(a.duelo!.liberado).toBeFalsy();
  });
  it("un animal corriente no tiene forma que liberar", () => {
    const p = guerra();
    const a = p.fauna.animales.find((x) => x.especie === "cebra" && !x.cria)!;
    p.duelos.siente(a, 1, energiaLlena(a) * 0.8);
    expect(a.duelo!.liberado).toBeFalsy();
  });
  it("al titán lo libera un golpe, no su propio cansancio", () => {
    const p = guerra(false);
    const t = p.titanes!.todos[0]!;
    t.falta = 0;
    p.avanza(TITAN.bajaS + 1);
    for (const u of p.unidades) u.descansa = 9999;
    t.a.duelo!.energia = TITAN.energia * 0.4;
    p.avanza(0.5);
    expect(t.a.duelo!.liberado).toBeFalsy();
    const antes = fichaAnimal(p, t.a).golpe;
    p.titanes!.siente(t.a, p.unidades[0]!.id, 1);
    expect([t.a.duelo!.liberado, t.a.duelo!.energia]).toEqual([true, TITAN.energia]);
    expect(fichaAnimal(p, t.a).golpe).toBeCloseTo(antes * FORMA_LIBERADA.poder);
  });
});

describe("un titán liberado y los demás", () => {
  it("vuelven todos a la vez aunque uno se liberara y aguantara más", () => {
    const p = guerra(false);
    for (const e of p.edificios) e.solidez = 1e9;
    for (const u of p.unidades) u.descansa = 9999;
    const [uno, otro] = p.titanes!.todos;
    uno!.falta = otro!.falta = 0;
    // (Only the titans: their own clock is what is measured.)
    const pasa = (s: number) => { for (let i = 0; i < s; i++) p.titanes!.avanza(1); };
    pasa(TITAN.bajaS + 160);
    p.titanes!.siente(uno!.a, undefined, 1);
    expect(uno!.a.duelo!.liberado).toBe(true);
    pasa(40);
    expect([uno!.a.fuera, otro!.a.fuera]).toEqual([undefined, "lejos"]);
    pasa(160);
    expect(uno!.a.fuera).toBe("lejos");
    expect(Math.abs(uno!.falta - otro!.falta)).toBeLessThanOrEqual(1);
    pasa(Math.ceil(uno!.falta) + 1);
    expect([uno!.asaltos, otro!.asaltos]).toEqual([2, 2]);
  });
});

describe("la transformación de los maestros (Berón 2027-01-01)", () => {
  it("la saben todos, va y vuelve, y no cambia ni su energía ni su fuerza", () => {
    const p = guerra();
    const b = p.bandos[0]!;
    const nace = (p as unknown as { nace(b: unknown, n: number, para: unknown, i: number): UnidadGuerra }).nace;
    // (The second one is born human: the kinds take turns, multiespecie.test.ts.)
    nace.call(p, b, 2, "medico", 0);
    const m = nace.call(p, b, 2, "medico", 0);
    for (const u of p.unidades) if (u !== m) u.descansa = 9999;
    m.energia = nivel(2).energia * 0.3;
    expect(m.hechizos).toContain(TRANSFORMACION);
    const foto = () => [m.energia, m.nivel, m.furia, m.liberado];
    const antes = foto();
    expect(p.lanzar(b, m.id, TRANSFORMACION)).toEqual({ ok: true });
    expect([m.animal, ...foto()]).toEqual([true, ...antes]);
    p.avanza(3);
    expect(p.lanzar(b, m.id, TRANSFORMACION)).toEqual({ ok: true });
    expect(m.animal).toBe(false);
    p.avanza(10);
    expect(m.animal).toBe(false);
  });
  it("nadie más la tiene", () => {
    const p = guerra();
    for (const u of p.unidades) if (u.clase !== 2 || u.heroe) expect(u.hechizos).not.toContain(TRANSFORMACION);
  });
});
