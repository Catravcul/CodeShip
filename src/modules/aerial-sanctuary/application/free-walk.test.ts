import { describe, expect, it } from "vitest";
import { FreeWalk, CLIMB_S, STRIDE_MAX_HZ } from "./free-walk";
import { airAt, surfaceAbove, SWIM_DEPTH_M, type Body, type WalkWorld } from "../domain/walk";
import { ACCELERATE_X, SPRINT_MS, SWIM_EASY_MS, SWIM_SPRINT_MS } from "@modules/sanctuary-one/domain/effort";

/** A floor at 0, a high floor at 12 with no railing, a box to climb and a pool. */
const W: WalkWorld = {
  floors: [
    { id: "suelo", x0: -19, x1: 50, z0: -50, z1: 50, y: 0, area: "suelo" },
    { id: "piso", x0: 10, x1: 30, z0: -10, z1: 10, y: 12, area: "piso" },
  ],
  waters: [{ id: "piscina", x0: -40, x1: -20, z0: -10, z1: 10, yBottom: -3, yTop: 0, area: "piscina" }],
  solids: [{ x0: -2, x1: 2, z0: -6, z1: -4, y0: 0, y1: 1.5 }],
};
const at = (x: number, y: number, z: number, area = "suelo"): Body => ({ x, y, z, motion: "gravedad", area });
const run = (w: FreeWalk, b: Body, s: number, i: { forward: number; right: number; yaw: number; pitch: number; run: boolean; gear?: number; boost?: number } = { forward: 1, right: 0, yaw: 0, pitch: 0, run: false }) => {
  for (let t = 0; t < s; t += 0.05) {
    const c = w.carry(0.05, b);
    b = c.body;
    if (!c.busy) b = w.move(0.05, b, i);
  }
  return b;
};

