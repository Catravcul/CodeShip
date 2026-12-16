import { describe, expect, it } from "vitest";
import { alcanceBorde, dentroDelTope, empujeBorde, intensidadBorde, radioTope, techoTope, torbellinosCerca, type LimiteNatural } from "./limites-fondo";

/**
 * Berón 2026-12-16 13:31: «en el fondo marino veo que hay una limitación de hasta donde se puede llegar pero rompe el
 * diseño, se ve irreal… utilizar las olas submarinas o torbellinos y otros fenómenos naturales exagerados para que hagan
 * de verdaderos limitantes». El borde es una corriente que crece poco a poco (ni pared ni corte seco).
 */
const L: LimiteNatural = { centro: { x: 10, z: -5 }, radioCalma: 1000, bandaLateral: 300, techoCalma: 800, bandaTecho: 150, empujeTopeMs: 80, giro: 0.5, pasoTorbellino: 90, anchoTorbellino: 30 };
const r = (p: { x: number; z: number }): number => Math.hypot(p.x - L.centro.x, p.z - L.centro.z);

describe("los límites naturales del fondo (la corriente de los torbellinos y la gran ola interna)", () => {
  it("en el agua tranquila no empuja nada", () => {
    for (const [x, y, z] of [[0, 0, 0], [500, 300, 500], [L.centro.x + 999, 799, L.centro.z]] as const) {
      expect(empujeBorde(L, x, y, z)).toEqual({ x: 0, y: 0, z: 0 });
      expect(intensidadBorde(L, x, y, z)).toBe(0);
    }
  });

  it("de lado: empuja hacia dentro, crece suave desde cero (sin corte seco) y en el tope supera a todo lo que nada", () => {
    let antes = 0;
    for (let d = 0; d <= L.bandaLateral; d += 5) {
      const p = { x: L.centro.x + L.radioCalma + d, z: L.centro.z };
      const e = empujeBorde(L, p.x, 10, p.z);
      expect(e.x, `d ${d}`).toBeLessThanOrEqual(0);
      const v = Math.abs(e.x);
      expect(v, `d ${d}`).toBeGreaterThanOrEqual(antes);
      // Never a jump: 5 m further, at most 5 % of the top more.
      expect(v - antes, `d ${d}`).toBeLessThan(0.05 * L.empujeTopeMs);
      antes = v;
    }
    expect(antes).toBeCloseTo(L.empujeTopeMs, 6);
    expect(Math.abs(empujeBorde(L, L.centro.x + L.radioCalma + 3, 10, L.centro.z).x)).toBeLessThan(0.01);
  });

  it("es un torbellino: además de devolverla, la arrastra de lado (gira alrededor del sitio)", () => {
    const p = { x: L.centro.x, z: L.centro.z + L.radioCalma + 150 };
    const e = empujeBorde(L, p.x, 10, p.z);
    expect(e.z).toBeLessThan(0);
    expect(Math.abs(e.x)).toBeCloseTo(L.giro * Math.abs(e.z), 6);
  });

  it("arriba, la gran ola interna la baja, con la misma subida suave", () => {
    expect(empujeBorde(L, 0, L.techoCalma - 1, 0).y).toBe(0);
    const a = empujeBorde(L, 0, L.techoCalma + 50, 0).y;
    const b = empujeBorde(L, 0, L.techoCalma + 120, 0).y;
    expect(a).toBeLessThan(0);
    expect(b).toBeLessThan(a);
    expect(empujeBorde(L, 0, techoTope(L), 0).y).toBeCloseTo(-L.empujeTopeMs, 6);
    expect(intensidadBorde(L, 0, L.techoCalma + 75, 0)).toBeCloseTo(0.5, 6);
  });

  it("el alcance: quien nada a v se para donde la corriente iguala v; más deprisa, más lejos, nunca en el tope", () => {
    let antes = { radio: L.radioCalma, techo: L.techoCalma };
    for (const v of [0.9, 2, 18, 54]) {
      const a = alcanceBorde(L, v);
      expect(a.radio).toBeGreaterThan(antes.radio);
      expect(a.techo).toBeGreaterThan(antes.techo);
      expect(a.radio).toBeLessThan(radioTope(L));
      expect(a.techo).toBeLessThan(techoTope(L));
      const e = empujeBorde(L, L.centro.x + a.radio, 0, L.centro.z);
      expect(Math.hypot(e.x, e.z) / Math.hypot(1, L.giro)).toBeCloseTo(v, 6);
      antes = a;
    }
    expect(alcanceBorde(L, 0)).toEqual({ radio: L.radioCalma, techo: L.techoCalma });
    expect(alcanceBorde(L, 1e6)).toEqual({ radio: radioTope(L), techo: techoTope(L) });
  });

  it("nadando hacia fuera a cualquier marcha se para antes del tope: se frena poco a poco, sin chocar", () => {
    for (const v of [0.9, 18, 54]) {
      const p = { x: L.centro.x + L.radioCalma - 20, z: L.centro.z };
      let vel = Infinity;
      for (let i = 0; i < 20000; i++) {
        const e = empujeBorde(L, p.x, 0, p.z);
        const x0 = r(p);
        p.x += (v + e.x) * 0.05;
        p.z += e.z * 0.05;
        const q = dentroDelTope(L, p.x, 0, p.z);
        p.x = q.x;
        p.z = q.z;
        const nueva = (r(p) - x0) / 0.05;
        // Its outward speed only goes down (no bounce, no wall).
        if (vel !== Infinity) expect(nueva, `v ${v} i ${i}`).toBeLessThanOrEqual(vel + 0.05 * v + 1e-6);
        vel = nueva;
      }
      expect(r(p), `v ${v}`).toBeGreaterThan(L.radioCalma);
      expect(r(p), `v ${v}`).toBeLessThan(alcanceBorde(L, v).radio + 0.05 * L.bandaLateral);
    }
  });

  it("el tope, por si acaso: nada pasa de él (a donde no se llega nadando)", () => {
    const q = dentroDelTope(L, L.centro.x + 5000, 5000, L.centro.z);
    expect(r(q)).toBeCloseTo(radioTope(L), 6);
    expect(q.y).toBe(techoTope(L));
    expect(dentroDelTope(L, 3, 4, 5)).toEqual({ x: 3, y: 4, z: 5 });
  });

  it("los torbellinos que se ven: columnas en el anillo de la corriente, solo las cercanas, girando a un lado y al otro", () => {
    const lejos = torbellinosCerca(L, L.centro.x, L.centro.z, 200);
    expect(lejos).toEqual([]);
    const cerca = torbellinosCerca(L, L.centro.x + L.radioCalma + 20, L.centro.z, 250);
    expect(cerca.length).toBeGreaterThanOrEqual(4);
    for (const t of cerca) {
      expect(r(t)).toBeGreaterThan(L.radioCalma);
      expect(r(t)).toBeLessThan(radioTope(L));
      expect(Math.hypot(t.x - (L.centro.x + L.radioCalma + 20), t.z - L.centro.z)).toBeLessThanOrEqual(250);
    }
    expect(new Set(cerca.map((t) => t.sentido))).toEqual(new Set([1, -1]));
    // The same ones every time (the scene and the tests see the same).
    expect(torbellinosCerca(L, L.centro.x + L.radioCalma + 20, L.centro.z, 250)).toEqual(cerca);
  });
});
