import { describe, expect, it } from "vitest";
import { LETRAS_NADO_FONDO, NADO_FONDO_MS, NadoFondo, SOBRE_SUELO_M, TECHO_FONDO_M, botonesDe, mandoDeEscena } from "./nado-fondo";

const llano = () => 0;
const quieto = { forward: 0, right: 0, yaw: 0, pitch: 0, sube: 0 };

describe("T117 (D154): nadar en el fondo como en la nave", () => {
  it("A sube hasta el techo de la escena y X baja hasta el sedimento, sin pasarlos", () => {
    const n = new NadoFondo(llano, 0, 2, 6);
    for (let i = 0; i < 20; i++) n.paso(0.1, { ...quieto, sube: 1 });
    expect(n.body.y).toBeCloseTo(2 + 2 * NADO_FONDO_MS, 5);
    n.marcha(1);
    n.marcha(1);
    n.marcha(1);
    n.marcha(1);
    for (let i = 0; i < 2000; i++) n.paso(0.1, { ...quieto, sube: 1 });
    expect(n.body.y).toBe(TECHO_FONDO_M);
    for (let i = 0; i < 2000; i++) n.paso(0.1, { ...quieto, sube: -1 });
    expect(n.body.y).toBe(SOBRE_SUELO_M);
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
