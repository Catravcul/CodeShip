import { describe, expect, it } from "vitest";
import type { Traits } from "../domain/predation";
import { CHASE_S, Ecosystem, type Agent } from "./ecosystem";

const base = { armour: 0.1, agility: 0.6, packFactor: 0, senseM: 40, rangeM: 200, hungerPerDay: 1 };
const T: Record<string, Traits> = {
  Wolf: { ...base, massKg: 45, strength: 0.5, armament: 0.25, packFactor: 0.8, diet: "carnivoro", medium: "tierra", runMs: 16, huntSuccess: 1 },
  Hare: { ...base, massKg: 4.5, strength: 0.1, armament: 0, diet: "herbivoro", medium: "tierra", runMs: 12, huntSuccess: 0 },
  Orca: { ...base, massKg: 4000, strength: 1, armament: 0.5, packFactor: 0.8, diet: "carnivoro", medium: "agua", runMs: 15, huntSuccess: 1 },
  Human: { ...base, massKg: 60, strength: 0.4, armament: 0.15, diet: "omnivoro", medium: "ambos", runMs: 6, huntSuccess: 0 },
};
const N = { Wolf: "un lobo", Hare: "una liebre", Orca: "una orca", Human: "una persona" };
const agent = (id: number, species: string, x: number, z: number, o: Partial<Agent> = {}): Agent => ({ id, species, x, z, home: { x, z, r: 10 }, scale: 1, young: false, inWater: false, ...o });

/** Moves each agent toward its intent, as a sanctuary's scene would. */
function simulate(eco: Ecosystem, agents: Agent[], seconds: number, onKill?: (prey: number) => void): Agent[] {
  let list = agents;
  for (let t = 0; t < seconds; t += 0.25) {
    const { intents, kills } = eco.step(0.25, 0, t, list);
    for (const k of kills) onKill?.(k.prey);
    const dead = new Set(kills.map((k) => k.prey));
    list = list.map((a) => {
      if (dead.has(a.id)) return { ...a, scale: 0 };
      const i = intents.get(a.id);
      if (!i?.to || i.speed <= 0) return a;
      const dx = i.to.x - a.x, dz = i.to.z - a.z, d = Math.hypot(dx, dz);
      const k = Math.min(1, (i.speed * 0.25) / (d || 1));
      return { ...a, x: a.x + dx * k, z: a.z + dz * k };
    });
  }
  return list;
}

describe("a living food chain", () => {
  it("a hungry wolf chases a hare it sees, catches it and eats it; the hare fled", () => {
    const eco = new Ecosystem(T, N);
    eco.setNeeds(1, { hunger: 0.9, fatigue: 0 });
    const first = eco.step(0.25, 0, 0, [agent(1, "Wolf", 0, 0), agent(2, "Hare", 20, 0)]).intents;
    expect(first.get(1)!.verb).toBe("caza una liebre");
    expect(first.get(2)!.verb).toBe("huye de un lobo");
    const killed: number[] = [];
    simulate(eco, [agent(1, "Wolf", 0, 0), agent(2, "Hare", 20, 0)], 30, (p) => killed.push(p));
    expect(killed).toEqual([2]);
    expect(eco.needsOf(1)!.hunger).toBeLessThan(0.1);
  });

  it("a fed wolf leaves the hare alone; a hare out of its senses grazes", () => {
    const eco = new Ecosystem(T, N);
    eco.setNeeds(1, { hunger: 0, fatigue: 0 });
    eco.setNeeds(2, { hunger: 0.9, fatigue: 0 });
    const i = eco.step(0.25, 0, 0, [agent(1, "Wolf", 0, 0), agent(2, "Hare", 100, 0)]).intents;
    expect(i.get(1)!.doing).toBe("habito");
    expect(i.get(2)!.doing).toBe("comer");
  });

  it("an orca never takes a hare on the ice, and a faster prey wins the chase: the hunter gives up and rests", () => {
    const eco = new Ecosystem(T, N);
    eco.setNeeds(3, { hunger: 1, fatigue: 0 });
    expect(eco.step(0.25, 0, 0, [agent(3, "Orca", 0, 0, { inWater: true }), agent(2, "Hare", 10, 0)]).intents.get(3)!.doing).not.toBe("cazar");
    const slow: Record<string, Traits> = { ...T, Wolf: { ...T.Wolf!, runMs: 8 } };
    const e2 = new Ecosystem(slow, N);
    e2.setNeeds(1, { hunger: 0.9, fatigue: 0 });
    const killed: number[] = [];
    const end = simulate(e2, [agent(1, "Wolf", 0, 0), agent(2, "Hare", 15, 0, { home: { x: 15, z: 0, r: 2000 } })], CHASE_S + 10, (p) => killed.push(p));
    expect(killed).toEqual([]);
    expect(e2.step(0.25, 0, CHASE_S + 11, end).intents.get(1)!.doing).not.toBe("cazar");
  });

  it("the timid flee the player; nobody hunts the player", () => {
    const eco = new Ecosystem(T, N);
    eco.setNeeds(1, { hunger: 1, fatigue: 0 });
    const i = eco.step(0.25, 0, 0, [agent(9, "Human", 0, 0, { observer: true }), agent(2, "Hare", 5, 0), agent(1, "Wolf", 3, 3)]).intents;
    expect(i.get(2)!.doing).toBe("huir");
    expect(i.get(1)!.other).not.toBe(9);
    expect(i.has(9)).toBe(false);
  });

  it("a young one keeps to its mother", () => {
    const eco = new Ecosystem(T, N);
    const i = eco.step(0.25, 0, 0, [agent(4, "Hare", 0, 0), agent(5, "Hare", 20, 0, { young: true, mother: 4, scale: 0.3 })]).intents;
    expect(i.get(5)!.doing).toBe("seguir");
    expect(i.get(5)!.to).toEqual({ x: 0, z: 0 });
  });

  it("a grazer with countable food (forage) stays hungry when the plants run out, and fills when they are there", () => {
    const run = (found: number) => {
      const eco = new Ecosystem(T, N);
      eco.setNeeds(1, { hunger: 0.8, fatigue: 0 });
      let asked = 0;
      for (let t = 0; t < 10; t += 0.25)
        eco.step(0.25, 0.01, t, [agent(1, "Hare", 0, 0)], (_a, meals) => {
          asked += meals;
          return found;
        });
      return { hunger: eco.needsOf(1)!.hunger, asked };
    };
    const none = run(0);
    const full = run(1);
    expect(none.asked).toBeGreaterThan(0);
    expect(none.hunger).toBeGreaterThan(0.8);
    expect(full.hunger).toBeLessThan(0.8);
  });
});

