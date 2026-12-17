import { describe, expect, it } from "vitest";
import { giroCirculos, nieblaCirculos, nivelCirculos, radioTopeCirculos, vueltaCirculos, type BosqueCircular } from "./bosque-en-circulos";

const B: BosqueCircular = { centro: { x: 0, y: 0, z: 0 }, radioCalma: 200, bandaAviso: 25, bandaGiro: 25, giroMax: 0.6 };

describe("el bosque que da vueltas (la barrera de la selva)", () => {
  it("dentro, nada; en escalada, el rumbo se tuerce más y la niebla se espesa", () => {
    expect(giroCirculos(B, { x: 100, y: 0, z: 0 })).toBe(0);
    expect(nieblaCirculos(B, { x: 100, y: 0, z: 0 })).toBe(0);
    const a = giroCirculos(B, { x: 215, y: 0, z: 0 });
    const b = giroCirculos(B, { x: 240, y: 0, z: 0 });
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(giroCirculos(B, { x: 250, y: 0, z: 0 })).toBeCloseTo(0.6, 5);
    expect(nieblaCirculos(B, { x: 250, y: 0, z: 0 })).toBeCloseTo(1, 5);
  });

  it("es una esfera: igual de lado que hacia arriba", () => {
    expect(nivelCirculos(B, { x: 0, y: 215, z: 0 })).toBe(nivelCirculos(B, { x: 215, y: 0, z: 0 }));
    expect(nivelCirculos(B, { x: 0, y: 240, z: 0 })).toBe(2);
    expect(nivelCirculos(B, { x: 0, y: 260, z: 0 })).toBe(3);
  });

  it("pasado el tope vuelve a la banda de aviso por el mismo lado, mirando al centro; nunca sale", () => {
    expect(vueltaCirculos(B, { x: 249, y: 0, z: 0 })).toBeUndefined();
    const v = vueltaCirculos(B, { x: 0, y: 0, z: -300 })!;
    expect(Math.hypot(v.x, v.y, v.z)).toBeCloseTo(212.5, 5);
    expect(v.z).toBeLessThan(0);
    // Forward (−sin yaw, −cos yaw) points to the centre.
    expect(-Math.cos(v.yaw)).toBeCloseTo(1, 5);
    expect(Math.hypot(v.x, v.y, v.z)).toBeLessThan(radioTopeCirculos(B));
  });
});
