import { describe, expect, it } from "vitest";
import { ACCELERATE_X, FLY_GEARS, GRAVITY_CONTROL, GravityControl, gravWorld, qApply, qFromTo, worldYaw, IDENTITY, UP, type Field, type GravInput } from "./gravity-control";
import type { Body, WalkWorld } from "./walk";

/**
 * A room of the control's tests: a floor at 0 (x −50..50, z −50..50), a wall along z = −20 (its face towards +z) up to
 * 30 m, a low box on the floor and a roof at 40 m; a pool at x 30..40.
 */
const W: WalkWorld = {
  floors: [{ id: "suelo", x0: -50, x1: 29, z0: -50, z1: 50, y: 0, area: "suelo" }],
  waters: [{ id: "piscina", x0: 30, x1: 40, z0: 0, z1: 10, yBottom: -4, yTop: 0, area: "piscina" }],
  solids: [
    { x0: -50, x1: 50, z0: -24, z1: -20, y0: -1, y1: 30 },
    { x0: 10, x1: 14, z0: 10, z1: 14, y0: 0, y1: 3 },
  ],
};
const ROOF: Field = { id: "techo", sign: -1, heightAt: () => 40 };
const world = () => gravWorld(W, ROOF);
const at = (x: number, y: number, z: number): Body => ({ x, y, z, motion: "gravedad", area: "suelo" });
const still: GravInput = { forward: 0, right: 0, yaw: 0, up: false, down: false };
const ahead: GravInput = { ...still, forward: 1 };
const run = (g: GravityControl, s: number, i: GravInput) => {
  let last;
  for (let t = 0; t < s; t += 0.05) {
    last = g.step(0.05, i);
    if (last.walk) return last;
  }
  return last;
};

describe("rotaciones del marco", () => {
  it("el giro más corto lleva un vector a otro, también al opuesto", () => {
    const n = { x: 0, y: 0, z: 1 };
    const r = qApply(qFromTo(UP, n), UP);
    expect(r.z).toBeCloseTo(1, 6);
    const down = qApply(qFromTo(UP, { x: 0, y: -1, z: 0 }), UP);
    expect(down.y).toBeCloseTo(-1, 6);
  });
  it("el yaw del mundo sale del yaw en su marco", () => {
    expect(worldYaw(IDENTITY, 0.7)).toBeCloseTo(0.7, 6);
  });
});

