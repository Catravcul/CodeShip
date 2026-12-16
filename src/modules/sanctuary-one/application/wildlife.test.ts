import { describe, expect, it } from "vitest";
import { buildS1Layout } from "../data/layout";
import { LIFE_CYCLES } from "../data/ciclos-de-vida";
import { lifespan, nextBirth } from "../domain/life-cycle";
import { Wildlife } from "./wildlife";
import { planViajes } from "../data/viajes";
import { respirar } from "../domain/viajes";

const L = buildS1Layout();
const animals = L.instances.filter((i) => i.wander && !i.wander.climb && i.life);

function run(w: Wildlife, seconds: number, day: number, from = 0): void {
  for (let t = from; t < from + seconds; t += 0.1) w.step(0.1, t, day);
}

describe("the wild animals living", () => {
  it("keeps every young one by its mother: one that follows her is by her side or closing in", () => {
    const w = new Wildlife(L.instances, animals, 320);
    run(w, 120, 0);
    const young = animals.filter((i) => i.life!.mother !== undefined && w.get(i)!.label.includes("cría"));
    expect(young.length).toBeGreaterThan(3);
    const gap = (y: (typeof young)[number]) => {
      const m = w.get(L.instances[y.life!.mother!]!)!;
      const a = w.get(y)!;
      return Math.hypot(a.x - m.x, a.z - m.z);
    };
    const before = new Map(young.map((y) => [y, gap(y)]));
    // On land (in the lagoon the orcas hunt, and a young one torn between its mother and fleeing may lag).
    const following = young.filter((y) => y.area !== "mar" && /sigue|no se separa|pegado|estela|va con/.test(w.get(y)!.label));
    expect(following.length).toBeGreaterThan(1);
    run(w, 2, 0, 120);
    for (const y of following) {
      const m = w.get(L.instances[y.life!.mother!]!)!;
      if (/huye/.test(m.label)) continue; // a mother in flight outruns her young
      expect(gap(y) < 8 || gap(y) < before.get(y)!, w.get(y)!.label).toBe(true);
    }
  });

  it("names what each is doing, from its species' ethogram", () => {
    const w = new Wildlife(L.instances, animals, 320);
    run(w, 5, 0);
    const bear = animals.find((i) => i.life!.species === "Bear" && i.life!.mother === undefined)!;
    expect(w.get(bear)!.label).toMatch(/^Oso polar, adulto de \d+ años: /);
  });

  it("grows them day by day and, once old, leaves the place empty until a newborn comes in its season", () => {
    const pup = animals.find((i) => i.life!.species === "RingedSeal" && i.life!.mother !== undefined)!;
    const w = new Wildlife(L.instances, animals, 320);
    w.step(0.1, 0, 0);
    const s0 = w.get(pup)!.scale;
    w.step(0.1, 0.1, 30);
    expect(w.get(pup)!.scale).toBeGreaterThan(s0);
    const c = LIFE_CYCLES.RingedSeal!;
    w.step(0.1, 0.2, pup.life!.born + lifespan(c) + 1);
    expect(w.get(pup)!.scale).toBe(0);
  });
});