describe("andar, correr, saltar, trepar y caer: lo mismo en cada nivel con gravedad", () => {
  it("anda a su paso y con Correr esprinta (domain/effort.ts)", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    expect(run(w, at(0, 0, 20), 1).z).toBeCloseTo(20 - 1.6, 1);
    expect(run(w, at(0, 0, 20), 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true }).z).toBeCloseTo(20 - SPRINT_MS, 0);
  });

  it("corriendo, la marcha multiplica el esprint (x3: el triple; ronda 5); andando no cuenta", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    expect(run(w, at(0, 0, 40), 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true, gear: 3 }).z).toBeCloseTo(40 - 3 * SPRINT_MS, 0);
    expect(run(w, at(0, 0, 20), 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: false, gear: 9 }).z).toBeCloseTo(20 - 1.6, 1);
  });

  it("T31: un hechizo en su cuerpo (boost) la hace andar más deprisa", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    expect(run(w, at(0, 0, 20), 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: false, boost: 1.5 }).z).toBeCloseTo(20 - 1.6 * 1.5, 1);
  });

  it("llevada a otro sitio de golpe (el «Ir» del Mapa), ni la caída ni la trepada la devuelven", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    w.fallFrom(at(0, 30, 40));
    expect(w.startClimb(at(0, 0, -3.4), 0)).toBe(true);
    w.moved();
    expect(w.falling || w.climbing).toBe(false);
    expect(run(w, at(0, 0, 20), 1, { forward: 0, right: 0, yaw: 0, pitch: 0, run: false })).toMatchObject({ x: 0, y: 0, z: 20 });
  });

  it("salta solo con los pies en el suelo, y el salto acaba", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    const b = at(0, 0, 20);
    expect(w.startJump(b, false, false)).toBe(true);
    expect(w.startJump(b, false, false)).toBe(false);
    run(w, b, 0.4, { forward: 0, right: 0, yaw: 0, pitch: 0, run: false });
    expect(w.jump?.height).toBeGreaterThan(0.2);
    run(w, b, 1.2, { forward: 0, right: 0, yaw: 0, pitch: 0, run: false });
    expect(w.jump).toBeUndefined();
    expect(w.startJump({ ...b, motion: "agua" }, false, false)).toBe(false);
  });

  it("el salto la lleva de verdad: de pie, quieta, solo sube; andando, un salto de longitud; corriendo, más lejos (Berón 2026-11-28)", () => {
    const still = { forward: 0, right: 0, yaw: 0, pitch: 0, run: false };
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    w.startJump(at(0, 0, 20), false, false);
    expect(run(w, at(0, 0, 20), 1.2, still)).toMatchObject({ x: 0, z: 20 });
    const broad = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    broad.startJump(at(0, 0, 20), true, false);
    const d = 20 - run(broad, at(0, 0, 20), 1.2, still).z;
    expect(d).toBeGreaterThan(1.5);
    expect(d).toBeLessThan(2.1);
    const long = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    long.startJump(at(0, 0, 20), true, true);
    expect(20 - run(long, at(0, 0, 20), 1.2, still).z).toBeGreaterThan(3.5);
    // A wall stops the carry: the box from z −4 to −6.
    const wall = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    wall.startJump(at(0, 0, -2.5), true, true);
    expect(run(wall, at(0, 0, -2.5), 1.2, still).z).toBeGreaterThan(-4);
  });

  it("saltando desde el borde de un piso sale al aire y cae abajo; si la caída pasa del límite, vuelve a donde saltó", () => {
    const still = { forward: 0, right: 0, yaw: 0, pitch: 0, run: false };
    const east = Math.PI * 1.5; // facing +x
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 }, east);
    const edge = at(29.5, 12, 0, "piso");
    w.startJump(edge, true, false);
    const b = run(w, edge, 3, still);
    expect(b.y).toBe(0);
    expect(b.x).toBeGreaterThan(30);
    const safe = new FreeWalk(() => W, { walk: 1.6, swim: 2.2, maxDrop: 10 }, east);
    safe.startJump(edge, true, false);
    expect(run(safe, edge, 3, still)).toMatchObject({ y: 12, x: 29.5 });
  });

  it("trepa a la caja de delante y puede andar por encima", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    const b = at(0, 0, -3.4);
    expect(w.startClimb(b, 0)).toBe(true);
    const c = run(w, b, CLIMB_S + 0.1, { forward: 0, right: 0, yaw: 0, pitch: 0, run: false });
    expect(c.y).toBeCloseTo(1.5, 5);
    expect(w.climbed.length).toBe(1);
  });

  it("con «Seis manos» (T48) trepa más alto y más deprisa: la caja de 4 m, en la mitad de tiempo", () => {
    const alto: WalkWorld = { ...W, solids: [{ x0: -2, x1: 2, z0: -6, z1: -4, y0: 0, y1: 4 }] };
    const w = new FreeWalk(() => alto, { walk: 1.6, swim: 2.2 });
    const b = at(0, 0, -3.4);
    expect(w.climbAhead(b, 0)).toBeUndefined();
    expect(w.startClimb(b, 0)).toBe(false);
    const manos = { maxM: 5.2, rapidez: 2 };
    expect(w.climbAhead(b, 0, manos.maxM)?.y).toBe(4);
    expect(w.startClimb(b, 0, manos)).toBe(true);
    const c = run(w, b, CLIMB_S / 2 + 0.06, { forward: 0, right: 0, yaw: 0, pitch: 0, run: false });
    expect(c.y).toBeCloseTo(4, 5);
  });

  it("del borde de un piso cae al suelo, y no si la caída pasa de su límite", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    const edge = at(29.9, 12, 0, "piso");
    const east = { forward: 0, right: 1, yaw: 0, pitch: 0, run: false };
    const b = run(w, edge, 3, east);
    expect(b.y).toBe(0);
    const safe = new FreeWalk(() => W, { walk: 1.6, swim: 2.2, maxDrop: 10 });
    expect(run(safe, edge, 3, east)).toMatchObject({ y: 12, area: "piso" });
  });

  it("el límite de la caída puede depender de dónde salta y adónde cae (los pisos del santuario 3 sí se tiran)", () => {
    const edge = at(29.9, 12, 0, "piso");
    const east = { forward: 0, right: 1, yaw: 0, pitch: 0, run: false };
    // From the floor's area there is no limit; elsewhere, 10 m.
    const byPlace = new FreeWalk(() => W, { walk: 1.6, swim: 2.2, maxDrop: (from) => (from.area === "piso" ? Infinity : 10) });
    expect(run(byPlace, edge, 3, east).y).toBe(0);
    const closed = new FreeWalk(() => W, { walk: 1.6, swim: 2.2, maxDrop: () => 10 });
    expect(run(closed, edge, 3, east)).toMatchObject({ y: 12, area: "piso" });
  });

  it("nada en el agua, y con Correr nada más deprisa", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 1 });
    const b: Body = { x: -30, y: -1.45, z: 5, motion: "agua", area: "piscina" };
    const slow = run(w, b, 1);
    const fast = run(w, b, 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true });
    expect(slow.motion).toBe("agua");
    expect(b.z - fast.z).toBeGreaterThan(b.z - slow.z);
  });
  it("nadando, Acelerar es el crol rápido: de 0,9 a 2,0 m/s (real); a otro paso, el mismo factor", () => {
    const w = new FreeWalk(() => W, { walk: 1.4, swim: SWIM_EASY_MS });
    const b: Body = { x: -30, y: -1.45, z: 9, motion: "agua", area: "piscina" };
    const fast = run(w, b, 2, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true, gear: 9 });
    expect(b.z - fast.z).toBeCloseTo(2 * SWIM_SPRINT_MS, 1);
    expect(SWIM_SPRINT_MS).toBe(2);
    const quick = new FreeWalk(() => W, { walk: 1.6, swim: 1.5 });
    expect(b.z - run(quick, b, 2, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true }).z).toBeCloseTo(2 * 1.5 * ACCELERATE_X, 1);
  });
  it("nadando y buceando también hay marchas (Berón 2026-12-07 18:02), su propia escalera: el nado y el crol × la marcha", () => {
    const w = new FreeWalk(() => W, { walk: 1.4, swim: SWIM_EASY_MS });
    const b: Body = { x: -30, y: -1.45, z: 9, motion: "agua", area: "piscina" };
    expect(w.swimGear).toBe(1);
    expect(w.shiftSwimGear(1)).toBe(3);
    // La marcha de correr no cuenta en el agua (la que viene en la entrada tampoco): la de nado, sí.
    expect(w.gear).toBe(1);
    expect(b.z - run(w, b, 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: false, gear: 9 }).z).toBeCloseTo(3 * SWIM_EASY_MS, 1);
    expect(b.z - run(w, b, 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true }).z).toBeCloseTo(3 * SWIM_SPRINT_MS, 1);
    w.shiftSwimGear(1);
    w.shiftSwimGear(1);
    expect(w.shiftSwimGear(1)).toBe(9);
    expect(w.shiftSwimGear(-1)).toBe(6);
  });
  it("sale del agua por una puerta alta sin bajar hasta el suelo: cae al piso (Berón 2026-11-20)", () => {
    // A water trunk to x = 0, its wall to x = 1 with a 7 × 7 m doorway, the floor beyond.
    const T: WalkWorld = {
      floors: [{ id: "piso", x0: 0.4, x1: 20, z0: -10, z1: 10, y: 0, area: "piso" }],
      waters: [{ id: "tronco", x0: -20, x1: 0, z0: -10, z1: 10, yBottom: -20, yTop: 30, area: "tronco", open: true }],
      solids: [
        { x0: 0, x1: 1, z0: -10, z1: -3.5, y0: -20, y1: 30 },
        { x0: 0, x1: 1, z0: 3.5, z1: 10, y0: -20, y1: 30 },
        { x0: 0, x1: 1, z0: -3.5, z1: 3.5, y0: 7, y1: 30 },
        { x0: 0, x1: 1, z0: -3.5, z1: 3.5, y0: -20, y1: 0 },
      ],
    };
    const east = { forward: 1, right: 0, yaw: -Math.PI / 2, pitch: 0, run: false };
    for (const [y, z] of [[3, 0], [6, 0], [6, 3]] as const) {
      const w = new FreeWalk(() => T, { walk: 1.6, swim: 1.5 });
      expect(run(w, { x: -1, y, z, motion: "agua", area: "tronco" }, 4, east)).toMatchObject({ y: 0, motion: "gravedad", area: "piso" });
    }
    // Against a wall with no doorway she stays in the water.
    const w = new FreeWalk(() => T, { walk: 1.6, swim: 1.5 });
    expect(run(w, { x: -1, y: 3, z: 7, motion: "agua", area: "tronco" }, 3, east).motion).toBe("agua");
  });
});

