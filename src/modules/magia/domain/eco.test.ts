import { describe, expect, it } from "vitest";
import { ECO, anillosEco, apagadoS, brilloEco, periodoPulsoS, retornoS } from "./eco";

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
});
