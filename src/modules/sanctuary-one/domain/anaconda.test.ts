import { describe, expect, it } from "vitest";
import {
  ADULTA,
  CAIDA,
  HUEVO_ANACONDA,
  NEONATO,
  alturaHuevo,
  anacondaHuevo,
  asomaHasta,
  avanzar,
  cabeEntera,
  escalaAnaconda,
  etapaHuevo,
  entrada,
  grosorEn,
  largoReal,
  soltarHuevo,
  tamanoAnaconda,
  tramoAnaconda,
  ETAPAS_HUEVO,
  type AnacondaEstado,
} from "./anaconda";

/** The nozzle of the doubled globe (data/globo.ts: four cells of 16 m), m. */
const NECK = 36.1;
const ESC = escalaAnaconda(NECK);

describe("la anaconda del santuario 1 (T27, Berón 2026-12-08, D5)", () => {
  it("cae un huevo del cielo cuando el pulpo sale del globo, uno solo: el siguiente animal colosal", () => {
    let e: AnacondaEstado = {};
    e = soltarHuevo(e);
    expect(e.huevo).toEqual({ k: 0, seg: 0 });
    // A second octopus leaving does not drop another while this one is there, nor once she is born.
    expect(soltarHuevo(e)).toBe(e);
    expect(soltarHuevo({ nacida: 3 })).toEqual({ nacida: 3 });
  });

  it("el huevo cae libre, entra en el globo por arriba, se frena en el agua y se queda flotando en él", () => {
    const top = 656;
    const reposo = 160;
    expect(alturaHuevo(0, top, reposo)).toBeCloseTo(top + CAIDA.alto);
    // Falling: faster and faster until it reaches the globe's top (free fall, g).
    const tf = Math.sqrt((2 * CAIDA.alto) / 9.81);
    expect(alturaHuevo(tf, top, reposo)).toBeCloseTo(top, 0);
    expect(alturaHuevo(tf / 2, top, reposo)).toBeCloseTo(top + CAIDA.alto * 0.75, 0);
    // In the water it slows and never goes under its resting height.
    let prev = Infinity;
    for (let t = tf; t < tf + 60; t += 0.5) {
      const y = alturaHuevo(t, top, reposo);
      expect(y).toBeLessThanOrEqual(prev);
      expect(y).toBeGreaterThanOrEqual(reposo);
      prev = y;
    }
    expect(alturaHuevo(CAIDA.quieto(top, reposo), top, reposo) - reposo).toBeLessThan(0.6);
  });

  it("se desarrolla en el huevo (gestación real de ~7 meses, en los minutos del ajuste) y nace rompiendo su membrana", () => {
    for (let i = 1; i < ETAPAS_HUEVO.length; i++) expect(ETAPAS_HUEVO[i]!.at).toBeGreaterThan(ETAPAS_HUEVO[i - 1]!.at);
    expect(etapaHuevo(0).label).toMatch(/Cae del cielo|embrión/i);
    expect(anacondaHuevo(0.2).crece).toBeLessThan(anacondaHuevo(0.8).crece);
    expect(anacondaHuevo(0.999).crece).toBeCloseTo(1, 2);
    expect(anacondaHuevo(0.5).membrana).toBe(1);
    expect(anacondaHuevo(1.05).membrana).toBe(0);
    // Fluid: no jump from one instant to the next.
    for (let k = 0; k < 1.05; k += 0.001) {
      const a = anacondaHuevo(k);
      const b = anacondaHuevo(k + 0.001);
      for (const key of ["crece", "color", "membrana", "sale"] as const) expect(Math.abs(b[key] - a[key]), `${key} ${k}`).toBeLessThan(0.08);
    }
  });

  it("el reloj: primero la caída (segundos reales), luego el desarrollo por el ajuste; al nacer queda su día de nacimiento", () => {
    let e: AnacondaEstado = soltarHuevo({});
    const top = 656;
    const reposo = 160;
    e = avanzar(e, 5, 3, 10, top, reposo);
    expect(e.huevo!.k).toBe(0);
    e = avanzar(e, CAIDA.quieto(top, reposo) - 5, 3, 10, top, reposo);
    expect(e.huevo!.k).toBe(0);
    e = avanzar(e, 90, 3, 10, top, reposo);
    expect(e.huevo!.k).toBeCloseTo(0.5, 5);
    e = avanzar(e, 100, 3, 12, top, reposo);
    expect(e.nacida).toBe(12);
    // The empty membrane fades and is gone.
    e = avanzar(e, 60, 3, 12, top, reposo);
    expect(e.huevo).toBeUndefined();
    expect(e.nacida).toBe(12);
  });

  it("crece como una anaconda verde real (de ~0,7 m al nacer a ~4,6 m de hembra adulta, madura a los 3–4 años), sin encoger nunca", () => {
    expect(largoReal(0)).toBeCloseTo(NEONATO.largo, 5);
    expect(largoReal(3.5)).toBeGreaterThan(3);
    expect(largoReal(30)).toBeLessThan(ADULTA.largo * 1.12);
    for (let y = 0; y < 20; y += 0.25) expect(largoReal(y + 0.25)).toBeGreaterThan(largoReal(y));
    const t0 = tamanoAnaconda(0, ESC);
    const t9 = tamanoAnaconda(9 * 12, ESC);
    expect(t9.largo / t0.largo).toBeGreaterThan(5);
    // Real proportions: the neonate slimmer (200 g at 68 cm), the adult stout; the head narrow.
    expect(t0.grosor / t0.largo).toBeLessThan(t9.grosor / t9.largo);
    expect(t9.cabezaAncho).toBeLessThan(t9.grosor * 0.6);
  });

  it("de pequeña cabe entera por la boquilla; al crecer a escala solo le cabe la cabeza (D5)", () => {
    expect(cabeEntera(0, NECK, ESC)).toBe(true);
    const adulta = tamanoAnaconda(10 * 12, ESC);
    expect(adulta.grosor).toBeGreaterThan(NECK);
    expect(adulta.cabezaAncho).toBeLessThan(NECK);
    expect(cabeEntera(10 * 12, NECK, ESC)).toBe(false);
    // How far in she gets: past her head, not past her neck.
    const s = asomaHasta(10 * 12, NECK, ESC);
    expect(s).toBeGreaterThan(adulta.cabezaLargo);
    expect(s).toBeLessThan(adulta.largo * 0.15);
    expect(grosorEn(s / adulta.largo) * adulta.grosor).toBeLessThanOrEqual(NECK + 1e-6);
  });

  it("la adulta nada en el anillo alrededor de los casquetes: cabe en su ancho de agua libre y lo recorre casi a la mitad", () => {
    const adulta = tamanoAnaconda(10 * 12, ESC);
    expect(adulta.grosor).toBeLessThan(44);
    const vuelta = 2 * Math.PI * 314;
    expect(adulta.largo / vuelta).toBeGreaterThan(0.3);
    expect(adulta.largo / vuelta).toBeLessThan(0.7);
  });

  it("su jornada: nada alrededor, toma el sol quieta (el puente) y se asoma al globo", () => {
    expect(tramoAnaconda(3).que).toBe("nadar");
    expect(tramoAnaconda(7).que).toBe("sol");
    expect(tramoAnaconda(13).que).toBe("asomarse");
    expect(tramoAnaconda(13).label).toMatch(/globo/);
  });

  it("para asomarse va del anillo a la boquilla y sube por su eje, sin saltos (y sale reculando por el mismo camino)", () => {
    const g = { x: 30, z: 20 };
    const pts = entrada(0.4, { x: 0, z: 0, r: 314 }, g, -10, 120, 2);
    expect(Math.hypot(pts[0]!.x - 314 * Math.cos(0.4), pts[0]!.z - 314 * Math.sin(0.4))).toBeLessThan(1e-6);
    const last = pts[pts.length - 1]!;
    expect(last).toEqual({ x: 30, y: 120, z: 20 });
    for (let i = 1; i < pts.length; i++) expect(Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z)).toBeLessThan(2.01);
    // Up the nozzle on its axis (its four cells of 16 m), never wandering off it once above the sea.
    for (const p of pts) if (p.y > 16) expect(Math.hypot(p.x - g.x, p.z - g.z)).toBeLessThan(16);
  });

  it("el huevo, del tamaño de la cría enroscada dentro (ficción: la anaconda real pare crías vivas en su membrana)", () => {
    expect(HUEVO_ANACONDA.largo).toBeGreaterThan(HUEVO_ANACONDA.ancho);
    expect(HUEVO_ANACONDA.fuente).toMatch(/vivas|ovoviv/);
  });
});
