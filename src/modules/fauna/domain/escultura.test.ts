import { describe, expect, it } from "vitest";
import { caja, contornoAbanico, contornoAleta, contornoSemilunar, indicesMembrana, indicesTubo, largo, membranaEn, remuestrear, seccionEn, tuboEn, verticesMembrana, verticesTubo, type Membrana, type Tubo } from "./escultura";

const tubo: Tubo = {
  id: "t",
  tipo: "tubo",
  anclas: [],
  material: "piel",
  anillos: 12,
  radial: 8,
  secciones: [
    { u: 0, a: 0, b: 0 },
    { u: 0.4, a: 0.2, b: 0.3 },
    { u: 1, a: 0.02, b: 0.02 },
  ],
};

describe("B8: la escultura (superficies continuas sobre el esqueleto)", () => {
  it("la sección pasa por sus claves y no se pasa de ellas (sin ondas en el cuerpo)", () => {
    expect(seccionEn(tubo.secciones, 0.4).a).toBeCloseTo(0.2, 9);
    expect(seccionEn(tubo.secciones, 0).a).toBe(0);
    for (let i = 0; i <= 100; i++) {
      const s = seccionEn(tubo.secciones, i / 100);
      expect(s.a).toBeLessThanOrEqual(0.2 + 1e-9);
      expect(s.a).toBeGreaterThanOrEqual(0);
    }
  });

  it("remuestrea un camino por igual a lo largo, por sus puntos", () => {
    const r = remuestrear([[0, 0, 0], [0, 0, 1], [0, 0, 3]], 7);
    expect(r).toHaveLength(7);
    expect(r[0]).toEqual([0, 0, 0]);
    expect(r[6]![2]).toBeCloseTo(3, 6);
    expect(largo(r)).toBeCloseTo(3, 3);
    for (let i = 1; i < 7; i++) expect(r[i]![2] - r[i - 1]![2]).toBeCloseTo(0.5, 2);
  });

  it("un tubo: anillos cerrados alrededor del camino, con sus normales hacia fuera; la punta, un punto", () => {
    const n = verticesTubo(tubo);
    const pos = new Float32Array(3 * n);
    const nor = new Float32Array(3 * n);
    tuboEn(tubo, [[0, 0, 0], [0, 0, 1]], pos, nor);
    expect(indicesTubo(tubo)).toHaveLength(6 * (tubo.anillos - 1) * tubo.radial);
    // The first ring (a = b = 0) collapses to the tip.
    for (let j = 0; j <= tubo.radial; j++) expect(Math.hypot(pos[3 * j]!, pos[3 * j + 1]!)).toBeLessThan(1e-5);
    // Every normal points away from the axis (z), where the ring has width.
    for (let k = (tubo.radial + 1) * 2; k < n; k++) {
      const rx = pos[3 * k]!;
      const ry = pos[3 * k + 1]!;
      expect(rx * nor[3 * k]! + ry * nor[3 * k + 1]!).toBeGreaterThan(0);
    }
    // The seam closes (its last point is its first).
    const i = 5 * (tubo.radial + 1);
    expect(pos[3 * i]).toBeCloseTo(pos[3 * (i + tubo.radial)]!, 5);
  });

  it("una sección aplanada abajo (el pico de arriba): su mitad de abajo, más corta", () => {
    const t: Tubo = { ...tubo, secciones: [{ u: 0, a: 0.1, b: 0.1, bajo: 0.2 }, { u: 1, a: 0.1, b: 0.1, bajo: 0.2 }] };
    const pos = new Float32Array(3 * verticesTubo(t));
    tuboEn(t, [[0, 0, 0], [0, 0, 1]], pos, new Float32Array(pos.length));
    const ys = Array.from({ length: t.radial + 1 }, (_, j) => pos[3 * (6 * (t.radial + 1) + j) + 1]!);
    expect(Math.max(...ys)).toBeCloseTo(0.1, 4);
    expect(Math.min(...ys)).toBeCloseTo(-0.02, 4);
  });

  it("una membrana entre dos bordes: su primera fila en el borde de ataque, la última en el de fuga", () => {
    const m: Membrana = { id: "m", tipo: "membrana", borde: [], fuga: [], material: "m", columnas: 4, filas: 3, bolsa: 0.1 };
    const pos = new Float32Array(3 * verticesMembrana(m));
    membranaEn(m, [[0, 0, 0], [1, 0, 0]], [[0, 0, -1], [1, 0, -0.2]], pos);
    expect(indicesMembrana(m)).toHaveLength(6 * 4 * 3);
    expect(pos[3 * 4]).toBeCloseTo(1, 5);
    const ultima = 3 * (3 * 5 + 4);
    expect(pos[ultima + 2]).toBeCloseTo(-0.2, 5);
    // It bellies down in the middle.
    expect(pos[3 * (1 * 5 + 2) + 1]).toBeLessThan(0);
  });

  it("la aleta semilunar: dos lóbulos barridos hacia atrás, más alta que larga, con su horquilla", () => {
    const c = contornoSemilunar(1, 0.3, 0.45, 0.5);
    const b = caja(c);
    expect(b.y1 - b.y0).toBeCloseTo(1, 2);
    expect(b.y1 - b.y0).toBeGreaterThan(1.5 * (b.x1 - b.x0));
    // The fork: at the middle (y≈0) the trailing edge is well in front of the tips.
    const enMedio = c.filter((p) => Math.abs(p[1]) < 0.08).map((p) => p[0]);
    expect(Math.max(...enMedio)).toBeLessThan(0.8 * b.x1);
    // Its tips: the furthest back points are near the top and the bottom.
    const punta = c.reduce((a, p) => (p[0] > a[0] ? p : a));
    expect(Math.abs(punta[1])).toBeGreaterThan(0.35);
  });

  it("la aleta y el abanico: dentro de su caja", () => {
    const a = caja(contornoAleta(1, 0.5));
    expect(a.x1).toBeCloseTo(1, 6);
    expect(a.y1).toBeCloseTo(0.5, 6);
    const f = caja(contornoAbanico(1, 0.6));
    expect(f.x1).toBeCloseTo(1, 6);
    expect(f.y1 - f.y0).toBeCloseTo(0.6, 2);
  });
});

describe("B8: las caras del tubo miran hacia fuera", () => {
  it("cada triángulo gira hacia su normal (si no, se ve el cuerpo por dentro)", () => {
    const n = verticesTubo(tubo);
    const pos = new Float32Array(3 * n);
    const nor = new Float32Array(3 * n);
    tuboEn(tubo, [[0, 0, 0], [0, 0.2, 0.5], [0, 0, 1]], pos, nor);
    const idx = indicesTubo(tubo);
    const P = (k: number) => [pos[3 * k]!, pos[3 * k + 1]!, pos[3 * k + 2]!];
    let fuera = 0;
    let total = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [P(idx[t]!), P(idx[t + 1]!), P(idx[t + 2]!)];
      const u = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!];
      const v = [c[0]! - a[0]!, c[1]! - a[1]!, c[2]! - a[2]!];
      const cr = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      if (Math.hypot(cr[0]!, cr[1]!, cr[2]!) < 1e-9) continue;
      const k = idx[t + 1]!;
      total++;
      if (cr[0]! * nor[3 * k]! + cr[1]! * nor[3 * k + 1]! + cr[2]! * nor[3 * k + 2]! > 0) fuera++;
    }
    expect(fuera / total).toBeGreaterThan(0.98);
  });
});
