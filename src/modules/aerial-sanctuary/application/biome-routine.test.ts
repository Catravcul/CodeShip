import { describe, expect, it } from "vitest";
import { paceOf, stepRoutine, type RoutineCtx, type RoutineState } from "./biome-routine";
import { ROUTINES, INSECT_ROUTINES, REAL_ROUTINES } from "../data/bioma-rutinas";
import { BIOME_TRAITS } from "../data/bioma-conducta";

/** A flat world with a cliff band (x > 200 is steep rock) and plants every 30 m (their crowns at 12 m). */
const ctx: RoutineCtx = {
  ground: () => 0,
  ok: (x, _z, climb) => climb || x < 200,
  steep: (x) => (x > 200 ? 2 : 0),
  perch: (x, z) => ({ x: Math.round(x / 30) * 30, y: 12, z: Math.round(z / 30) * 30 }),
  hives: [{ x: 40, z: 40 }],
};

/** Runs one animal for `seconds`: the spots it stayed at, how far its track goes, its turns back, what it did. */
function run(id: string, seconds: number, night = false, len = 2, speed = 3) {
  let st: RoutineState | undefined;
  const me = { x: 0, y: 0, z: 0, yaw: 0, home: { x: 0, z: 0, r: 30 }, seed: 17, len, speed };
  let path = 0;
  let back = 0;
  let lastDir: number | undefined;
  const verbs = new Set<string>();
  const spots = new Set<string>();
  let flying = 0;
  let perched = 0;
  let walkingFlap = 0;
  let n = 0;
  for (let t = 0; t < seconds; t += 0.1) {
    const r = stepRoutine(st, ROUTINES[id]!, me, ctx, 0.1, t, night);
    st = r.state;
    const m = r.motion;
    const d = Math.hypot(m.x - me.x, m.z - me.z);
    if (d > 0.02) {
      const dir = Math.atan2(m.x - me.x, m.z - me.z);
      if (lastDir !== undefined) {
        let a = Math.abs(dir - lastDir) % (2 * Math.PI);
        if (a > Math.PI) a = 2 * Math.PI - a;
        if (a > 2.6) back++;
      }
      lastDir = dir;
    }
    path += d;
    Object.assign(me, { x: m.x, y: m.y, z: m.z, yaw: m.yaw });
    verbs.add(m.verb);
    if (!m.moving) spots.add(`${Math.round(m.x)},${Math.round(m.z)}`);
    if (m.flying) flying++;
    if (m.perched) perched++;
    if (!m.flying && m.moving && ROUTINES[id]!.how === "vuela" && m.y > 0.5) walkingFlap++;
    n++;
  }
  return { path, back, verbs, spots: spots.size, flying: flying / n, perched: perched / n, walkingFlap };
}