describe("agua en capas (el globo del santuario 1, Berón 2026-11-22)", () => {
  const layers = [0, 8, 16].map((y0) => ({ id: `capa-${y0}`, x0: -4, x1: 4, z0: -4, z1: 4, yBottom: y0, yTop: y0 + 8, area: "globo" }));
  const w = { floors: [], solids: [], waters: layers };
  it("la superficie es la de la capa más alta apilada", () => {
    expect(surfaceAbove(w, layers[0]!, 0, 0)).toBe(24);
  });
  it("mirando arriba se nada de una capa a otra, y se avanza menos", () => {
    const walk = new FreeWalk(() => w, { walk: 1.6, swim: 1.2 }, 0);
    let b: Body = { x: 0, y: 2, z: 0, motion: "agua", area: "globo" };
    for (let k = 0; k < 150; k++) b = walk.move(0.1, b, { forward: 1, right: 0, yaw: 0, pitch: 1.4, run: false });
    expect(b.y).toBeGreaterThan(18);
    expect(Math.abs(b.z)).toBeLessThan(4);
  });
  it("falls off an edge pushed slantwise against it, sliding along it (Berón 2026-11-24)", () => {
    const w: WalkWorld = { floors: [{ id: "alto", area: "alto", y: 10, x0: -10, x1: 10, z0: -10, z1: 10 }, { id: "bajo", area: "bajo", y: 0, x0: -50, x1: 50, z0: -50, z1: 50 }], waters: [], solids: [] };
    const walk = new FreeWalk(() => w, { walk: 1.6, swim: 1 }, 0);
    let b: Body = { x: 0, y: 10, z: -9.9, motion: "gravedad", area: "alto" };
    // Forward is −z; 25° to the right of straight out over the −z edge.
    const yaw = -0.44;
    let fell = false;
    for (let t = 0; t < 3 && !fell; t += 0.1) {
      const c = walk.carry(0.1, b);
      b = c.body;
      fell = walk.falling || b.y < 10;
      if (!c.busy) b = walk.move(0.1, b, { forward: 1, right: 0, yaw, pitch: 0, run: false });
    }
    expect(fell).toBe(true);
  });
  it("al soltarse en el aire (el control gravitatorio apagado) cae al suelo de debajo", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    const b = w.fallFrom(at(0, 20, 30));
    expect(w.falling).toBe(true);
    expect(run(w, b, 3, { forward: 0, right: 0, yaw: 0, pitch: 0, run: false }).y).toBe(0);
    expect(w.fallFrom(at(0, 0.3, 30)).y).toBe(0);
  });
  it("D112: otra cosa puede llevarse su caída (la caída real fuera del reino del 3): deja de caer y no aterriza", () => {
    const w = new FreeWalk(() => W, { walk: 1.6, swim: 2.2 });
    const b = w.fallFrom(at(0, 20, 30));
    expect(w.falling).toBe(true);
    w.stopFall();
    expect(w.falling).toBe(false);
    expect(w.landing).toBe(false);
    expect(w.carry(0.1, b)).toEqual({ body: b, busy: false });
  });
});

