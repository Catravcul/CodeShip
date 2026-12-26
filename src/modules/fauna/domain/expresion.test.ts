import { describe, expect, it } from "vitest";
import {
  EMOCIONES,
  EXPRESIONES,
  FUENTES_EXPRESION,
  anclasCara,
  caraEn,
  emocionDeRonda,
  exageraCara,
  juegoEn,
  mezclaCara,
  type HuesoCara,
} from "./expresion";

/**
 * O14 (Berón 2026-12-16 21:07: «no he visto que guardián baile, no parecía divertirse… darle más expresión a las caras de
 * los guardianes y emblemas para poder reconocer lo que sienten… quizás con un tipo de sonrisa»): la expresión común.
 */
describe("O14: la expresión de guardianes y emblemas (cara y cuerpo)", () => {
  it("cada emoción con su cara: la alegría y el juego sonríen y entornan los ojos; la calma, no", () => {
    for (const e of EMOCIONES) expect(EXPRESIONES[e], e).toBeDefined();
    const { calma, alegria, juego } = EXPRESIONES;
    expect(alegria.cara.comisura).toBeGreaterThan(0.6);
    expect(juego.cara.comisura).toBeGreaterThan(0.6);
    expect(calma.cara.comisura).toBeLessThan(0.3);
    expect(alegria.cara.ojoSonrisa).toBeGreaterThan(calma.cara.ojoSonrisa);
    // The play face: the relaxed open mouth (canids and primates), more open than plain joy.
    expect(juego.cara.boca).toBeGreaterThan(alegria.cara.boca);
    expect(calma.cara.boca).toBe(0);
  });

  it("el cuerpo que juega: menea la cola más deprisa y más ancho (y hacia la derecha), hace la reverencia y da vueltas", () => {
    const { calma, juego } = EXPRESIONES;
    expect(juego.cuerpo.cola.hz).toBeGreaterThan(calma.cuerpo.cola.hz);
    expect(juego.cuerpo.cola.amp).toBeGreaterThan(calma.cuerpo.cola.amp);
    expect(juego.cuerpo.cola.sesgo).toBeGreaterThan(0);
    expect(juego.cuerpo.reverencia.cadaS).toBeGreaterThan(0);
    expect(juego.cuerpo.vuelta.cadaS).toBeGreaterThan(0);
    expect(calma.cuerpo.reverencia.cadaS).toBe(0);
  });

  it("con su fuente: lo real (la reverencia, la boca abierta relajada, la cola a la derecha, la sonrisa de los ojos) y lo nuestro", () => {
    const real = FUENTES_EXPRESION.filter((f) => f.reality === "real").map((f) => f.fuente).join(" ");
    expect(real).toMatch(/Bekoff/);
    expect(real).toMatch(/Quaranta/);
    expect(real).toMatch(/Ekman/);
    expect(FUENTES_EXPRESION.some((f) => /delf/i.test(f.que) && f.reality === "real")).toBe(true);
    expect(FUENTES_EXPRESION.some((f) => f.reality === "nuestro")).toBe(true);
  });

  it("caraEn parpadea de vez en cuando (no todos a la vez) y, jugando, jadea con la boca", () => {
    const cerrado = (sem: number) => Array.from({ length: 400 }, (_, i) => caraEn("juego", i * 0.05, sem).parpado).filter((p) => p > 0.9).length;
    expect(cerrado(0)).toBeGreaterThan(0);
    expect(cerrado(0)).toBeLessThan(40);
    const a = Array.from({ length: 200 }, (_, i) => caraEn("juego", i * 0.05, 0).parpado > 0.9);
    const b = Array.from({ length: 200 }, (_, i) => caraEn("juego", i * 0.05, 1.7).parpado > 0.9);
    expect(a).not.toEqual(b);
    const bocas = Array.from({ length: 50 }, (_, i) => caraEn("juego", i * 0.1).boca);
    expect(Math.max(...bocas) - Math.min(...bocas)).toBeGreaterThan(0.05);
    expect(caraEn("calma", 3).boca).toBe(0);
  });

  it("mezclaCara pasa de una cara a otra sin saltos", () => {
    const a = caraEn("calma", 1);
    const b = caraEn("juego", 1);
    expect(mezclaCara(a, b, 0).comisura).toBeCloseTo(a.comisura, 9);
    expect(mezclaCara(a, b, 1).comisura).toBeCloseTo(b.comisura, 9);
    expect(mezclaCara(a, b, 0.5).comisura).toBeCloseTo((a.comisura + b.comisura) / 2, 9);
  });

  it("juegoEn: la reverencia y la vuelta, de vez en cuando y en [0, 1]; la cola, a la derecha de media", () => {
    const xs = Array.from({ length: 4000 }, (_, i) => juegoEn("juego", i * 0.1));
    for (const x of xs) {
      expect(x.reverencia).toBeGreaterThanOrEqual(0);
      expect(x.reverencia).toBeLessThanOrEqual(1);
      expect(x.vuelta).toBeGreaterThanOrEqual(0);
      expect(x.vuelta).toBeLessThanOrEqual(1);
    }
    expect(xs.some((x) => x.reverencia > 0.95)).toBe(true);
    expect(xs.some((x) => x.vuelta > 0 && x.vuelta < 1)).toBe(true);
    expect(xs.filter((x) => x.reverencia > 0).length).toBeLessThan(xs.length / 2);
    expect(xs.reduce((s, x) => s + x.cola, 0) / xs.length).toBeGreaterThan(0);
    expect(juegoEn("calma", 12).reverencia).toBe(0);
  });

  it("los guardianes, jugando en su ronda; descansando, en calma", () => {
    expect(emocionDeRonda("ronda")).toBe("juego");
    expect(emocionDeRonda("descanso")).toBe("calma");
  });

  it("exagerada según su talla: un gigante de kilómetros se ve sonreír de lejos (nuestro); uno pequeño, tal cual", () => {
    expect(exageraCara(0.3)).toBe(1);
    expect(exageraCara(3600)).toBeGreaterThan(1.5);
    expect(exageraCara(3600)).toBeLessThanOrEqual(3);
    expect(exageraCara(36000)).toBeLessThanOrEqual(3);
  });

  describe("anclasCara: dónde van los ojos y la boca, del esqueleto de cada animal (sin datos a mano)", () => {
    const h = (id: string, padre: string | null, en: [number, number, number], centro: [number, number, number], tam: [number, number, number]): HuesoCara => ({ id, padre, en, centro, tam });
    const pez: HuesoCara[] = [
      h("craneo", null, [0, 0, 0], [0, 0, 0.05], [0.07, 0.07, 0.1]),
      h("mandibula", "craneo", [0, -0.027, 0.008], [0, -0.01, 0.1], [0.04, 0.02, 0.2]),
      h("ojo-izq", "craneo", [-0.033, 0.021, 0.055], [0, 0, 0], [0.013, 0.025, 0.025]),
      h("ojo-der", "craneo", [0.033, 0.021, 0.055], [0, 0, 0], [0.013, 0.025, 0.025]),
    ];
    it("los ojos: cada ojo-*, con su lado y su tamaño (la mitad de su bloque)", () => {
      const a = anclasCara(pez);
      expect(a.ojos.map((o) => [o.hueso, o.lado])).toEqual([["ojo-izq", -1], ["ojo-der", 1]]);
      expect(a.ojos[0]!.r).toEqual([0.0065, 0.0125, 0.0125]);
    });
    it("la boca de hocico largo (el delfín, el ictiosaurio, el cerdo): la línea de cada lado de la mandíbula, de la punta a la comisura, que sube", () => {
      const b = anclasCara(pez).boca!;
      expect(b.hueso).toBe("mandibula");
      expect(b.lados).toHaveLength(2);
      for (const l of b.lados) {
        expect(l.hasta[2]).toBeLessThan(l.desde[2]);
        expect(Math.sign(l.desde[0])).toBe(Math.sign(l.hasta[0]));
        expect(l.desde[1]).toBeCloseTo(0, 9);
      }
      expect(b.lados[0]!.desde[0]).toBeCloseTo(-0.02, 9);
      expect(b.lados.map((l) => l.fuera)).toEqual([[-1, 0, 0], [1, 0, 0]]);
    });
    it("la boca de frente (la abeja, entre sus dos mandíbulas): del medio a cada mandíbula", () => {
      const b = anclasCara([
        h("cabeza", null, [0, 0, 0], [0, 0, 0.08], [0.26, 0.22, 0.16]),
        h("mandibula-izq", "cabeza", [-0.057, -0.074, 0.136], [0, 0, 0], [0.03, 0.02, 0.03]),
        h("mandibula-der", "cabeza", [0.057, -0.074, 0.136], [0, 0, 0], [0.03, 0.02, 0.03]),
      ]).boca!;
      expect(b.hueso).toBe("cabeza");
      expect(b.lados.map((l) => Math.sign(l.hasta[0]))).toEqual([-1, 1]);
      expect(b.lados[0]!.desde[0]).toBeCloseTo(0, 9);
      expect(b.lados[0]!.fuera).toEqual([0, 0, 1]);
    });
    it("sin mandíbula (el cangrejo herradura), sin boca: solo los ojos", () => {
      expect(anclasCara([h("ojo-izq", "segmento-0", [-0.1, 0, 0.3], [0, 0, 0], [0.01, 0.01, 0.02])]).boca).toBeUndefined();
    });
  });
});
