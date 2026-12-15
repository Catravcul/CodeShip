import { describe, expect, it } from "vitest";
import { CUERPOS, cuerpoEn, giroEn } from "../data/centro-galactico";
import { ESFERA } from "../data/esfera";
import { aBordo, aMarco, alCruzar, deMarco, rumboAMarco, rumboAMundo, sentidoDeMarco } from "./marco-giro";

const H = 6;
const dist = (p: { x: number; y: number; z: number }, q: { x: number; y: number; z: number }) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
const jupiter = CUERPOS.find((c) => c.id === "jupiter")!;
/** A point on Jupiter's floors (in the frame): 12 m from its middle, a bit under it. */
const enJupiter = (() => {
  const c = cuerpoEn(jupiter, 0, undefined, H).centro;
  return { x: c.x + 12, y: c.y - 20, z: c.z - 5 };
})();

describe("D8: el marco que gira con el sistema solar del 2 (domain/marco-giro.ts)", () => {
  it("aMarco y deMarco giran alrededor de la vertical del Sol y son inversos; a 0, nada cambia", () => {
    const p = { x: ESFERA.centre.x + 300, y: ESFERA.centre.y + 40, z: ESFERA.centre.z - 120 };
    expect(deMarco(p, 0)).toEqual(p);
    for (const a of [0.3, -1.2, Math.PI, 5.9]) {
      const w = deMarco(p, a);
      expect(dist(aMarco(w, a), p)).toBeLessThan(1e-9);
      // The vertical through the Sun stays; heights and distances to it too.
      expect(w.y).toBeCloseTo(p.y, 9);
      expect(Math.hypot(w.x - ESFERA.centre.x, w.z - ESFERA.centre.z)).toBeCloseTo(Math.hypot(p.x - ESFERA.centre.x, p.z - ESFERA.centre.z), 9);
    }
    expect(dist(deMarco(ESFERA.centre, 2), ESFERA.centre)).toBeLessThan(1e-9);
  });

  it("deMarco lleva cada esfera de su sitio inicial a donde está ahora (cuerpoEn), todas por igual", () => {
    for (const t of [0, 900, 7777, H * 3600 * 0.6]) {
      const a = giroEn(t, H);
      for (const c of CUERPOS) expect(dist(deMarco(cuerpoEn(c, 0, undefined, H).centro, a), cuerpoEn(c, t, undefined, H).centro), c.id).toBeLessThan(1e-6);
    }
  });

  it("un piso lleva a quien está en él: su sitio en el marco no cambia mientras el mundo gira", () => {
    const c0 = cuerpoEn(jupiter, 0, undefined, H).centro;
    const r0 = dist(enJupiter, c0);
    expect(aBordo(enJupiter)).toBe("jupiter");
    for (const t of [60, 3600, 10000, 20000]) {
      const a = giroEn(t, H);
      const w = deMarco(enJupiter, a);
      // In the world she goes round with Jupiter: always the same distance from its middle where it is now.
      expect(dist(w, cuerpoEn(jupiter, t, undefined, H).centro)).toBeCloseTo(r0, 6);
      // And in the frame she is where she was, aboard.
      expect(dist(aMarco(w, a), enJupiter)).toBeLessThan(1e-6);
    }
  });

  it("aBordo: dentro de la burbuja de una esfera en su sitio inicial; fuera, en el agua, ninguna", () => {
    for (const c of CUERPOS) expect(aBordo(cuerpoEn(c, 0).centro), c.id).toBe(c.id);
    const c = cuerpoEn(jupiter, 0).centro;
    expect(aBordo({ x: c.x, y: c.y + jupiter.radio - 0.5, z: c.z })).toBe("jupiter");
    expect(aBordo({ x: c.x, y: c.y + jupiter.radio + 0.5, z: c.z })).toBeUndefined();
    // The ship's water far from every sphere (near its wall, over the system).
    expect(aBordo({ x: ESFERA.centre.x, y: ESFERA.centre.y + ESFERA.r * 0.9, z: ESFERA.centre.z })).toBeUndefined();
  });

  it("el rumbo se arrastra con el giro: mirar a un punto del marco es mirar a ese punto en el mundo", () => {
    const a = 0.8;
    const yaw = 1.1;
    // Her forward (three.js: −sin, −cos of the yaw) in the frame, turned to the world, is her forward with yaw + a.
    const f = { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
    const w = sentidoDeMarco(f, a);
    const y2 = rumboAMundo(yaw, a);
    expect(w.x).toBeCloseTo(-Math.sin(y2), 9);
    expect(w.z).toBeCloseTo(-Math.cos(y2), 9);
    expect(rumboAMarco(rumboAMundo(yaw, a), a)).toBeCloseTo(yaw, 12);
  });

  it("entrar y salir de la burbuja no salta: el mismo sitio del mundo y la misma mirada", () => {
    const a = giroEn(5000, H);
    const c = cuerpoEn(jupiter, 0).centro;
    // Leaving: in the frame, just out of Jupiter's bubble (in the water).
    const fueraM = { x: c.x, y: c.y + jupiter.radio + 0.2, z: c.z };
    const s = alCruzar({ p: fueraM, yaw: 0.4, enMarco: true }, a);
    expect(s.enMarco).toBe(false);
    expect(dist(s.p, deMarco(fueraM, a))).toBeLessThan(1e-9);
    expect(s.yaw).toBeCloseTo(0.4 + a, 12);
    // Coming back in: in the world, just inside Jupiter's bubble where it is now.
    const dentroW = deMarco({ x: c.x, y: c.y + jupiter.radio - 0.2, z: c.z }, a);
    const e = alCruzar({ p: dentroW, yaw: s.yaw, enMarco: false }, a);
    expect(e.enMarco).toBe(true);
    expect(dist(deMarco(e.p, a), dentroW)).toBeLessThan(1e-9);
    expect(e.yaw).toBeCloseTo(0.4, 12);
    // Staying (aboard in the frame, or in the water in the world): nothing changes.
    const quieto = { p: enJupiter, yaw: 2, enMarco: true };
    expect(alCruzar(quieto, a)).toBe(quieto);
    const nadando = { p: { x: c.x, y: c.y + jupiter.radio + 30, z: c.z }, yaw: 2, enMarco: false };
    expect(alCruzar(nadando, 0)).toBe(nadando);
  });
});
