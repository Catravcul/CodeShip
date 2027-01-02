import { describe, expect, it } from "vitest";
import { IMPULSO, Impulsos, posturaVuelo, rumboDe, type Impulso, type V3 } from "./impulso";

const vuela = (m: Impulsos, v: V3, s: number, dt = 1 / 60): Impulso[] => {
  const out: Impulso[] = [];
  for (let t = 0; t < s; t += dt) {
    const i = m.paso(dt, v);
    if (i) out.push(i);
  }
  return out;
};
const QUIETA = { x: 0, y: 0, z: 0 };

describe("volar es darse impulsos (Berón 2026-12-30)", () => {
  it("quieta en el aire se sostiene con impulsos suaves hacia arriba, de vez en cuando", () => {
    const i = vuela(new Impulsos(), QUIETA, 9.2);
    expect(i.length).toBe(6);
    for (const q of i) expect(q.hacia.y).toBe(1), expect(q.fuerza).toBeLessThan(0.5);
  });
  it("al arrancar, uno al momento, hacia cualquier lado al que vaya", () => {
    for (const v of [{ x: 8, y: 0, z: 0 }, { x: 0, y: -5, z: 0 }, { x: -4, y: 3, z: 6 }]) {
      const i = new Impulsos().paso(1 / 60, v)!;
      const l = Math.hypot(v.x, v.y, v.z);
      expect(i.hacia.x * v.x + i.hacia.y * v.y + i.hacia.z * v.z).toBeCloseTo(l, 6);
      expect(i.fuerza).toBeGreaterThan(0.6);
    }
  });
  it("para frenar, uno hacia atrás; para girar, hacia el lado al que gira", () => {
    const m = new Impulsos();
    vuela(m, { x: 0, y: 0, z: -8 }, 0.5);
    expect(vuela(m, QUIETA, 0.3)[0]!.hacia.z).toBeCloseTo(1, 6);
    const g = new Impulsos();
    vuela(g, { x: 0, y: 0, z: -8 }, 0.5);
    const i = vuela(g, { x: 8, y: 0, z: 0 }, 0.3)[0]!;
    expect(i.hacia.x).toBeGreaterThan(0.6);
    expect(i.hacia.z).toBeGreaterThan(0.6);
  });
  it("en marcha sigue dándolos hacia donde va, y nunca más seguidos que el mínimo aunque la velocidad tiemble", () => {
    const i = vuela(new Impulsos(), { x: 0, y: 0, z: -8 }, 4);
    expect(i.length).toBeGreaterThan(4);
    for (const q of i) expect(q.hacia.z).toBeLessThan(-0.9);
    const m = new Impulsos();
    let n = 0;
    for (let k = 0; k < 600; k++) if (m.paso(1 / 60, { x: k % 2 ? 9 : -9, y: 0, z: 0 })) n++;
    expect(n).toBeLessThanOrEqual(10 / IMPULSO.minimoS + 1);
  });
});

describe("el cuerpo va quieto, inclinado hacia donde lo empujan", () => {
  it("el rumbo, respecto a donde mira", () => {
    const r = rumboDe({ x: 0, y: 0, z: -5 }, 0);
    expect(r.adelante).toBeCloseTo(1, 6);
    expect(r.lado).toBeCloseTo(0, 6);
    expect(rumboDe({ x: 5, y: 0, z: 0 }, 0).lado).toBeCloseTo(1, 6);
    expect(rumboDe({ x: 5, y: 0, z: 0 }, -Math.PI / 2).adelante).toBeCloseTo(1, 6);
    expect(rumboDe({ x: 0, y: 6, z: 0 }, 1).adelante).toBeCloseTo(0, 6);
    expect(rumboDe({ x: 0.1, y: 0, z: 0 }, 0)).toEqual({ adelante: 0, lado: 0 });
  });
  it("derecho si está quieto; más inclinado si va rápido; hacia atrás y de lado también; nunca tumbado", () => {
    expect(posturaVuelo({ adelante: 0, lado: 0 }, true)).toEqual({ inclina: 0, ladea: 0 });
    const va = (adelante: number, lado: number, rapido = false) => posturaVuelo({ adelante, lado }, rapido);
    expect(va(1, 0, true).inclina).toBeGreaterThan(va(1, 0).inclina);
    expect(va(-1, 0).inclina).toBeLessThan(0);
    expect(va(0, 1).ladea).toBeGreaterThan(0);
    expect(va(0, -1).ladea).toBeLessThan(0);
    expect(va(1, 0, true).inclina).toBeLessThan(Math.PI / 3);
  });
});