describe("empujando contra un mueble no cae por el suelo", () => {
  it("rozando la esquina de un banco sobre un piso, con el lago muy abajo, sigue en el piso (PX-51: cayó al lago desde el criadero)", () => {
    // A floor at 12 over a lake (a floor of the hall over its water), a bench 0,9 m high on it.
    const P: WalkWorld = {
      floors: [{ id: "piso", x0: 10, x1: 30, z0: -10, z1: 10, y: 12, area: "piso" }],
      waters: [{ id: "lago", x0: -50, x1: 50, z0: -50, z1: 50, yBottom: -40, yTop: -0.25, area: "lago" }],
      solids: [{ x0: 20, x1: 21.05, z0: 0, z1: 1.5, y0: 12, y1: 12.9 }],
    };
    const fell: string[] = [];
    // Toward the east (yaw −π/2), a little slantwise, from beside its corner: she slides past it and walks on.
    for (let z = -0.5; z < 0.6; z += 0.05)
      for (let a = -0.6; a <= 0.6; a += 0.05) {
        const w = new FreeWalk(() => P, { walk: 1.4, swim: 0.9 });
        let b = at(19.65, 12, z, "piso");
        for (let t = 0; t < 2; t += 1 / 60) {
          const c = w.carry(1 / 60, b);
          b = c.body;
          if (!c.busy) b = w.move(1 / 60, b, { forward: 1, right: 0, yaw: -Math.PI / 2 + a, pitch: 0, run: false });
        }
        if (b.y !== 12) fell.push(`z ${z.toFixed(2)} · ${a.toFixed(2)} rad → y ${b.y.toFixed(1)}`);
      }
    expect(fell).toEqual([]);
  });
});

