import { describe, expect, it } from "vitest";
import { LETRAS_NADO_FONDO, NADO_FONDO_MS, NadoFondo, SOBRE_SUELO_M, TECHO_FONDO_M, botonesDe, mandoDeEscena } from "./nado-fondo";
import { BARRERA_FONDO } from "../data/limites-fondo";
import { alcanceBarrera, radialEsfera, radioEmpuje, radioLanza, radioTopeBarrera } from "@modules/protecciones/domain/barrera-esferica";

const B = BARRERA_FONDO;
const dist = (b: { x: number; y: number; z: number }) => radialEsfera(B, b).d;

const llano = () => 0;
const quieto = { forward: 0, right: 0, yaw: 0, pitch: 0, sube: 0 };

describe("T117 (D154): nadar en el fondo como en la nave", () => {
  it("A sube hasta que la barrera la frena (sin techo seco ni cuadrado) y X baja hasta el sedimento, sin pasarlo", () => {
    const n = new NadoFondo(llano, 0, 2, 6);
    for (let i = 0; i < 20; i++) n.paso(0.1, { ...quieto, sube: 1 });
    expect(n.body.y).toBeCloseTo(2 + 2 * NADO_FONDO_MS, 5);
    // Crawl at ×6 (12 m/s): less than the strong current, she is held in the push band, short of the shell that flings.
    for (let g = 0; g < 3; g++) n.marcha(1);
    for (let i = 0; i < 6000; i++) n.paso(0.1, { ...quieto, sube: 1 });
    expect(dist(n.body)).toBeGreaterThan(radioEmpuje(B));
    expect(Math.abs(dist(n.body) - alcanceBarrera(B, n.velocidad))).toBeLessThan(15);
    expect(n.body.y).toBeLessThan(TECHO_FONDO_M);
    for (let i = 0; i < 6000; i++) n.paso(0.1, { ...quieto, sube: -1 });
    expect(n.body.y).toBe(SOBRE_SUELO_M);
  });

  it("de lado, la barrera la devuelve: más lejos cuanto más deprisa, nunca en la capa de fuera ni de golpe", () => {
    const fuera = (gears: number) => {
      const n = new NadoFondo(llano, 0, 50, B.radioCalma - 300);
      for (let g = 0; g < gears; g++) n.marcha(1);
      // Swimming south (+z: yaw π faces +z) for a long while.
      let antes = dist(n.body);
      let maxPaso = 0;
      for (let i = 0; i < 8000; i++) {
        n.paso(0.1, { ...quieto, forward: 1, yaw: Math.PI });
        const r = dist(n.body);
        maxPaso = Math.max(maxPaso, r - antes);
        antes = r;
      }
      return { r: dist(n.body), v: n.velocidad, maxPaso };
    };
    const lento = fuera(0);
    const rapido = fuera(3);
    for (const f of [lento, rapido]) {
      expect(f.r).toBeGreaterThan(B.radioCalma);
      expect(f.r).toBeLessThan(radioLanza(B));
      // The weak drag may carry her outwards a little (it drags along the fronts), never with a jolt.
      expect(f.maxPaso).toBeLessThanOrEqual(f.v * 0.1 + 0.02);
    }
    expect(rapido.r).toBeGreaterThan(lento.r + 50);
  });

  it("O13: a ×9 vence la corriente fuerte, llega a la capa de fuera y sale lanzada hacia dentro; nunca la pasa", () => {
    const n = new NadoFondo(llano, 0, 50, B.radioCalma - 100);
    for (let g = 0; g < 4; g++) n.marcha(1);
    let lanzada = false;
    let max = 0;
    let caida = 0;
    for (let i = 0; i < 3000; i++) {
      const antes = dist(n.body);
      n.paso(0.1, { ...quieto, forward: 1, yaw: Math.PI });
      if (n.ultimo?.lanzada) lanzada = true;
      max = Math.max(max, dist(n.body));
      caida = Math.max(caida, antes - dist(n.body));
    }
    expect(lanzada).toBe(true);
    expect(max).toBeLessThanOrEqual(radioTopeBarrera(B) + 1e-6);
    expect(caida).toBeGreaterThan(1);
  });

  it("el joystick la lleva hacia donde mira; mirando arriba, sube (la física de free-walk)", () => {
    const n = new NadoFondo(llano, 0, 10, 0);
    n.paso(1, { ...quieto, forward: 1 });
    expect(n.body.z).toBeCloseTo(-NADO_FONDO_MS, 5);
    const y0 = n.body.y;
    n.paso(1, { ...quieto, forward: 1, pitch: 0.6 });
    expect(n.body.y).toBeGreaterThan(y0 + 0.4);
  });

  it("las marchas del agua: nadar, crol, x3… como en la nave", () => {
    const n = new NadoFondo(llano, 0, 10, 0);
    expect(n.etiqueta).toBe("nadar");
    const v0 = n.velocidad;
    n.marcha(1);
    expect(n.etiqueta).toBe("crol");
    n.marcha(1);
    expect(n.etiqueta).toBe("x3");
    expect(n.velocidad).toBeGreaterThan(v0 * 3);
  });

  it("nunca bajo el sedimento ni las paredes", () => {
    const n = new NadoFondo((x) => x, 50, 0, 0);
    expect(n.body.y).toBe(50 + SOBRE_SUELO_M);
  });
});

describe("T117 (D154): el mando del fondo, el mismo que el de la nave", () => {
  const f = () => undefined;
  const nave = { grimorio: {}, plus: { label: "Tareas" }, areas: f, home: f, view: f, zoom: f, moves: ["X", "A", "L", "R"].map((letter) => ({ letter })) };
  it("ningún botón de la nave falta en el fondo (hechizos, Misiones, Mapa, Vista, Ajustes, zoom, A, X, L, R)", () => {
    const fondo = mandoDeEscena(nave as typeof nave, { view: f, zoom: f, home: f, moves: LETRAS_NADO_FONDO.map((letter) => ({ letter })) } as unknown as typeof nave);
    const tiene = botonesDe(fondo);
    for (const b of botonesDe(nave)) expect(tiene, b).toContain(b);
  });
  it("sin la nave, solo lo suyo", () => {
    expect(botonesDe(mandoDeEscena(undefined, { zoom: f } as { zoom: () => void }))).toEqual(["zoom"]);
  });
});
