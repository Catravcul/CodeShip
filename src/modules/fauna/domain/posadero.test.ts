import { describe, expect, it } from "vitest";
import { REPOSO, posaderoEnTronco, posaderoEnPrisma, poseEnPosadero, reposoDe } from "./posadero";

/** Rotates a local vector by three.js's Euler "YXZ" (yaw, then pitch, then roll), as the scenes do. */
function rota(v: readonly [number, number, number], yaw: number, pitch: number): [number, number, number] {
  // Rx(pitch)
  const [x, y, z] = v;
  const y1 = y * Math.cos(pitch) - z * Math.sin(pitch);
  const z1 = y * Math.sin(pitch) + z * Math.cos(pitch);
  // Ry(yaw)
  return [x * Math.cos(yaw) + z1 * Math.sin(yaw), y1, -x * Math.sin(yaw) + z1 * Math.cos(yaw)];
}

describe("el posadero en una superficie vertical (D20: la abeja no reposa en el suelo)", () => {
  it("la abeja reposa en superficies verticales (el panal, un tronco), cabeza arriba; nunca en el suelo (real)", () => {
    const r = reposoDe("abeja");
    expect(r?.superficie).toBe("vertical");
    expect(r?.cabeza).toBe("arriba");
    expect(r?.fuente.etiqueta).toBe("real");
    expect(r?.fuente.texto).toMatch(/\b(19|20)\d\d\b/);
    for (const x of REPOSO) expect(x.fuente.texto.length, x.especie).toBeGreaterThan(20);
  });

  it("en el tronco: el punto está en su corteza, mirando hacia donde se pide, a la altura pedida", () => {
    const t = { x: 100, z: 50, ancho: (y: number) => 40 - y * 0.05 };
    const p = posaderoEnTronco(t, 60, { x: 100, z: 0 });
    // On the side towards (100, 0): straight −z from the axis, at half the trunk's width at that height.
    expect(p.x).toBeCloseTo(100, 6);
    expect(p.z).toBeCloseTo(50 - (40 - 3) / 2, 6);
    expect(p.y).toBe(60);
    expect(p.nx).toBeCloseTo(0, 6);
    expect(p.nz).toBeCloseTo(-1, 6);
    expect(p.superficie).toBe("tronco");
  });

  it("en la pared de un prisma (la celda de cera): sobre su cara, con la normal hacia fuera", () => {
    const p = posaderoEnPrisma({ x: 0, z: 0, apotema: 10, lados: 6 }, 30, Math.PI / 2);
    expect(Math.hypot(p.x, p.z)).toBeCloseTo(10, 6);
    expect(Math.hypot(p.nx, p.nz)).toBeCloseTo(1, 9);
    // The normal points away from the axis.
    expect(p.x * p.nx + p.z * p.nz).toBeGreaterThan(0);
    expect(p.superficie).toBe("panal");
  });

  it("la pose: las patas tocan la superficie, el dorso hacia fuera y la cabeza arriba", () => {
    for (const [nx, nz] of [[0, -1], [1, 0], [Math.SQRT1_2, Math.SQRT1_2], [-0.6, 0.8]] as const) {
      const p = { x: 5, y: 40, z: 7, nx, nz, superficie: "tronco" as const };
      const s = poseEnPosadero(p, 2);
      // Its feet at the surface, `separa` out from it.
      expect(s.x).toBeCloseTo(5 + nx * 2, 9);
      expect(s.z).toBeCloseTo(7 + nz * 2, 9);
      expect(s.y).toBe(40);
      const cabeza = rota([0, 0, 1], s.yaw, s.pitch);
      const dorso = rota([0, 1, 0], s.yaw, s.pitch);
      expect(cabeza[1]).toBeCloseTo(1, 9);
      expect(dorso[0] * nx + dorso[2] * nz).toBeCloseTo(1, 9);
    }
  });
});