describe("el día de cada animal en pantalla (Berón 2026-12-07: «se quedan en sus sitios»)", () => {
  it("cada especie de dentro y de fuera tiene su rutina con fuente, y se mueve con la velocidad de sus rasgos", () => {
    for (const [id, r] of Object.entries(ROUTINES)) {
      expect(r.source.length, id).toBeGreaterThan(20);
      expect(r.day.length, id).toBeGreaterThan(0);
      expect(BIOME_TRAITS[id], id).toBeDefined();
    }
    expect(Object.keys(INSECT_ROUTINES).length).toBe(17);
    expect(Object.keys(REAL_ROUTINES).sort()).toEqual(["cucuve", "fragata", "gavilan", "iguana-marina", "iguana-terrestre", "lagartija", "pinzon", "piquero", "tortuga"]);
  });

  it("la tortuga y las iguanas (T81) pastan y caminan de verdad: recorren metros sin ir y volver paso a paso", () => {
    for (const [id, speed] of [["tortuga", 0.3], ["iguana-terrestre", 1], ["iguana-marina", 1]] as const) {
      const r = run(id, 180, false, 1, speed);
      expect(r.path, id).toBeGreaterThan(15);
      expect(r.back / 3, `${id}: vueltas atrás por minuto`).toBeLessThan(3);
      expect([...r.verbs].some((v) => /pace|pasta|come/.test(v)), id).toBe(true);
    }
  });

  it("las aves vuelan y se posan (nunca aletean por el suelo): la fragata planea en las térmicas y descansa en el manglar", () => {
    const r = run("fragata", 240, false, 1, 9);
    expect(r.flying).toBeGreaterThan(0.4);
    expect(r.perched).toBeGreaterThan(0.05);
    expect([...r.verbs].some((v) => /planea/.test(v))).toBe(true);
    for (const id of ["gavilan", "piquero", "pinzon"]) expect(run(id, 200, false, 1, 9).flying, id).toBeGreaterThan(0.2);
  });

  it("los insectos voladores van de una planta o flor a otra, comen, se posan y descansan (no se quedan en su sitio)", () => {
    for (const id of ["abeja", "abejorro", "mariposa", "mosca", "drosophila", "mariquita", "sirfido", "asilido", "libelula", "avispon"]) {
      const r = run(id, 120, false, 4, 12);
      // The dragonfly spends its day on the wing (it patrols; it rarely perches): it covers its beats.
      if (id === "libelula") expect(r.path, id).toBeGreaterThan(300);
      else expect(r.spots, `${id}: sitios distintos`).toBeGreaterThanOrEqual(3);
      expect(r.flying, id).toBeGreaterThan(0.05);
      expect(r.walkingFlap, id).toBe(0);
    }
    const bee = run("abeja", 120, false, 4.4, 14);
    expect([...bee.verbs].some((v) => /liba/.test(v))).toBe(true);
    expect([...bee.verbs].some((v) => /colmena/.test(v))).toBe(true);
  });

  it("de noche se van a dormir y se quedan quietos donde duerme su especie", () => {
    const r = run("abeja", 60, true, 4.4, 14);
    expect([...r.verbs].some((v) => /noche dentro de la colmena/.test(v))).toBe(true);
    const m = run("mariquita", 60, true, 2.8, 4);
    expect(m.perched).toBeGreaterThan(0.6);
    // The lacewing is the other way round: it flies at night and rests by day under a leaf.
    expect(run("crisopa", 60, false, 4.8, 2.4).perched).toBeGreaterThan(0.6);
    expect(run("crisopa", 120, true, 4.8, 2.4).spots).toBeGreaterThanOrEqual(3);
  });

  it("dice lo que hace mientras se queda (libar, vigilar, posado…), para que su figura haga el gesto (T9b)", () => {
    let st: RoutineState | undefined;
    const me = { x: 0, y: 0, z: 0, yaw: 0, home: { x: 0, z: 0, r: 30 }, seed: 17, len: 4.4, speed: 3 };
    const stays = new Set<string>();
    let onTheWay = 0;
    for (let t = 0; t < 300; t += 0.1) {
      const r = stepRoutine(st, ROUTINES.abeja!, me, ctx, 0.1, t, false);
      st = r.state;
      if (r.state.e < r.state.goS) {
        if (r.motion.stay) onTheWay++;
      } else stays.add(r.motion.stay ?? "");
    }
    // On the way it says nothing; once there, always what it does (a stay of its routine).
    expect(onTheWay).toBe(0);
    expect(stays.has("")).toBe(false);
    for (const s of stays) expect(ROUTINES.abeja!.day.map((b) => b.stay)).toContain(s);
    expect(stays.size).toBeGreaterThanOrEqual(2);
  });

  it("es determinista: la misma semilla, el mismo recorrido", () => {
    expect(run("tortuga", 60).path).toBeCloseTo(run("tortuga", 60).path, 6);
  });
});

describe("T19b: cómo va a su sitio (el gesto de su figura en el viaje: fauna/domain/gesto-conducta.ts)", () => {
  it("corre si su viaje dice que corre, trepa por la pared si es trepador, planea si planea; si no, nada", () => {
    expect(paceOf("vuelve corriendo a la madriguera", "anda")).toBe("correr");
    expect(paceOf("corre entre las piedras", "anda")).toBe("correr");
    expect(paceOf("sale disparado", "vuela")).toBe("correr");
    expect(paceOf("trepa por la pared de la garganta", "trepa")).toBe("trepar");
    expect(paceOf("cruza la pared de repisa en repisa", "trepa")).toBe("trepar");
    expect(paceOf("planea de un pino a otro con la membrana abierta", "anda")).toBe("planear");
    expect(paceOf("planea sobre la pradera", "vuela")).toBe("planear");
    expect(paceOf("sube la ladera con el rebaño", "trepa")).toBeUndefined();
    expect(paceOf(undefined, "anda")).toBeUndefined();
  });
  it("en el viaje la rutina lo dice (la lagartija corre a esconderse de noche) y al llegar, su estancia", () => {
    let st: RoutineState | undefined;
    const me = { x: 0, y: 0, z: 0, yaw: 0, home: { x: 30, z: 0, r: 5 }, seed: 3, len: 0.5, speed: 1 };
    const paces = new Set<string | undefined>();
    for (let t = 0; t < 20; t += 0.1) {
      const r = stepRoutine(st, REAL_ROUTINES.lagartija!, me, ctx, 0.1, t, true);
      st = r.state;
      if (r.motion.moving) paces.add(r.motion.pace);
      Object.assign(me, { x: r.motion.x, z: r.motion.z });
    }
    expect(paces.has("correr")).toBe(true);
  });
});