describe("estrus and courtship", () => {
  it("in season a female and a male of the kind find each other, court and mate, once", () => {
    const eco = new Ecosystem(T, N, { Hare: "el macho persigue a la hembra y boxean" });
    const pair = [agent(1, "Hare", 0, 0, { sex: "hembra", estrus: true }), agent(2, "Hare", 30, 0, { sex: "macho", estrus: true })];
    for (const id of [1, 2]) eco.setNeeds(id, { hunger: 0, fatigue: 0 });
    const first = eco.step(0.25, 0, 0, pair).intents;
    expect(first.get(1)!.verb).toBe("busca pareja");
    const matings: number[][] = [];
    let list = pair;
    let courted = false;
    for (let t = 0; t < 60; t += 0.25) {
      const r = eco.step(0.25, 0, t, list);
      courted ||= r.intents.get(1)?.verb === "el macho persigue a la hembra y boxean";
      for (const m of r.matings) matings.push([m.female, m.male]);
      list = list.map((a) => {
        const i = r.intents.get(a.id);
        if (!i?.to) return a;
        const dx = i.to.x - a.x, dz = i.to.z - a.z, d = Math.hypot(dx, dz);
        const k = Math.min(1, (i.speed * 0.25) / (d || 1));
        return { ...a, x: a.x + dx * k, z: a.z + dz * k };
      });
    }
    expect(courted).toBe(true);
    expect(matings).toEqual([[1, 2]]);
  });

  it("out of season, or of the same sex, nobody courts", () => {
    const eco = new Ecosystem(T, N);
    const i = eco.step(0.25, 0, 0, [agent(1, "Hare", 0, 0, { sex: "hembra", estrus: false }), agent(2, "Hare", 1, 0, { sex: "macho", estrus: false }), agent(3, "Hare", 2, 0, { sex: "hembra", estrus: true })]).intents;
    expect([...i.values()].some((x) => x.doing === "cortejar" || x.doing === "aparearse")).toBe(false);
  });
});

describe("rivalry in the rut", () => {
  it("two males by one female contest her: the stronger mates, the other leaves", () => {
    const T2: Record<string, Traits> = { ...T, Ox: { ...T.Hare!, massKg: 300, strength: 0.9, runMs: 11, diet: "herbivoro" } };
    const eco = new Ecosystem(T2, { ...N, Ox: "un buey" }, {}, { Ox: "los machos chocan las cabezas" });
    let list = [
      agent(1, "Ox", 0, 0, { sex: "hembra", estrus: true }),
      agent(2, "Ox", 4, 0, { sex: "macho", estrus: true }),
      agent(3, "Ox", -4, 0, { sex: "macho", estrus: true, scale: 0.8 }),
    ];
    for (const id of [1, 2, 3]) eco.setNeeds(id, { hunger: 0, fatigue: 0 });
    let fought = false;
    const matings: number[][] = [];
    let left = "";
    for (let t = 0; t < 90; t += 0.25) {
      const r = eco.step(0.25, 0, t, list);
      fought ||= r.intents.get(2)?.verb === "los machos chocan las cabezas";
      for (const m of r.matings) matings.push([m.female, m.male]);
      for (const [id, i] of r.intents) if (/pierde/.test(i.verb)) left = String(id);
      list = list.map((a) => {
        const i = r.intents.get(a.id);
        if (!i?.to) return a;
        const dx = i.to.x - a.x, dz = i.to.z - a.z, d = Math.hypot(dx, dz);
        const k = Math.min(1, (i.speed * 0.25) / (d || 1));
        return { ...a, x: a.x + dx * k, z: a.z + dz * k };
      });
    }
    expect(fought).toBe(true);
    expect(left).toBe("3");
    expect(matings).toEqual([[1, 2]]);
  });
});