describe("la nave llena de agua (D59, D60): se entra nadando en una burbuja de aire por cualquier punto", () => {
  const nave: WalkWorld = { floors: [], solids: [], waters: [{ id: "nave", x0: -100, x1: 100, z0: -100, z1: 100, yBottom: -100, yTop: 100, area: "nave", ball: { x: 0, y: 0, z: 0, r: 99 }, air: [{ x: 0, y: 0, z: -30, r: 10 }] }] };
  it("nadando de lado contra su piel entra, cae al agua de su fondo y nada allí con la cabeza en el aire", () => {
    const w = new FreeWalk(() => nave, { walk: 1.4, swim: 2 });
    let b: Body = { x: 0, y: 0, z: 0, motion: "agua", area: "nave" };
    for (let t = 0; t < 30 && b.z > -21; t += 0.05) {
      const c = w.carry(0.05, b);
      b = c.body;
      if (!c.busy) b = w.move(0.05, b, { forward: 1, right: 0, yaw: 0, pitch: 0, run: false });
    }
    expect(b.z).toBeLessThan(-21);
    expect(b.motion).toBe("agua");
    expect(airAt(nave, b.x, b.y + SWIM_DEPTH_M + 0.1, b.z)).toBeDefined();
  });
});

describe("T79 (D101): las marchas no hacen saltar el paso ni la cámara", () => {
  const big: WalkWorld = { floors: [{ id: "suelo", x0: -2000, x1: 2000, z0: -2000, z1: 2000, y: 0, area: "suelo" }], waters: [], solids: [] };
  const ciclosPorS = (gear: number) => {
    const w = new FreeWalk(() => big, { walk: 1.6, swim: 2.2 });
    const s0 = w.stride;
    run(w, at(0, 0, 1500), 1, { forward: 1, right: 0, yaw: 0, pitch: 0, run: true, gear });
    return (w.stride - s0) / (2 * Math.PI);
  };

  it("x1 sigue siendo su zancada real (~2,25 ciclos/s); x3–x9 no pasan de STRIDE_MAX_HZ (antes, a x9, 20 ciclos/s: a 30–60 fps las piernas y el vaivén de la cámara saltaban al azar)", () => {
    expect(ciclosPorS(1)).toBeCloseTo((SPRINT_MS * 2.2) / (2 * Math.PI), 1);
    for (const g of [3, 6, 9]) expect(ciclosPorS(g)).toBeLessThanOrEqual(STRIDE_MAX_HZ + 1e-6);
    expect(ciclosPorS(9)).toBeGreaterThan(ciclosPorS(1));
  });

  it("el vaivén de la cabeza al correr se escala con la altura de sus ojos (en forma de insecto, más bajo)", () => {
    const w = new FreeWalk(() => big, { walk: 1.6, swim: 2.2 });
    w.stride = 1;
    const humana = w.feel(true).dip;
    const insecto = w.feel(true, 0.5).dip;
    expect(insecto).toBeCloseTo(humana * 0.5, 6);
  });
});
