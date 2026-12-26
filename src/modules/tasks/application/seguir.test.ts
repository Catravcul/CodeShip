import { describe, expect, it } from "vitest";
import { puntoJunto, puntosJunto, Seguimiento, SEGUIR_LEJOS_M } from "./seguir";

describe("A1: «Ir» a un personaje con teletransporte (el 1, el 2 y el 3)", () => {
  it("aparece frente a él, a unos metros, mirándolo", () => {
    const q = { x: 10, y: 64, z: -5 };
    const p = puntoJunto(q);
    expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(2);
    expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(7);
    expect(p.y).toBe(q.y);
    // Mirándolo: el paso avanza hacia +z con yaw 0 y hacia +x con yaw π/2.
    const ahead = { x: p.x + Math.sin(p.yaw), z: p.z + Math.cos(p.yaw) };
    expect(Math.hypot(ahead.x - q.x, ahead.z - q.z)).toBeLessThan(Math.hypot(p.x - q.x, p.z - q.z));
  });

  it("si delante hay un mueble, otros 7 sitios alrededor, todos mirándolo; el primero, el de siempre", () => {
    const q = { x: 3, y: 10, z: 7 };
    const ps = puntosJunto(q);
    expect(ps.length).toBe(8);
    expect(ps[0]!.x).toBeCloseTo(puntoJunto(q).x);
    expect(ps[0]!.z).toBeCloseTo(puntoJunto(q).z);
    for (const p of ps) {
      const d = Math.hypot(p.x - q.x, p.z - q.z);
      expect(d).toBeCloseTo(Math.hypot(puntoJunto(q).x - q.x, puntoJunto(q).z - q.z));
      expect(Math.hypot(p.x + Math.sin(p.yaw) * d - q.x, p.z + Math.cos(p.yaw) * d - q.z)).toBeLessThan(1e-9);
    }
  });

  it("sin hueco aún: vuelve a aparecer a su lado si se aleja", () => {
    let q = { x: 0, y: 0, z: 0 };
    const s = new Seguimiento();
    s.empezar("Nevaeh", () => q);
    expect(s.activo).toBe(true);
    expect(s.label).toBe("Nevaeh");
    const yo = { x: 4, y: 0, z: 4 };
    expect(s.frame(0.1, false, yo)).toEqual({ q, en: undefined, lejos: false });
    q = { x: SEGUIR_LEJOS_M + 10, y: 0, z: 0 };
    expect(s.frame(0.1, false, yo)?.lejos).toBe(true);
    expect(s.activo).toBe(true);
  });

  it("O16: con su hueco, va con él cada fotograma, aunque vuele a cientos de m/s, hasta que ella mueva el joystick", () => {
    let q = { x: 1000, y: 600, z: 0 };
    const s = new Seguimiento();
    s.empezar("La abeja", () => q, { x: 1040, y: 600, z: 10 });
    let yo = { x: 1040, y: 600, z: 10 };
    for (let i = 1; i <= 10; i++) {
      // 450 m/s a 30 fotogramas/s: 15 m cada uno.
      q = { x: 1000 + 15 * i, y: 600 + i, z: 0 };
      const p = s.frame(1 / 30, false, yo)!;
      expect(p.en).toEqual({ x: q.x + 40, y: q.y, z: 10 });
      expect(p.lejos).toBe(false);
      yo = p.en!;
    }
    // Si algo la deja atrás (un muro), está lejos: la escena la pone a su lado otra vez y fija el hueco.
    q = { x: 5000, y: 600, z: 0 };
    expect(s.frame(1 / 30, false, yo)!.lejos).toBe(true);
    s.fijar({ x: 5004, y: 600, z: 4 });
    expect(s.frame(1 / 30, false, { x: 5004, y: 600, z: 4 })!.en).toEqual({ x: 5004, y: 600, z: 4 });
    // El joystick lo suelta.
    expect(s.frame(1 / 30, true, yo)).toBeUndefined();
    expect(s.activo).toBe(false);
  });

  it("lo deja al mover el joystick, o si ya no se sabe dónde está", () => {
    const s = new Seguimiento();
    s.empezar("Abeja", () => ({ x: 100, y: 0, z: 0 }));
    expect(s.frame(0.1, true, { x: 0, y: 0, z: 0 })).toBeUndefined();
    expect(s.activo).toBe(false);
    s.empezar("Nadie", () => undefined);
    expect(s.frame(0.1, false, { x: 0, y: 0, z: 0 })).toBeUndefined();
    expect(s.activo).toBe(false);
  });
});
