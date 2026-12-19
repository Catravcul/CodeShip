import { describe, expect, it } from "vitest";
import { ECO, anillosEco, apagadoS, brilloEco, cercaDelEco, direccionesEco, ecosDeFormas, impactoEco, periodoPulsoS, retornoS, type FormaEco } from "./eco";

describe("D10: ver por eco (ecolocalización, Berón 2026-12-15)", () => {
  it("los datos reales con su fuente: el sonido en el agua de mar, el delfín y el cachalote", () => {
    expect(ECO.sonidoAgua.value).toBe(1500);
    expect(ECO.delfin.value).toBe(113);
    expect(ECO.cachalote.value).toBe(236);
    for (const d of [ECO.sonidoAgua, ECO.delfin, ECO.cachalote]) {
      expect(d.label).toBe("real");
      expect(d.source.length).toBeGreaterThan(10);
    }
    // La onda que se ve va más despacio que el sonido (nuestro): a 1 500 m/s, el eco de 150 m volvería en 0,2 s.
    expect(ECO.visualMs).toBeLessThan(ECO.sonidoAgua.value);
    expect(retornoS(150, ECO.sonidoAgua.value)).toBeCloseTo(0.2, 5);
  });

  it("el eco vuelve tras ir y volver (2d / v): lo lejano se enciende después", () => {
    expect(retornoS(60)).toBeCloseTo((2 * 60) / ECO.visualMs, 6);
    expect(retornoS(100)).toBeGreaterThan(retornoS(50));
  });

  it("un punto: apagado hasta que vuelve su eco, luego se enciende y se apaga; nada más allá del alcance", () => {
    const d = 60;
    const t0 = retornoS(d);
    expect(brilloEco(t0 - 0.01, d, 150, 1)).toBe(0);
    const b = brilloEco(t0 + 0.01, d, 150, 1);
    expect(b).toBeGreaterThan(0.5);
    expect(brilloEco(t0 + apagadoS(1) / 2, d, 150, 1)).toBeLessThan(b);
    expect(brilloEco(t0 + apagadoS(1) + 0.01, d, 150, 1)).toBe(0);
    expect(brilloEco(retornoS(200) + 0.01, 200, 150, 1)).toBe(0);
  });

  it("lejos, el eco vuelve más débil; con más intensidad brilla más y tarda más en apagarse", () => {
    expect(brilloEco(retornoS(140) + 0.01, 140, 150, 1)).toBeLessThan(brilloEco(retornoS(20) + 0.01, 20, 150, 1));
    expect(brilloEco(retornoS(50) + 0.01, 50, 150, 2)).toBeGreaterThan(brilloEco(retornoS(50) + 0.01, 50, 150, 1));
    expect(apagadoS(2)).toBeGreaterThan(apagadoS(1));
  });

  it("los pulsos: el siguiente sale cuando ha vuelto el eco más lejano (y nunca más de uno cada 1,5 s)", () => {
    expect(periodoPulsoS(300)).toBeGreaterThan(retornoS(300));
    expect(periodoPulsoS(10)).toBeGreaterThanOrEqual(1.5);
  });

  it("los anillos del fondo caben en su presupuesto, de cerca hasta su alcance, más separados lejos", () => {
    for (const r of [20, 150, 400]) {
      const a = anillosEco(r, 5000);
      expect(a.reduce((s, x) => s + x.puntos, 0)).toBeLessThanOrEqual(5000);
      expect(a[0]!.radio).toBe(1.5);
      expect(a[a.length - 1]!.radio).toBeLessThanOrEqual(r);
      expect(a[a.length - 1]!.radio).toBeGreaterThan(r * 0.85);
      expect(a[2]!.radio - a[1]!.radio).toBeLessThan(a[a.length - 1]!.radio - a[a.length - 2]!.radio);
    }
  });

  describe("D10 (T129): en la nave, el eco de sus formas (paredes, burbujas, esferas, cajas)", () => {
    const o = { x: 0, y: 0, z: 0 };
    it("las direcciones de los rayos: unitarias y repartidas por igual (su media, casi cero)", () => {
      const ds = direccionesEco(2000);
      expect(ds).toHaveLength(2000);
      let mx = 0;
      let my = 0;
      let mz = 0;
      for (const d of ds) {
        expect(Math.hypot(d.x, d.y, d.z)).toBeCloseTo(1, 6);
        mx += d.x / ds.length;
        my += d.y / ds.length;
        mz += d.z / ds.length;
      }
      expect(Math.hypot(mx, my, mz)).toBeLessThan(0.01);
      // Arriba y abajo por igual: la pared de arriba y la de abajo se ven igual de llenas.
      expect(ds.filter((d) => d.y > 0.5).length).toBeCloseTo(ds.filter((d) => d.y < -0.5).length, -1);
    });

    it("una esfera vista desde dentro (la pared de la nave): cada rayo vuelve de su piel, a su radio", () => {
      const nave: FormaEco = { tipo: "esfera", x: 0, y: 0, z: 0, r: 100 };
      const e = ecosDeFormas(o, 150, [nave], 500);
      expect(e).toHaveLength(500);
      for (const p of e) {
        expect(p.d).toBeCloseTo(100, 4);
        expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(100, 4);
      }
    });

    it("más allá del alcance no vuelve: desde el centro de una nave de 1 500 m, con 150 m, nada", () => {
      const nave: FormaEco = { tipo: "esfera", x: 0, y: 0, z: 0, r: 1500 };
      expect(ecosDeFormas(o, 150, [nave], 500)).toHaveLength(0);
      expect(cercaDelEco(o, 150, [nave])).toHaveLength(0);
      // Cerca de su pared, sí.
      expect(cercaDelEco({ x: 1400, y: 0, z: 0 }, 150, [nave])).toHaveLength(1);
    });

    it("una burbuja vista desde fuera: solo los rayos hacia ella, y lo primero que tocan es su lado cercano", () => {
      const b: FormaEco = { tipo: "esfera", x: 50, y: 0, z: 0, r: 10 };
      expect(impactoEco(o, { x: 1, y: 0, z: 0 }, 150, [b])).toBeCloseTo(40, 6);
      expect(impactoEco(o, { x: -1, y: 0, z: 0 }, 150, [b])).toBeUndefined();
      const e = ecosDeFormas(o, 150, [b], 4000);
      expect(e.length).toBeGreaterThan(0);
      expect(e.length).toBeLessThan(200);
      for (const p of e) expect(p.x).toBeLessThan(50);
    });

    it("una caja (un piso, una pared): su cara de delante; si empieza dentro, esa caja no cuenta", () => {
      const c: FormaEco = { tipo: "caja", x0: 20, x1: 30, y0: -5, y1: 5, z0: -5, z1: 5 };
      expect(impactoEco(o, { x: 1, y: 0, z: 0 }, 150, [c])).toBeCloseTo(20, 6);
      expect(impactoEco({ x: 25, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, 150, [c])).toBeUndefined();
      expect(impactoEco(o, { x: 0, y: 1, z: 0 }, 150, [c])).toBeUndefined();
    });

    it("gana lo más cercano: la burbuja tapa la pared de detrás", () => {
      const formas: FormaEco[] = [
        { tipo: "esfera", x: 0, y: 0, z: 0, r: 120 },
        { tipo: "esfera", x: 60, y: 0, z: 0, r: 10 },
      ];
      expect(impactoEco(o, { x: 1, y: 0, z: 0 }, 150, formas)).toBeCloseTo(50, 6);
      expect(impactoEco(o, { x: -1, y: 0, z: 0 }, 150, formas)).toBeCloseTo(120, 6);
    });

    it("dentro de una burbuja de aire, el eco vuelve de su piel por dentro", () => {
      const b: FormaEco = { tipo: "esfera", x: 50, y: 0, z: 0, r: 10 };
      expect(impactoEco({ x: 50, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, 150, [b])).toBeCloseTo(10, 6);
    });
  });
});