describe("the food chain of sanctuary 1", () => {
  it("a hungry orca hunts the seals of the lagoon; the one it eats is gone until the next birth season", () => {
    const w = new Wildlife(L.instances, animals, 320);
    for (const i of animals) if (i.life!.species === "Orca") w.setNeeds(i, { hunger: 1, fatigue: 0 });
    let saw = false;
    const orcaKill = (x: Wildlife) => x.kills.find((k) => k.hunter.life!.species === "Orca");
    for (let t = 0; t < 600 && !orcaKill(w); t += 0.1) {
      w.step(0.1, t, 0.01);
      saw ||= animals.some((i) => i.life!.species === "Orca" && /caza|busca presas|devora|falla el ataque/.test(w.get(i)!.label));
    }
    expect(saw).toBe(true);
    const k = orcaKill(w)!;
    expect(k).toBeDefined();
    expect(k.hunter.life!.species).toBe("Orca");
    expect(w.get(k.prey)!.scale).toBe(0);
    // With no mating its place stays empty a season more; with a female of its kind pregnant, the young is born.
    // (Unless a female of its kind was mated while the orca hunted: then her young may already fill it.)
    const mated = w.matings.some((m) => m.female.life?.species === k.prey.life!.species);
    w.step(0.1, 700, 400);
    if (!mated) expect(w.get(k.prey)!.scale).toBe(0);
    // The same world goes on (a second hunt would double the test's time and, in the full suite, overrun it).
    const due = nextBirth(401, LIFE_CYCLES[k.prey.life!.species]!, 320, k.prey.life!.offset);
    w.addPregnancy(k.prey.life!.species, due);
    w.step(0.1, 700.1, due + 1);
    expect(w.get(k.prey)!.scale).toBeGreaterThan(0);
  }, 15_000);

  it("the hares flee Doménica when she comes close", () => {
    const w = new Wildlife(L.instances, animals, 320);
    const hare = animals.find((i) => i.life!.species === "ArcticHare" && i.life!.mother === undefined)!;
    w.step(0.3, 0, 0, { x: hare.x + 3, z: hare.z });
    expect(w.get(hare)!.label).toMatch(/huye de Doménica/);
  });

  it("hungry wolves set out after prey", () => {
    const w = new Wildlife(L.instances, animals, 320);
    const wolves = animals.filter((i) => i.life!.species === "Wolf");
    for (const i of wolves) w.setNeeds(i, { hunger: 1, fatigue: 0 });
    w.step(0.3, 0, 0);
    expect(wolves.some((i) => /busca presas|caza/.test(w.get(i)!.label))).toBe(true);
  });

  it("in their season they court and mate, and the female carries a young", () => {
    // Game day 0 is 5 May (year day 124): the ringed seals' mating month (K8; until then the Weddell seals' November).
    // At the scene's pace (60 frames a second), with the clock running as in the game.
    const w = new Wildlife(L.instances, animals, 124);
    for (let t = 0; t < 400 && !w.matings.length; t += 1 / 60) w.step(1 / 60, t, 1 + t / 3600);
    expect(w.matings.length).toBeGreaterThan(0);
    const m = w.matings[0]!;
    expect(m.female.life!.species).toBe(m.male.life!.species);
    expect(w.sexOf(m.female)).toBe("hembra");
    expect(w.sexOf(m.male)).toBe("macho");
  });
});