describe("control gravitatorio (ficción): caminar por paredes y techos, volar y caer", () => {
  it("apagado no se pega a la pared ni despega", () => {
    const g = new GravityControl(world, 1.4);
    expect(g.attachAhead(at(0, 0, -19.6), 0)).toBe(false);
    expect(g.takeOff(at(0, 0, 0))).toBe(false);
  });

  it("encendido, al andar contra la pared su abajo pasa a ser la pared y sube por ella", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    expect(g.attachAhead(at(0, 0, -19.6), 0)).toBe(true);
    expect(g.state).toBe("pared");
    expect(g.up.z).toBeCloseTo(1, 6);
    expect(g.at.z).toBeCloseTo(-20, 6);
    const y0 = g.at.y;
    // The camera's forward (yaw 0) was into the wall: on the wall it is up the wall.
    run(g, 2, ahead);
    expect(g.state).toBe("pared");
    expect(g.at.y).toBeCloseTo(y0 + 2.8, 1);
    expect(g.at.z).toBeCloseTo(-20, 6);
  });

  it("de la pared pasa al techo al llegar arriba y anda cabeza abajo", () => {
    const W2: WalkWorld = { ...W, solids: [{ x0: -50, x1: 50, z0: -24, z1: -20, y0: -1, y1: 50 }] };
    const g = new GravityControl(() => gravWorld(W2, ROOF), 1.4);
    g.toggle(true);
    g.attachAhead(at(0, 38.5, -19.6), 0);
    run(g, 3, ahead);
    expect(g.contact?.kind).toBe("campo");
    expect(g.up.y).toBeCloseTo(-1, 3);
    const z = g.at.z;
    run(g, 2, ahead);
    expect(g.at.y).toBeCloseTo(40, 6);
    expect(g.at.z).toBeGreaterThan(z + 2);
  });

  it("despega del suelo (A), sube, avanza en 3D y se posa en la pared que encuentra", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    expect(g.takeOff(at(0, 0, 0), 0)).toBe(true);
    expect(g.state).toBe("vuelo");
    run(g, 3, { ...still, up: true });
    expect(g.at.y).toBeGreaterThan(5);
    const r = run(g, 8, ahead);
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("pared");
    expect(g.at.z).toBeCloseTo(-20, 3);
    expect(g.up.z).toBeCloseTo(1, 6);
  });

  it("la velocidad de vuelo crece con su aceleración y no pasa de su máximo", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.takeOff(at(0, 0, 30), Math.PI);
    run(g, 0.5, { ...still, up: true, forward: 1 });
    expect(Math.hypot(g.v.x, g.v.z)).toBeLessThan(2);
    run(g, 2, { ...still, up: true, forward: 1 });
    expect(Math.hypot(g.v.x, g.v.y, g.v.z)).toBeLessThanOrEqual(Math.hypot(8, 5) + 1e-6);
  });

  it("al bajar volando sobre un suelo vuelve a andar (con su yaw)", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.takeOff(at(0, 0, 0), 0.3);
    run(g, 1, { ...still, up: true });
    const r = run(g, 10, { ...still, down: true });
    expect(r?.walk?.body).toMatchObject({ motion: "gravedad", y: 0, area: "suelo" });
    expect(g.state).toBe("suelo");
    expect(g.handBack(0.3).yaw).toBeCloseTo(0.3, 6);
  });

  it("se posa encima de una caja: el control la sostiene ahí y, al apagarlo, esa cara es un suelo para andar", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.takeOff(at(12, 0, 16), 0);
    run(g, 2.5, { ...still, up: true });
    run(g, 1, ahead);
    const r = run(g, 10, { ...still, down: true });
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("pared");
    expect(g.at.y).toBeCloseTo(3, 6);
    expect(g.standingFloor("caja")).toMatchObject({ y: 3, x0: 10, x1: 14, area: "caja" });
  });

  it("volando al agua, nada", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.takeOff(at(35, 0, 5), 0);
    const r = run(g, 6, { ...still, down: true });
    expect(r?.walk?.body).toMatchObject({ motion: "agua", area: "piscina" });
  });

  it("en la pared sube un escalón y rodea el canto de una caja", () => {
    const W3: WalkWorld = { ...W, solids: [...W.solids, { x0: -2, x1: 2, z0: -20, z1: -19.7, y0: 3, y1: 6 }] };
    const g = new GravityControl(() => gravWorld(W3, ROOF), 1.4);
    g.toggle(true);
    g.attachAhead(at(0, 0, -19.6), 0);
    run(g, 2, ahead);
    // A step of 0,3 m over the wall: she is on it.
    expect(g.at.z).toBeCloseTo(-19.7, 6);
    run(g, 3, ahead);
    // Past its top edge (y 6) the step's face ends: down onto the wall again.
    expect(g.at.y).toBeGreaterThan(6);
    expect(g.at.z).toBeCloseTo(-20, 6);
  });

  it("desde la pared, A la suelta: vuela, empujada fuera de ella", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.attachAhead(at(0, 0, -19.6), 0);
    expect(g.takeOff()).toBe(true);
    expect(g.state).toBe("vuelo");
    expect(g.up.y).toBeCloseTo(1, 6);
    run(g, 0.5, still);
    expect(g.at.z).toBeGreaterThan(-19.7);
  });

  it("handBack devuelve un yaw del mundo y la deja en estado de suelo", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.attachAhead(at(0, 0, -19.6), 0);
    // Looking down the wall in her frame (yaw π) is looking at the floor's +z: world yaw π.
    expect(Math.abs(Math.cos(g.handBack(Math.PI).yaw - Math.PI))).toBeCloseTo(1, 3);
    expect(g.state).toBe("suelo");
  });
});

