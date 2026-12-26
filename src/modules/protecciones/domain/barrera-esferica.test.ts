import { describe, expect, it } from "vitest";
import {
  alcanceBarrera,
  celdasBarrera,
  dentroDeLaBarrera,
  empujeBarrera,
  flujoBarrera,
  lanzamiento,
  mecerBarrera,
  nivelBarrera,
  radioEmpuje,
  radioLanza,
  radioTopeBarrera,
  type BarreraEsferica,
} from "./barrera-esferica";

/**
 * O13 (Berón 2026-12-16 21:07): «el fondo marino se parecería a la nave… unos límites como si estuviera en una esfera…
 * como si estuviera lleno de nubes que chocan y fusionan entre sí, empujando hacia uno y otro lugar, quizás incluso
 * cambiando la dirección en que empujan… al acercarme me vería arrastrado débilmente o expulsado, pero podría seguir y
 * llegar a un punto en que la corriente es tan fuerte que me manda a volar a gran velocidad».
 */
const B: BarreraEsferica = {
  centro: { x: 10, y: -50, z: -5 },
  radioCalma: 1000,
  bandaAviso: 100,
  bandaEmpuje: 200,
  bandaLanza: 60,
  empujeAvisoMs: 0.6,
  empujeFuerteMs: 15,
  lanzaMs: 20,
  celdas: 7,
  kappa: 6,
  periodoS: 90,
};
const en = (d: number, dir = { x: 1, y: 0, z: 0 }) => ({ x: B.centro.x + dir.x * d, y: B.centro.y + dir.y * d, z: B.centro.z + dir.z * d });
const radialDe = (v: { x: number; y: number; z: number }, dir = { x: 1, y: 0, z: 0 }) => v.x * dir.x + v.y * dir.y + v.z * dir.z;
const norma = (v: { x: number; y: number; z: number }) => Math.hypot(v.x, v.y, v.z);

