import { describe, expect, it } from "vitest";
import { ACCELERATE_X, FLY_GEARS, VUELO, VueloLibre, marchaVuelo, mundoVuelo, rutaVuelo, type Field, type VueloInput } from "./vuelo-libre";
import { ESCALA_NAVE, ESCALA_VUELO } from "../data/tallas-nave";
import { flightSpeed, route } from "@modules/sanctuary-one/domain/motion";
import type { Body, WalkWorld } from "./walk";

/**
 * La sala de las pruebas del vuelo: un suelo a 0 (x −50..29, z −50..50), una pared a lo largo de z = −20 (su cara hacia
 * +z) hasta 30 m, una caja baja sobre el suelo y un techo a 40 m; una piscina en x 30..40.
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
const world = () => mundoVuelo(W, ROOF);
const vacio = () => mundoVuelo({ floors: [], waters: [], solids: [] });
const at = (x: number, y: number, z: number): Body => ({ x, y, z, motion: "gravedad", area: "suelo" });
const still: VueloInput = { forward: 0, right: 0, yaw: 0, up: false, down: false };
const ahead: VueloInput = { ...still, forward: 1 };
const run = (g: VueloLibre, s: number, i: VueloInput) => {
  let last;
  for (let t = 0; t < s; t += 0.05) {
    last = g.step(0.05, i);
    if (last.walk) return last;
  }
  return last;
};

describe("volar sin cambio de gravedad (D40: «nos quedamos con un volar más normal y fácil de usar»)", () => {
  it("despegar la sube sola unos metros y allí se queda flotando, sin tocar nada", () => {
    const g = new VueloLibre(world);
    expect(g.state).toBe("suelo");
    expect(g.takeOff(at(0, 0, 0), 0)).toBe(true);
    expect(g.state).toBe("vuelo");
    const r = run(g, 3, still);
    expect(r?.walk).toBeUndefined();
    expect(g.at.y).toBeGreaterThanOrEqual(VUELO.despegueM - 0.05);
    expect(g.at.y).toBeLessThan(VUELO.despegueM + 1);
    // Quieta, se queda donde está.
    const y = g.at.y;
    run(g, 2, still);
    expect(g.at.y).toBeCloseTo(y, 1);
  });

  it("volando ya no despega otra vez", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0);
    expect(g.takeOff(at(0, 0, 0), 0)).toBe(false);
  });

  it("A sube, X baja y el joystick la lleva en horizontal hacia donde mira la cámara", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0);
    run(g, 3, { ...still, up: true });
    expect(g.at.y).toBeGreaterThan(8);
    const y = g.at.y;
    run(g, 2, { ...still, down: true });
    expect(g.at.y).toBeLessThan(y);
    const z = g.at.z;
    run(g, 1, { ...ahead, yaw: Math.PI });
    expect(g.at.z).toBeGreaterThan(z + 1);
  });

  it("contra una pared no se pega a ella ni la atraviesa: se queda delante y se desliza a lo largo", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0);
    run(g, 2, { ...still, up: true });
    const r = run(g, 8, ahead);
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("vuelo");
    expect(g.at.z).toBeGreaterThan(-20);
    expect(g.at.z).toBeLessThan(-20 + VUELO.radiusM + 0.2);
    // En diagonal contra ella, sigue a lo largo de la pared.
    const x = g.at.x;
    run(g, 2, { ...still, forward: 1, right: 1 });
    expect(g.at.x).toBeGreaterThan(x + 2);
    expect(g.at.z).toBeGreaterThan(-20);
  });

  it("bajo el techo no lo atraviesa", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0);
    run(g, 20, { ...still, up: true });
    expect(g.state).toBe("vuelo");
    expect(g.at.y + VUELO.midM).toBeLessThan(40);
  });

  it("T54 (D49: «no deja de volar ni aunque toque suelo»): bajando, al tocar el suelo no se posa: sigue volando a ras, sin atravesarlo", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0.3);
    run(g, 1, { ...still, up: true });
    const r = run(g, 10, { ...still, down: true });
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("vuelo");
    expect(g.at.y).toBeGreaterThanOrEqual(-0.01);
    expect(g.at.y).toBeLessThan(0.5);
    // A ras del suelo, el joystick la lleva volando (se desliza sobre él) y A la vuelve a subir.
    const z = g.at.z;
    run(g, 2, { ...ahead, down: true });
    expect(g.at.z).toBeLessThan(z - 3);
    expect(g.at.y).toBeGreaterThanOrEqual(-0.01);
    run(g, 1, { ...still, up: true });
    expect(g.at.y).toBeGreaterThan(2);
  });

  it("al posarse (`posar`: «Volar» cancelado; T56 sin ZR) baja hasta tocar el suelo y vuelve a andar", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0.3);
    run(g, 1, { ...still, up: true });
    const r = run(g, 10, { ...still, down: true, posar: true });
    expect(r?.walk?.body).toMatchObject({ motion: "gravedad", y: 0, area: "suelo" });
    expect(g.state).toBe("suelo");
  });

  it("al posarse encima de una caja, su tapa es un suelo para andar (como lo que se trepa)", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(12, 0, 16), 0);
    run(g, 2.5, { ...still, up: true });
    run(g, 1, ahead);
    const r = run(g, 10, { ...still, down: true, posar: true });
    expect(g.state).toBe("suelo");
    expect(r?.walk?.body.y).toBeCloseTo(3, 6);
    expect(r?.walk?.floor).toMatchObject({ y: 3, x0: 10, x1: 14 });
  });

  it("T54 (D49: «ni aunque esté bajo el agua»): volando al agua sigue volando dentro de ella, más despacio, y sale volando", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(35, 0, 5), 0);
    const r = run(g, 6, { ...still, down: true });
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("vuelo");
    expect(g.enAgua).toBe(true);
    expect(g.at.y).toBeLessThan(-1);
    expect(g.at.y).toBeGreaterThanOrEqual(-4.01);
    // Bajo el agua, el agua la frena: acelera y corre a `aguaX` de lo que haría en el aire.
    g.v = { x: 0, y: 0, z: 0 };
    run(g, 1, ahead);
    expect(g.enAgua).toBe(true);
    expect(Math.hypot(g.v.x, g.v.z)).toBeCloseTo(VUELO.accelMs2 * VUELO.aguaX, 1);
    run(g, 3, { ...still, up: true });
    expect(g.enAgua).toBe(false);
    expect(g.at.y).toBeGreaterThan(0);
  });

  it("al posarse en el agua, nada", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(35, 0, 5), 0);
    const r = run(g, 6, { ...still, down: true, posar: true });
    expect(r?.walk?.body).toMatchObject({ motion: "agua", area: "piscina" });
  });

  it("parar (un viaje, una compuerta) la deja en el suelo, quieta", () => {
    const g = new VueloLibre(world);
    g.takeOff(at(0, 0, 0), 0);
    run(g, 1, ahead);
    g.stop();
    expect(g.state).toBe("suelo");
    expect(g.v).toEqual({ x: 0, y: 0, z: 0 });
  });
});

describe("marchas de vuelo (x1, x3, x6, x9; Berón 2026-11-28)", () => {
  it("las marchas suben y bajan sin dar la vuelta y se recuerdan para el siguiente vuelo", () => {
    expect(FLY_GEARS).toEqual([1, 3, 6, 9]);
    const g = new VueloLibre(world);
    expect(g.gear).toBe(1);
    expect(g.shiftGear(-1)).toBe(1);
    expect([g.shiftGear(1), g.shiftGear(1), g.shiftGear(1), g.shiftGear(1)]).toEqual([3, 6, 9, 9]);
    expect(g.shiftGear(-1)).toBe(6);
    g.takeOff(at(0, 0, 0), 0);
    g.stop();
    expect(g.gear).toBe(6);
  });

  it("en x9 llega a 72 m/s en horizontal en unos 3 s, y al soltar el joystick frena en poco más de 1 s", () => {
    const open = new VueloLibre(vacio);
    for (let k = 0; k < 3; k++) open.shiftGear(1);
    open.takeOff(at(0, 100, 0), 0);
    run(open, 3, ahead);
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(VUELO.flyMs * 9, 0);
    run(open, 1.3, still);
    expect(Math.hypot(open.v.x, open.v.y, open.v.z)).toBeLessThan(0.5);
  });

  it("en x9, con cuadros largos y un mundo que solo ve lo cercano (WalkIndex), no atraviesa la pared", () => {
    const near = (p: { x: number; y: number; z: number }): WalkWorld => ({ floors: [], waters: [], solids: W.solids.filter((s) => p.z - s.z1 < 6 && s.z0 - p.z < 6) });
    const g = new VueloLibre((p) => mundoVuelo(near(p)));
    for (let k = 0; k < 3; k++) g.shiftGear(1);
    g.takeOff(at(0, 10, 40), 0);
    for (let t = 0; t < 6; t += 0.25) g.step(0.25, ahead);
    expect(g.state).toBe("vuelo");
    expect(g.at.z).toBeGreaterThan(-20);
  });

  it("Acelerar multiplica la velocidad del vuelo (y la de la marcha) por el factor del crol rápido", () => {
    expect(ACCELERATE_X).toBeCloseTo(2 / 0.9, 6);
    const open = new VueloLibre(vacio);
    open.takeOff(at(0, 100, 0), 0);
    run(open, 5, { ...ahead, fast: true });
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(VUELO.flyMs * ACCELERATE_X, 0);
    run(open, 2, ahead);
    expect(Math.hypot(open.v.x, open.v.z)).toBeCloseTo(VUELO.flyMs, 0);
  });
});

describe("del agua al vuelo (Berón 2026-12-07: «no se puede pasar a volar desde el nado»)", () => {
  const swimming = (x: number, y: number, z: number): Body => ({ x, y, z, motion: "agua", area: "piscina" });

  it("nadando en la superficie, despega: sale del agua y sigue volando", () => {
    const g = new VueloLibre(world);
    expect(g.takeOff(swimming(35, -1.45, 5), 0)).toBe(true);
    const r = run(g, 1.5, still);
    expect(r?.walk).toBeUndefined();
    expect(g.state).toBe("vuelo");
    expect(g.at.y).toBeGreaterThanOrEqual(0);
  });

  it("buceando en el fondo, despega: sube hasta salir del agua sin que el agua la vuelva a coger", () => {
    const g = new VueloLibre(world);
    expect(g.takeOff(swimming(35, -4, 5), 0)).toBe(true);
    const r = run(g, 3, ahead);
    expect(r?.walk).toBeUndefined();
    expect(g.at.y).toBeGreaterThanOrEqual(0);
  });
});

describe("despegar en lo hondo de la nave llena de agua (D60): vuela bajo el agua donde está, sin subir a la superficie", () => {
  const nave: WalkWorld = { floors: [], solids: [], waters: [{ id: "nave", x0: -500, x1: 500, z0: -500, z1: 500, yBottom: -500, yTop: 500, area: "nave", ball: { x: 0, y: 0, z: 0, r: 499 }, air: [{ x: 0, y: 60, z: 0, r: 20 }] }] };
  it("a 100 m bajo la piel de una burbuja despega unos metros y sigue en el agua; justo bajo la piel, sale a la burbuja", () => {
    const g = new VueloLibre(() => mundoVuelo(nave));
    g.takeOff({ x: 0, y: -60, z: 0, motion: "agua", area: "nave" }, 0);
    run(g, 3, still);
    expect(g.at.y).toBeLessThan(-60 + VUELO.despegueM + 1);
    expect(g.enAgua).toBe(true);
    const h = new VueloLibre(() => mundoVuelo(nave));
    h.takeOff({ x: 0, y: 40 - 1.45, z: 0, motion: "agua", area: "nave" }, 0);
    run(h, 3, still);
    expect(h.at.y).toBeGreaterThan(40);
    expect(h.enAgua).toBe(false);
  });
});

describe("D108 (T83): los suelos de cristal de las esferas del sistema solar se pisan, pero no estorban al vuelo", () => {
  // Un suelo de cristal pasable a 10 m sobre el suelo de la sala, y otro normal (de acero) al lado, a la misma altura.
  const P: WalkWorld = {
    floors: [
      { id: "suelo", x0: -50, x1: 50, z0: -50, z1: 50, y: 0, area: "suelo" },
      { id: "cristal", x0: -20, x1: 20, z0: -20, z1: 20, y: 10, area: "terraza", pasable: true },
      { id: "acero", x0: 30, x1: 45, z0: -10, z1: 10, y: 10, area: "piso" },
    ],
    waters: [],
    solids: [],
  };
  const mundo = () => mundoVuelo(P);

  it("volando hacia arriba lo atraviesa (desde abajo) y hacia abajo también; uno de acero la para", () => {
    const g = new VueloLibre(mundo);
    g.takeOff(at(0, 0, 0), 0);
    run(g, 4, { ...still, up: true });
    expect(g.at.y).toBeGreaterThan(14);
    run(g, 6, { ...still, down: true });
    expect(g.at.y).toBeLessThan(6);
    const h = new VueloLibre(mundo);
    h.takeOff(at(38, 0, 0), 0);
    run(h, 4, { ...still, up: true });
    expect(h.at.y + VUELO.midM + VUELO.radiusM).toBeLessThan(10 - 0.3 + 0.05);
  });

  it("volando de lado a su altura lo cruza sin frenar; el canto de uno de acero sí la para", () => {
    const g = new VueloLibre(mundo);
    g.takeOff(at(-30, 0, 0), 0);
    run(g, 1, still);
    // Su cuerpo a la altura de la lámina de cristal (9,7–10 m): la cruza de lado a lado.
    g.at = { ...g.at, y: 9.8 - VUELO.midM };
    g.v = { x: 0, y: 0, z: 0 };
    run(g, 10, { ...still, right: 1, yaw: 0 });
    // Pasa todo el cristal y la para el canto del suelo de acero (x = 30).
    expect(g.at.x).toBeGreaterThan(25);
    expect(g.at.x).toBeLessThan(30);
  });

  it("al posarse (bajando) sí se posa en él, y se anda", () => {
    const g = new VueloLibre(mundo);
    g.takeOff(at(0, 0, 0), 0);
    run(g, 4, { ...still, up: true });
    expect(g.at.y).toBeGreaterThan(12);
    const r = run(g, 6, { ...still, down: true, posar: true });
    expect(r?.walk?.body.y).toBeCloseTo(10, 6);
    expect(r?.walk?.body.area).toBe("terraza");
  });
});

describe("T120: los vuelos a la escala de la nave (D146: ×3)", () => {
  it("el «Ir» de antes sale con la escala 1; con la escala, todo a la vez (crucero, aceleración, arranque y giros)", () => {
    expect(rutaVuelo(1)).toEqual({ cruise: VUELO.flyMs * 6, accel: 8, start: 2, turn: 6 });
    const r3 = rutaVuelo(3);
    expect(r3.cruise).toBe(3 * VUELO.flyMs * 6);
    expect(r3.accel).toBe(24);
  });

  it("un «Ir» de punta a punta de la nave ×3 dura lo mismo que el de antes en la de ×1", () => {
    const dura = (k: number, escala: number): number => {
      const pts = [
        { x: 0, y: 0, z: 0 },
        { x: 0, y: 400 * k, z: 0, fly: true },
        { x: 1500 * k, y: 400 * k, z: 300 * k, fly: true },
        { x: 1900 * k, y: 0, z: 300 * k, fly: true },
      ];
      const r = route(pts);
      let s = 0;
      let t = 0;
      while (s < r.length && t < 1e4) {
        s += flightSpeed(r, s, rutaVuelo(escala)) * 0.02;
        t += 0.02;
      }
      return t;
    };
    const antes = dura(1, 1);
    expect(Math.abs(dura(ESCALA_VUELO.factor, ESCALA_VUELO.factor) - antes)).toBeLessThan(antes * 0.03);
    // Sin la escala, tres veces más largo (lo que veía Berón).
    expect(dura(ESCALA_VUELO.factor, 1)).toBeGreaterThan(antes * 2.5);
  });

  it("el parámetro es uno, el de la nave: ESCALA_VUELO.factor = ESCALA_NAVE.factor", () => {
    expect(ESCALA_VUELO.factor).toBe(ESCALA_NAVE.factor);
  });

  it("el vuelo libre: x1 sigue a paso humano; las marchas altas, por la escala (cruzar la nave a x9, lo de antes)", () => {
    expect(marchaVuelo(1, 3)).toBe(1);
    expect(marchaVuelo(9, 1)).toBe(9);
    expect(marchaVuelo(9, 3)).toBe(25);
    const top = (escala: number): number => {
      const g = new VueloLibre(vacio, () => escala);
      g.takeOff(at(0, 0, 0));
      g.gear = 9;
      run(g, 10, ahead);
      return Math.hypot(g.v.x, g.v.z);
    };
    expect(top(1)).toBeCloseTo(VUELO.flyMs * 9, 0);
    expect(top(3)).toBeCloseTo(VUELO.flyMs * 25, 0);
    // A x1 nada cambia (posarse en un piso de 40 m sigue siendo fácil).
    const g = new VueloLibre(vacio, () => 3);
    g.takeOff(at(0, 0, 0));
    run(g, 6, ahead);
    expect(Math.hypot(g.v.x, g.v.z)).toBeCloseTo(VUELO.flyMs, 0);
  });
});