describe("T28: los viajes y las madres que defienden (D6, D10)", () => {
  const P = planViajes(L.instances, L.towers);
  const at = (w: Wildlife, t: number, day = 0, player?: { x: number; z: number }) => {
    for (let k = 0; k < 6; k++) w.step(0.1, t + k * 0.1, day, player);
  };

  it("una familia de renos viaja a un árbol, sube por su tronco y come liquen en la cima; la cría va detrás de su madre", () => {
    const calf = animals.find((i) => i.life!.species === "Reindeer" && i.life!.mother !== undefined)!;
    const mom = L.instances[calf.life!.mother!]!;
    const p = P.get(mom)!;
    const w = new Wildlife(L.instances, animals, 320, P);
    const r = p.rutas[0]!;
    const t0 = p.horario.desfaseS + p.horario.cadaS * 2;
    at(w, t0 + p.retraso + r.duracion * 0.3, 1);
    expect(w.get(mom)!.label).toMatch(/viaja por los casquetes|cruza a nado/);
    expect(w.get(mom)!.viaje?.fase).toBe("ida");
    at(w, t0 + p.retraso + r.duracion + 30, 1);
    const top = w.get(mom)!;
    expect(top.label).toMatch(/come liquen de reno \(Cladonia\) en la cima de .*: su comida favorita/);
    expect(top.y).toBeGreaterThan(60);
    expect(top.haciendo).toBe("comer-favorita");
    const c = w.get(calf)!;
    if (c.scale > 0) expect(c.viaje).toBeDefined();
    // Back home after the journey.
    at(w, t0 + p.retraso + 2 * r.duracion + p.horario.estanciaS + 200, 1);
    expect(w.get(mom)!.viaje).toBeUndefined();
  });

  it("una ballena se pasea por las orillas: bucea, sale a respirar y, cuando le toca, salta fuera del agua", () => {
    const whale = animals.find((i) => i.life!.species === "Whale" && i.area === "mar" && i.life!.mother === undefined)!;
    const p = P.get(whale)!;
    const w = new Wildlife(L.instances, animals, 320, P);
    const t0 = p.horario.desfaseS + p.horario.cadaS + p.retraso;
    const fases = new Set<string>();
    // K6: a whole breathing cycle (dive 300 s, surface 45, jump 3: 348 s) whatever its instance's index gives its phase.
    for (let t = t0 + 100; t < t0 + 460; t += 5) {
      w.step(0.1, t, 1);
      expect(w.get(whale)!.viaje?.fase).toBe("ida");
      expect(w.get(whale)!.label).toMatch(/se pasea por las orillas de los casquetes y del glaciar|sale a respirar|salta/);
      fases.add(w.get(whale)!.respira!);
    }
    // D175: its home moved off the ice (×2, 30 m), so its breathing's phase too: it may already jump in this stretch.
    for (const f of ["buceo", "respira"]) expect(fases.has(f), f).toBe(true);
    // A moment of a jump (its breathing is a pure function of time): its middle well over the water.
    const id = L.instances.indexOf(whale);
    // K3: it goes up the crown's trunk now, so the first jump in the sea, on its way there (none under a roof).
    let tj = t0 + 100;
    const salta = (t: number) => respirar(p.buceo!, t, id).fase === "salta" && respirar(p.buceo!, t, id).salto >= 0.9;
    for (;;) {
      while (!salta(tj)) tj += 0.25;
      for (let t = tj - 1; t <= tj; t += 0.25) w.step(0.25, t, 1);
      if (w.get(whale)!.viaje?.fase === "ida" && !/tronco/.test(w.get(whale)!.label)) break;
      while (salta(tj)) tj += 0.25;
    }
    expect(w.get(whale)!.label).toMatch(/salta fuera del agua/);
    expect(w.get(whale)!.haciendo).toBe("saltar");
    expect(w.get(whale)!.y).toBeGreaterThan(2);
  });

  it("T41: una orca sube por el agua del tronco y come grasa de foca en la cima bajo el agua (K8: la orca del Ártico); sale a respirar bajo el techo y allí nunca salta", () => {
    const orca = animals.find((i) => i.life!.species === "Orca" && i.life!.mother === undefined)!;
    const p = P.get(orca)!;
    const r = p.rutas[0]!;
    const t0 = p.horario.desfaseS + p.horario.cadaS * 2 + p.retraso;
    const w = new Wildlife(L.instances, animals, 320, P);
    // Up the trunk.
    const k = r.t.findIndex((_, i) => r.puntos[i]!.modo === "subir" && r.puntos[i]!.y > 20);
    at(w, t0 + r.t[k]! - 5, 1);
    expect(w.get(orca)!.label).toMatch(/sube por el agua del tronco de .* hasta la cima/);
    expect(w.get(orca)!.nada).toBe(true);
    // At the top: under the water, eating, or up at the surface under the roof to breathe; never higher.
    const top = p.superficie![0]!;
    const seen = new Set<string>();
    for (let s = 5; s < p.horario.estanciaS; s += 4) {
      at(w, t0 + r.duracion + s, 1);
      const a = w.get(orca)!;
      expect(a.viaje?.fase).toBe("estancia");
      expect(a.y, a.label).toBeLessThan(top);
      expect(a.y, a.label).toBeGreaterThan(top - 15);
      expect(a.haciendo).not.toBe("saltar");
      seen.add(a.label.replace(/^[^:]*: /, ""));
    }
    expect([...seen].some((l) => /^come grasa de foca en la cima de .*, bajo el agua: su mejor comida/.test(l)), [...seen].join(" | ")).toBe(true);
    expect([...seen].some((l) => /^sale a respirar bajo el techo de /.test(l)), [...seen].join(" | ")).toBe(true);
    // And home again, by the shore.
    at(w, t0 + 2 * r.duracion + p.horario.estanciaS + 200, 1);
    expect(w.get(orca)!.viaje).toBeUndefined();
    expect(w.get(orca)!.y).toBeLessThan(0);
  });

  it("la osa se planta entre su osezno y Doménica cuando se acerca; el osezno se esconde detrás", () => {
    const cub = animals.find((i) => i.life!.species === "Bear" && i.life!.mother !== undefined)!;
    const mom = L.instances[cub.life!.mother!]!;
    const w = new Wildlife(L.instances, animals, 320);
    at(w, 1, 0);
    const c = w.get(cub)!;
    expect(c.scale, "el osezno ha nacido").toBeGreaterThan(0);
    at(w, 2, 0, { x: c.x + 8, z: c.z });
    expect(w.get(mom)!.label).toMatch(/se planta delante de sus oseznos/);
    expect(w.get(mom)!.haciendo).toBe("defender");
    expect(w.get(cub)!.label).toMatch(/se esconde detrás de su madre/);
    // Two seconds on she stands between them: nearer Doménica than her cub is.
    at(w, 3, 0, { x: c.x + 8, z: c.z });
    at(w, 4, 0, { x: c.x + 8, z: c.z });
    const m = w.get(mom)!;
    const y = w.get(cub)!;
    expect(Math.hypot(m.x - (c.x + 8), m.z - c.z)).toBeLessThan(Math.hypot(y.x - (c.x + 8), y.z - c.z));
    // Facing her.
    const toHer = Math.atan2(c.x + 8 - m.x, c.z - m.z);
    expect(Math.cos(m.yaw - toHer)).toBeGreaterThan(0.9);
  });
});