describe("O13: la barrera esférica del fondo", () => {
  it("una esfera: la misma distancia da el mismo nivel en cualquier dirección (de lado, arriba, en diagonal)", () => {
    const dirs = [{ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, { x: 0.6, y: 0.48, z: 0.64 }];
    for (const [d, n] of [[B.radioCalma - 1, 0], [B.radioCalma + 1, 1], [radioEmpuje(B) + 1, 2], [radioLanza(B) + 1, 3]] as const)
      for (const dir of dirs) expect(nivelBarrera(B, en(d, dir)), `d ${d}`).toBe(n);
  });

  it("en la calma no empuja ni mece, a ninguna hora", () => {
    for (const t of [0, 33, 500]) {
      expect(norma(empujeBarrera(B, en(B.radioCalma - 1), t))).toBe(0);
      expect(norma(empujeBarrera(B, B.centro, t))).toBe(0);
    }
    expect(mecerBarrera(B, en(500))).toBe(0);
  });

  it("el aviso la arrastra débilmente (menos que nadar despacio, 0,9 m/s) y sobre todo de lado", () => {
    for (let t = 0; t < 300; t += 7)
      for (let d = 1; d < B.bandaAviso; d += 9) {
        const e = empujeBarrera(B, en(B.radioCalma + d), t);
        expect(norma(e), `t ${t} d ${d}`).toBeLessThanOrEqual(B.empujeAvisoMs + 1e-9);
        // Outwards at most a little: it drags her along the front, or expels her.
        expect(radialDe(e), `t ${t} d ${d}`).toBeLessThan(0.35 * B.empujeAvisoMs);
      }
  });

  it("la dirección del arrastre cambia con el tiempo y de un sitio a otro (frentes que chocan y se funden)", () => {
    const p = en(B.radioCalma + 80);
    const angulos = new Set<number>();
    for (let t = 0; t < 600; t += 20) {
      const e = empujeBarrera(B, p, t);
      angulos.add(Math.round(Math.atan2(e.z, e.y) * 2));
    }
    expect(angulos.size).toBeGreaterThan(3);
    const q = en(B.radioCalma + 80, { x: 0, y: 0, z: 1 });
    const a = empujeBarrera(B, p, 10);
    const b = empujeBarrera(B, q, 10);
    expect(Math.abs(a.y - b.y) + Math.abs(a.z - b.z) + Math.abs(a.x - b.x)).toBeGreaterThan(0.01);
  });

  it("el flujo de las nubes es tangente a la esfera y no pasa de 1", () => {
    for (let t = 0; t < 200; t += 13)
      for (const dir of [{ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0.6, y: 0.48, z: 0.64 }]) {
        const u = flujoBarrera(B, dir, t);
        expect(Math.abs(radialDe(u, dir))).toBeLessThan(1e-9);
        expect(norma(u)).toBeLessThanOrEqual(1 + 1e-9);
      }
    const c = celdasBarrera(B, 42);
    expect(c).toHaveLength(B.celdas);
    for (const k of c) expect(Math.hypot(k.x, k.y, k.z)).toBeCloseTo(1, 9);
  });

  it("luego la expulsa hacia dentro, más cuanto más entra y sin saltos, hasta la corriente fuerte", () => {
    let antes = B.empujeAvisoMs;
    for (let d = 1; d <= B.bandaEmpuje; d += 5) {
      const e = empujeBarrera(B, en(radioEmpuje(B) + d), 17);
      const v = -radialDe(e);
      expect(v, `d ${d}`).toBeGreaterThanOrEqual(antes - 1e-9);
      expect(v - antes, `d ${d}`).toBeLessThan(0.05 * B.empujeFuerteMs);
      antes = v;
    }
    expect(-radialDe(empujeBarrera(B, en(radioLanza(B)), 17))).toBeCloseTo(B.empujeFuerteMs, 5);
  });

  it("se puede luchar: quien nada a v se para donde la corriente vale v; quien la supera llega a la capa que lanza", () => {
    expect(alcanceBarrera(B, 0.3)).toBeLessThan(radioEmpuje(B));
    expect(alcanceBarrera(B, 0.3)).toBeGreaterThan(B.radioCalma);
    const a6 = alcanceBarrera(B, 6);
    expect(a6).toBeGreaterThan(radioEmpuje(B));
    expect(a6).toBeLessThan(radioLanza(B));
    expect(-radialDe(empujeBarrera(B, en(a6 - 0.01), 0))).toBeLessThanOrEqual(6);
    expect(alcanceBarrera(B, 18)).toBe(radioLanza(B));
  });

  it("la capa de fuera la lanza hacia dentro a gran velocidad (como una corriente de turbidez), y solo allí", () => {
    expect(lanzamiento(B, en(radioLanza(B) - 1), 0)).toBeUndefined();
    for (const dir of [{ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }]) {
      const l = lanzamiento(B, en(radioLanza(B) + 1, dir), 30)!;
      expect(norma(l)).toBeGreaterThanOrEqual(B.lanzaMs - 1e-9);
      expect(-radialDe(l, dir)).toBeGreaterThan(0.8 * B.lanzaMs);
    }
  });

  it("nunca se pasa la capa de fuera (lo que hay al otro lado no se alcanza)", () => {
    const q = dentroDeLaBarrera(B, en(5000, { x: 0.6, y: 0.48, z: 0.64 }));
    expect(Math.hypot(q.x - B.centro.x, q.y - B.centro.y, q.z - B.centro.z)).toBeCloseTo(radioTopeBarrera(B), 6);
    expect(dentroDeLaBarrera(B, en(10))).toEqual(en(10));
  });

  it("la mece desde el borde de la calma, cada vez más", () => {
    const m = [B.radioCalma + 10, radioEmpuje(B) + 10, radioLanza(B) + 10].map((d) => mecerBarrera(B, en(d)));
    expect(m[0]).toBeGreaterThan(0);
    expect(m[1]).toBeGreaterThan(m[0]!);
    expect(m[2]).toBeGreaterThan(m[1]!);
    expect(m[2]).toBeLessThanOrEqual(1);
  });
});