describe("marchas de vuelo (x1, x3, x6, x9; Berón 2026-11-28)", () => {
  it("las flechas suben y bajan la marcha sin dar la vuelta; aterrizar la recuerda", () => {
    expect(FLY_GEARS).toEqual([1, 3, 6, 9]);
    const g = new GravityControl(world, 1.4);
    expect(g.gear).toBe(1);
    expect(g.shiftGear(-1)).toBe(1);
    expect([g.shiftGear(1), g.shiftGear(1), g.shiftGear(1), g.shiftGear(1)]).toEqual([3, 6, 9, 9]);
    expect(g.shiftGear(-1)).toBe(6);
    g.toggle(true);
    g.takeOff(at(0, 0, 0), 0);
    g.handBack(0);
    g.toggle(false);
    expect(g.gear).toBe(6);
  });

  it("en x9 llega a 72 m/s en horizontal en unos 3 s, y al soltar el joystick frena en poco más de 1 s", () => {
    // Far from everything: an empty world.
    const open = new GravityControl(() => gravWorld({ floors: [], waters: [], solids: [] }), 1.4);
    open.toggle(true);
    for (let k = 0; k < 3; k++) open.shiftGear(1);
    open.takeOff(at(0, 100, 0), 0);
    run(open, 3, ahead);
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(GRAVITY_CONTROL.flyMs * 9, 0);
    run(open, 1.3, still);
    expect(Math.hypot(open.v.x, open.v.y, open.v.z)).toBeLessThan(0.5);
  });

  it("al bajar de marcha en el aire frena hasta la nueva enseguida", () => {
    const open = new GravityControl(() => gravWorld({ floors: [], waters: [], solids: [] }), 1.4);
    open.toggle(true);
    for (let k = 0; k < 3; k++) open.shiftGear(1);
    open.takeOff(at(0, 100, 0), 0);
    run(open, 4, ahead);
    for (let k = 0; k < 3; k++) open.shiftGear(-1);
    run(open, 1.2, ahead);
    expect(Math.hypot(open.v.x, open.v.z)).toBeLessThanOrEqual(GRAVITY_CONTROL.flyMs + 1e-6);
  });

  it("en x9, con cuadros largos y un mundo que solo ve lo cercano (WalkIndex), se posa en la pared y no la atraviesa", () => {
    // Only what is within 6 m of the point asked for (as the walk index gives the cells round her).
    const near = (p: { x: number; y: number; z: number }): WalkWorld => ({ floors: [], waters: [], solids: W.solids.filter((s) => p.z - s.z1 < 6 && s.z0 - p.z < 6) });
    const g = new GravityControl((p) => gravWorld(near(p)), 1.4);
    g.toggle(true);
    for (let k = 0; k < 3; k++) g.shiftGear(1);
    g.takeOff(at(0, 10, 40), 0);
    let r;
    for (let t = 0; t < 6 && g.state === "vuelo"; t += 0.25) r = g.step(0.25, ahead);
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("pared");
    expect(g.at.z).toBeCloseTo(-20, 3);
  });
});

describe("del agua al vuelo y Acelerar (Berón 2026-12-07: «no se puede pasar a volar desde el nado»)", () => {
  const swimming = (x: number, y: number, z: number): Body => ({ x, y, z, motion: "agua", area: "piscina" });

  it("nadando en la superficie, A despega como desde el suelo: sale del agua y sigue volando", () => {
    const g = new GravityControl(world, 1.4);
    expect(g.takeOff(swimming(35, -1.45, 5), 0)).toBe(false);
    g.toggle(true);
    expect(g.takeOff(swimming(35, -1.45, 5), 0)).toBe(true);
    expect(g.state).toBe("vuelo");
    const r = run(g, 1.5, still);
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("vuelo");
    expect(g.at.y).toBeGreaterThanOrEqual(0);
  });

  it("buceando en el fondo, despega: sube hasta salir del agua sin que el agua la vuelva a coger", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    expect(g.takeOff(swimming(35, -4, 5), 0)).toBe(true);
    const r = run(g, 3, ahead);
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("vuelo");
    expect(g.at.y).toBeGreaterThanOrEqual(0);
  });

  it("fuera del agua, volando hacia abajo vuelve a nadar", () => {
    const g = new GravityControl(world, 1.4);
    g.toggle(true);
    g.takeOff(swimming(35, -1.45, 5), 0);
    run(g, 1.5, still);
    const r = run(g, 6, { ...still, down: true });
    expect(r?.walk?.body).toMatchObject({ motion: "agua", area: "piscina" });
  });

  it("Acelerar multiplica la velocidad del vuelo (y la de la marcha) por el factor del crol rápido", () => {
    expect(ACCELERATE_X).toBeCloseTo(2 / 0.9, 6);
    const open = new GravityControl(() => gravWorld({ floors: [], waters: [], solids: [] }), 1.4);
    open.toggle(true);
    open.takeOff(at(0, 100, 0), 0);
    run(open, 5, { ...ahead, fast: true });
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(GRAVITY_CONTROL.flyMs * ACCELERATE_X, 0);
    open.shiftGear(1);
    run(open, 5, { ...ahead, fast: true });
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(GRAVITY_CONTROL.flyMs * 3 * ACCELERATE_X, 0);
    run(open, 2, ahead);
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(GRAVITY_CONTROL.flyMs * 3, 0);
  });
});
