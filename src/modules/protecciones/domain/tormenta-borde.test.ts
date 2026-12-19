import { describe, expect, it } from "vitest";
import { B_TOPE, radioTorbellinos, type LimiteNatural } from "./limite-escalonado";
import { RACHA_MAX, TAPA_AVISO, TAPA_TOPE, conRacha, filtroTormenta, racha, tapaTormenta } from "./tormenta-borde";

/** O17 (Berón 2026-12-16 21:41): la tormenta del borde como filtro de cámara; las rachas tuercen, nunca sacan. */
const L: LimiteNatural = { centro: { x: 0, z: 0 }, radioCalma: 1000, bandaAviso: 200, empujeAvisoMs: 0.6, bandaLateral: 400, techoCalma: Infinity, bandaTecho: 0, empujeTopeMs: 80, giro: 0.3, pasoTorbellino: 100, anchoTorbellino: 20 };

describe("O17: la tormenta del borde", () => {
  it("tapa nada en la calma, poco en el aviso y casi todo a donde llega lo más rápido; nunca baja al acercarse", () => {
    expect(tapaTormenta(L, 999, 0)).toBe(0);
    expect(tapaTormenta(L, radioTorbellinos(L), 0)).toBeCloseTo(TAPA_AVISO, 6);
    expect(tapaTormenta(L, radioTorbellinos(L) + B_TOPE * L.bandaLateral, 0)).toBeCloseTo(TAPA_TOPE, 6);
    let antes = 0;
    for (let r = 900; r <= 1700; r += 2) {
      const t = tapaTormenta(L, r, 0);
      expect(t, `r ${r}`).toBeGreaterThanOrEqual(antes - 1e-12);
      expect(t).toBeLessThanOrEqual(1);
      antes = t;
    }
  });

  it("las rachas tuercen el viento menos de 90° (siempre hacia dentro) y de media empujan hacia dentro", () => {
    let suma = 0;
    for (let t = 0; t < 600; t += 0.05) {
      const r = racha(t);
      expect(Math.abs(r.giro)).toBeLessThanOrEqual(RACHA_MAX);
      expect(r.fuerza).toBeGreaterThan(0.7);
      const e = conRacha({ x: -10, y: 0, z: 0 }, t);
      expect(e.x).toBeLessThan(0);
      suma += e.x;
    }
    expect(suma).toBeLessThan(0);
    expect(conRacha({ x: 0, y: -3, z: 0 }, 2)).toEqual({ x: 0, y: -3, z: 0 });
  });

  it("las vetas en la pantalla: de lado cruzan; de cara salen del centro; la nieve cae", () => {
    // Camera yaw 0 looks along −z; right is +x.
    const deLado = filtroTormenta(0.5, { x: 10, z: 0 }, 0, 0);
    expect(deLado.dir.x).toBeCloseTo(1, 6);
    expect(deLado.deCara).toBeCloseTo(0, 6);
    const deCara = filtroTormenta(0.5, { x: 0, z: 10 }, 0, 0.4);
    expect(deCara.deCara).toBeCloseTo(1, 6);
    expect(deCara.dir.y).toBeLessThan(0);
    // Turning round (yaw π), the same wind goes the other way across the screen.
    expect(filtroTormenta(0.5, { x: 10, z: 0 }, Math.PI, 0).dir.x).toBeCloseTo(-1, 6);
    const nieve = filtroTormenta(0.5, { x: 10, z: 0 }, 0, 0.5);
    expect(nieve.dir.y).toBeLessThan(0);
    expect(Math.hypot(nieve.dir.x, nieve.dir.y)).toBeCloseTo(1, 6);
    expect(filtroTormenta(2, { x: 0, z: 0 }, 0, 0).tapa).toBe(1);
  });
});
