import { describe, expect, it } from "vitest";
import { CINEMATICAS, tipoDe } from "../data/cinematicas";
import { anguloDesde, distanciaCine, empiezaSeguir, poseCine, ritmoCine, seguirFoco } from "./orbita";

describe("T66 (D72): las cinemáticas de los eventos únicos", () => {
  it("cada evento es de cámara mientras no tenga su vídeo", () => {
    for (const d of Object.values(CINEMATICAS)) expect(tipoDe(d), d.id).toBe("camara");
    expect(tipoDe({ id: "x", titulo: "x", duracionS: 5, video: "x.mp4" })).toBe("video");
  });
  it("la cámara gira alrededor del evento, algo por encima, a una distancia que lo ve entero", () => {
    const f = { x: 10, y: 5, z: -3 };
    expect(distanciaCine(0.01)).toBe(0.2);
    expect(distanciaCine(5)).toBe(20);
    expect(distanciaCine(1e4)).toBe(400);
    const p = poseCine(f, 5, 0, 0);
    expect(Math.hypot(p.x - f.x, p.z - f.z)).toBeCloseTo(20, 5);
    expect(p.y).toBeGreaterThan(f.y);
    // Empieza donde estaba la cámara (no salta).
    const cam = { x: 30, y: 0, z: 17 };
    expect(anguloDesde(f, poseCine(f, 5, 0, anguloDesde(f, cam)))).toBeCloseTo(anguloDesde(f, cam), 6);
    expect(anguloDesde(f, poseCine(f, 5, 2, 0))).not.toBeCloseTo(0, 2);
  });
  it("acelera el reloj del evento para que quepa, nunca más lento que el suyo", () => {
    expect(ritmoCine(0.1, 10, 0.001)).toBeCloseTo(0.01, 6);
    expect(ritmoCine(0.1, 10, 0.5)).toBe(0.5);
    expect(ritmoCine(0, 10, 0.2)).toBe(0.2);
  });
});

describe("T120: la cámara sigue a quien nada deprisa (la larva del cangrejo) sin quedarse atrás", () => {
  it("a velocidad constante, en el centro del encuadre (antes, v/3 m detrás)", () => {
    let s = empiezaSeguir({ x: 0, y: 0, z: 0 });
    let f = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 600; i++) {
      f = { x: f.x + 100 / 60, y: f.y + 20 / 60, z: 0 };
      s = seguirFoco(s, f, 1 / 60);
    }
    expect(Math.hypot(s.look.x - f.x, s.look.y - f.y)).toBeLessThan(1);
  });
  it("su vaivén (un cuerpo que nada o aletea) sigue suavizado", () => {
    let s = empiezaSeguir({ x: 0, y: 0, z: 0 });
    let max = 0;
    for (let i = 0; i < 600; i++) {
      const t = i / 60;
      s = seguirFoco(s, { x: Math.sin(8 * t), y: 0, z: 0 }, 1 / 60);
      if (t > 3) max = Math.max(max, Math.abs(s.look.x));
    }
    expect(max).toBeLessThan(0.6);
  });
});