describe("las madres defienden a sus crías (T28, D10)", () => {
  const TD: Record<string, Traits> = {
    ...T,
    Ox: { ...base, massKg: 300, strength: 0.9, armour: 0.8, armament: 0.3, diet: "herbivoro", medium: "tierra", runMs: 11, huntSuccess: 0 },
    Bear: { ...base, massKg: 450, strength: 0.9, armour: 0.4, armament: 0.4, diet: "carnivoro", medium: "ambos", runMs: 11, huntSuccess: 0, eats: ["Seal"] },
  };
  const ND = { ...N, Ox: "un buey", Bear: "un oso" };
  const DEF = {
    Ox: { verb: "forma el círculo con los terneros dentro", cria: "se mete en el círculo", alcanceM: 60, enGrupo: true },
    Bear: { verb: "se planta delante de sus oseznos y bufa", alcanceM: 40, contraObservador: true, contraMachos: true },
  };

  it("la osa se planta entre su osezno y quien se acerca (un macho o la jugadora); el osezno se esconde detrás", () => {
    const eco = new Ecosystem(TD, ND, {}, {}, DEF);
    const madre = agent(1, "Bear", 0, 0, { sex: "hembra" });
    const cria = agent(2, "Bear", 1, 0, { young: true, mother: 1, scale: 0.3 });
    const macho = agent(3, "Bear", 30, 0, { sex: "macho" });
    const i = eco.step(0.25, 0, 0, [madre, cria, macho]).intents;
    expect(i.get(1)).toMatchObject({ doing: "defender", verb: "se planta delante de sus oseznos y bufa", other: 3 });
    // Between them: towards the male from her cub.
    expect(i.get(1)!.to!.x).toBeGreaterThan(1);
    expect(i.get(2)).toMatchObject({ doing: "refugiarse", other: 1 });
    expect(i.get(2)!.to!.x).toBeLessThan(0);
    // The player, close (half the reach), sets her off too; far, not.
    const yo = agent(-1, "Human", 12, 0, { observer: true });
    expect(new Ecosystem(TD, ND, {}, {}, DEF).step(0.25, 0, 0, [madre, cria, yo]).intents.get(1)!.doing).toBe("defender");
    expect(new Ecosystem(TD, ND, {}, {}, DEF).step(0.25, 0, 0, [madre, cria, { ...yo, x: 35 }]).intents.get(1)!.doing).not.toBe("defender");
  });

  it("sin defensas (el santuario 3 aún no las pasa) nada cambia", () => {
    const i = new Ecosystem(TD, ND).step(0.25, 0, 0, [agent(1, "Bear", 0, 0, { sex: "hembra" }), agent(2, "Bear", 1, 0, { young: true, mother: 1, scale: 0.3 }), agent(3, "Bear", 30, 0, { sex: "macho" })]).intents;
    expect(i.get(1)!.doing).not.toBe("defender");
  });

  it("los bueyes forman el círculo con los terneros dentro y el lobo, solo, no se atreve con el ternero", () => {
    const eco = new Ecosystem(TD, ND, {}, {}, DEF);
    eco.setNeeds(9, { hunger: 1, fatigue: 0 });
    const herd = [agent(1, "Ox", 0, 0, { sex: "hembra" }), agent(2, "Ox", 0, 0.5, { young: true, mother: 1, scale: 0.3 }), agent(3, "Ox", 4, 4), agent(4, "Ox", -4, 4), agent(5, "Ox", 0, -5)];
    const wolf = agent(9, "Wolf", 35, 0);
    const i = eco.step(0.25, 0, 0, [...herd, wolf]).intents;
    expect(i.get(1)!.doing).toBe("defender");
    for (const id of [3, 4, 5]) expect(i.get(id)!.doing, `buey ${id}`).toBe("defender");
    expect(i.get(2)!.doing).toBe("refugiarse");
    // The wolf does not go for the calf; over a minute it never takes it.
    expect(i.get(9)?.other).not.toBe(2);
    const killed: number[] = [];
    simulate(eco, [...herd, wolf], 60, (p) => killed.push(p));
    expect(killed).not.toContain(2);
  });

  it("una cría sola, sin su madre cerca, no tiene quien la defienda: el lobo la caza", () => {
    const eco = new Ecosystem(TD, ND, {}, {}, DEF);
    eco.setNeeds(9, { hunger: 1, fatigue: 0 });
    const killed: number[] = [];
    simulate(eco, [agent(1, "Ox", 300, 0, { sex: "hembra" }), agent(2, "Ox", 0, 0, { young: true, mother: 1, scale: 0.2 }), agent(9, "Wolf", 20, 0)], 60, (p) => killed.push(p));
    expect(killed).toContain(2);
  });
});
