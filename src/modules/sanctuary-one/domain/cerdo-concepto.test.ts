import { describe, expect, it } from "vitest";
import { ALARGA, blastomeros, conceptoAt, embrionForma, HILO_MAX_M, lineaEmbrion, ZIGOTO_M } from "./cerdo-concepto";

describe("D127: las primeras semanas reales del cerdo", () => {
  it("las células se dividen en su día: 1, 2, 4, 8, la mórula y luego el blastocisto hueco", () => {
    expect([0.5, 1.5, 2.5, 3.5, 4.2, 4.8].map((d) => conceptoAt(d).celulas)).toEqual([1, 2, 4, 8, 16, 32]);
    expect(conceptoAt(5.5).celulas).toBe(0);
    expect(conceptoAt(4).cavidad).toBe(0);
    expect(conceptoAt(5.5).cavidad).toBe(1);
  });

  it("su tamaño real: un cigoto de 0,15 mm que no crece dentro de la zona; eclosiona el día 7 y llega a 1 cm", () => {
    expect(ZIGOTO_M).toBeCloseTo(0.00015, 6);
    expect(conceptoAt(4).largo).toBe(ZIGOTO_M);
    expect(conceptoAt(6).zona).toBe(1);
    expect(conceptoAt(8).zona).toBe(0);
    expect(conceptoAt(11).ancho).toBeCloseTo(0.01, 4);
  });

  it("se alarga en horas: de bola de 1 cm a hilo de más de 15 cm en menos de 3 h, y a un metro", () => {
    expect(conceptoAt(ALARGA.desde).largo).toBeCloseTo(0.01, 4);
    expect(conceptoAt(ALARGA.hilo).largo).toBeGreaterThanOrEqual(0.15);
    expect((ALARGA.hilo - ALARGA.desde) * 24).toBeLessThanOrEqual(3);
    expect(conceptoAt(16).largo).toBe(HILO_MAX_M);
    expect(conceptoAt(16).ancho).toBeLessThan(0.002);
    expect(conceptoAt(21).visible).toBe(0);
    // Nunca encoge su largo.
    let prev = 0;
    for (let d = 0; d < 20; d += 0.01) {
      const l = conceptoAt(d).largo;
      expect(l).toBeGreaterThanOrEqual(prev - 1e-12);
      prev = l;
    }
  });

  it("los blastómeros caben en su zona y no se montan", () => {
    for (const n of [1, 2, 4, 8, 16, 32]) {
      const b = blastomeros(n);
      expect(b).toHaveLength(n);
      for (const c of b) expect(Math.hypot(...c.en) + c.r).toBeLessThanOrEqual(1.0001);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(b[i]!.en[0] - b[j]!.en[0], b[i]!.en[1] - b[j]!.en[1], b[i]!.en[2] - b[j]!.en[2]);
        expect(d, `${n}: ${i}-${j}`).toBeGreaterThan(b[i]!.r * (n > 8 ? 0.8 : 1.2));
      }
    }
  });

  it("el embrión temprano: disco plano, se curva en C, somitas (Carnegie), corazón, yemas delanteras antes que traseras", () => {
    expect(embrionForma(13.5).plano).toBe(1);
    expect(embrionForma(16).plano).toBe(0);
    expect(embrionForma(14).somitas).toBeGreaterThanOrEqual(1);
    expect(embrionForma(14).somitas).toBeLessThanOrEqual(3);
    expect(embrionForma(16).somitas).toBeGreaterThanOrEqual(13);
    expect(embrionForma(18).somitas).toBeGreaterThanOrEqual(30);
    expect(embrionForma(14.5).corazon).toBe(0);
    expect(embrionForma(17).corazon).toBe(1);
    expect(embrionForma(17.8).brazos).toBeGreaterThan(embrionForma(17.8).piernas);
    expect(embrionForma(13.5).flexion).toBe(0);
    expect(embrionForma(21).flexion).toBe(1);
    // La C: la cabeza y la cola se acercan.
    const d = (f: number) => {
      const a = lineaEmbrion(f, 0);
      const b = lineaEmbrion(f, 1);
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
    expect(d(0)).toBeCloseTo(1, 3);
    expect(d(1)).toBeLessThan(0.45);
  });
});
