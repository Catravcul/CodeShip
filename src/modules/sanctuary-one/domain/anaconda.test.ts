import { describe, expect, it } from "vitest";
import { ADULTA, CERCA_GLOBO, JORNADA_ANACONDA, asomaHasta, entrada, escalaAnaconda, grosorEn, tamanoAnaconda, usoGlobo, type PulpoCerca } from "./anaconda";

/** The grown octopus' mantle, m (domain/pulpo.ts: ~161 m long, 0,6 of it wide). */
const MANTO_ANCHO = 0.6 * 160.6;
const ESC = escalaAnaconda(MANTO_ANCHO);

describe("la anaconda del santuario 1, que existe antes que el pulpo (T39, Berón 2026-12-09, D26 y D27)", () => {
  it("es adulta desde el principio: una anaconda verde real de 4,6 m, a escala", () => {
    const t = tamanoAnaconda(ESC);
    expect(t.real).toBe(ADULTA.largo);
    expect(t.largo).toBeCloseTo(ADULTA.largo * ESC);
    expect(ADULTA.fuente).toMatch(/Wikipedia|Animal Diversity/);
  });

  it("su cabeza, tan grande como la del pulpo o algo más (D26): más ancha que su manto y que su cabeza", () => {
    const t = tamanoAnaconda(ESC);
    expect(t.cabezaAncho).toBeGreaterThanOrEqual(MANTO_ANCHO);
    expect(t.cabezaAncho).toBeLessThan(MANTO_ANCHO * 1.2);
    // His head (0,5 of the mantle's length) is narrower still.
    expect(t.cabezaAncho).toBeGreaterThan(0.5 * 160.6);
    // Real proportions: her head about half as wide as her thickest girth.
    expect(t.cabezaAncho / t.grosor).toBeCloseTo(0.5, 1);
  });

  it("cuánto de ella cabe por un agujero: pasada la cabeza, hasta donde engorda tanto como él", () => {
    const t = tamanoAnaconda(ESC);
    const hueco = 1.3 * t.cabezaAncho;
    const s = asomaHasta(hueco, ESC);
    expect(s).toBeGreaterThan(t.cabezaLargo);
    expect(s).toBeLessThan(t.largo * 0.2);
    expect(grosorEn(s / t.largo) * t.grosor).toBeLessThanOrEqual(hueco + 1e-6);
    expect(asomaHasta(t.grosor * 1.01, ESC)).toBe(t.largo);
  });

  it("su día: nada de noche alrededor de los casquetes; el resto, con la cabeza en el centro del globo (cuando el pulpo no está)", () => {
    expect(usoGlobo(3, [])).toBe("nadar");
    expect(usoGlobo(12, [])).toBe("globo");
    for (const t of JORNADA_ANACONDA) expect(t.label.length).toBeGreaterThan(10);
  });

  it("al ver al pulpo acercarse para dormir, saca la cabeza para que entre; cuando él sale, vuelve a asomarla (D27)", () => {
    const viene: PulpoCerca = { aDormir: true, distancia: CERCA_GLOBO * 0.5 };
    const lejos: PulpoCerca = { aDormir: true, distancia: CERCA_GLOBO * 2 };
    const deGuardia: PulpoCerca = { aDormir: false, distancia: 10 };
    expect(usoGlobo(21, [viene])).toBe("nadar");
    expect(usoGlobo(21, [lejos])).toBe("globo");
    // Awake (it only goes to the globe to sleep), even close by, it leaves her there.
    expect(usoGlobo(12, [deGuardia])).toBe("globo");
    // A day: the octopus sleeps in the globe from 20 to 6; she never has her head in it while he is there or coming.
    const pulpoA = (h: number): PulpoCerca => ({ aDormir: h >= 20 || h < 6, distancia: h >= 20 || h < 6 ? 0 : 900 });
    for (let h = 0; h < 24; h += 0.25) if (pulpoA(h).aDormir) expect(usoGlobo(h, [pulpoA(h)]), String(h)).toBe("nadar");
    expect(usoGlobo(6.5, [pulpoA(6.5)])).toBe("globo");
    // Awake but still in the globe (on his way out down the nozzle): she waits until he is out.
    expect(usoGlobo(6.1, [{ aDormir: false, dentro: true, distancia: 0 }])).toBe("nadar");
  });

  it("para asomarse va del anillo a la boquilla y sube por su eje, sin saltos (y sale reculando por el mismo camino)", () => {
    const g = { x: 30, z: 20 };
    const pts = entrada(0.4, { x: 0, z: 0, r: 314 }, g, -10, 470, 2, 60);
    expect(Math.hypot(pts[0]!.x - 314 * Math.cos(0.4), pts[0]!.z - 314 * Math.sin(0.4))).toBeLessThan(1e-6);
    expect(pts[pts.length - 1]).toEqual({ x: 30, y: 470, z: 20 });
    for (let i = 1; i < pts.length; i++) expect(Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z)).toBeLessThan(2.01);
    // Up the nozzle on its axis, never wandering off it once above the curve.
    for (const p of pts) if (p.y > 50) expect(Math.hypot(p.x - g.x, p.z - g.z)).toBeLessThan(1e-6);
  });
});