describe("T28: un viaje cortado por un salto del reloj", () => {
  it("si el reloj salta y el viaje ya no toca, vuelve a casa al momento (no anda por el aire desde la cima)", () => {
    const P = planViajes(L.instances, L.towers);
    const bear = animals.find((i) => i.life!.species === "Bear" && i.life!.mother === undefined)!;
    const p = P.get(bear)!;
    const w = new Wildlife(L.instances, animals, 320, P);
    const top = p.horario.desfaseS + p.horario.cadaS + p.retraso + p.rutas[1]!.duracion + 30;
    w.step(0.1, top, 1);
    expect(w.get(bear)!.y).toBeGreaterThan(60);
    w.step(0.1, p.horario.desfaseS + p.horario.cadaS * 3 - 30, 1);
    expect(w.get(bear)!.viaje).toBeUndefined();
    expect(w.get(bear)!.y).toBeCloseTo(bear.y);
    expect(Math.hypot(w.get(bear)!.x - bear.wander!.x, w.get(bear)!.z - bear.wander!.z)).toBeLessThan(bear.wander!.r + 60);
  });
});

describe("K4: con Doménica hace lo que dice su trato", () => {
  it("se planta encarándola, o va hacia ella a su paso, y su figura hace la acción", () => {
    const w = new Wildlife(L.instances, animals, 320);
    run(w, 1, 0);
    const oso = animals.find((i) => i.life!.species === "Bear" && i.area !== "mar")!;
    const a0 = { ...w.get(oso)! };
    const ella = { x: a0.x + 40, z: a0.z };
    w.tratos = new Map([[oso, { haciendo: "amenazar-humano", verb: "bufa", speed: 0, encara: ella }]]);
    w.step(0.1, 1.1, 0);
    const a = w.get(oso)!;
    expect(a.haciendo).toBe("amenazar-humano");
    expect(a.label).toMatch(/: bufa$/);
    expect(a.yaw).toBeCloseTo(Math.PI / 2, 1);
    w.tratos = new Map([[oso, { haciendo: "cargar-humano", verb: "carga", hacia: ella, speed: 20, encara: ella }]]);
    const x0 = w.get(oso)!.x;
    w.step(0.5, 1.6, 0);
    expect(w.get(oso)!.x - x0).toBeCloseTo(10, 0);
  });

  it("sabe si una madre tiene su cría cerca", () => {
    const w = new Wildlife(L.instances, animals, 320);
    run(w, 1, 0);
    const madres = animals.filter((i) => animals.some((c) => c.life!.mother === L.instances.indexOf(i) && w.get(c)!.scale > 0 && w.get(c)!.stage === "cria"));
    expect(madres.length).toBeGreaterThan(0);
    expect(madres.some((m) => w.conCrias(m))).toBe(true);
    expect(w.conCrias(animals.find((i) => i.life!.species === "ArcticHare" && !madres.includes(i) && i.life!.mother !== undefined)!)).toBe(false);
  });
});

describe("K4: tras ir a por ella vuelve andando a casa, sin saltar", () => {
  it("lejos de su territorio por ella, no aparece de golpe en casa", () => {
    const w = new Wildlife(L.instances, animals, 320, planViajes(L.instances, L.towers));
    run(w, 1, 0);
    const oso = animals.find((i) => i.life!.species === "Bear" && i.area !== "mar")!;
    const home = oso.wander!;
    const lejos = { x: home.x + home.r + 150, z: home.z };
    w.tratos = new Map([[oso, { haciendo: "cargar-humano", verb: "carga", hacia: lejos, speed: 400, encara: lejos }]]);
    w.step(0.5, 1.5, 0);
    const d0 = Math.hypot(w.get(oso)!.x - home.x, w.get(oso)!.z - home.z);
    expect(d0).toBeGreaterThan(home.r + 60);
    w.tratos = new Map();
    w.step(0.1, 1.6, 0);
    const d1 = Math.hypot(w.get(oso)!.x - home.x, w.get(oso)!.z - home.z);
    expect(d1).toBeGreaterThan(d0 - 5);
    expect(d1).toBeLessThan(d0);
  });
});
