import { describe, expect, it } from "vitest";
import { estadoDragon, puntosDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { aLaPar } from "@modules/fauna/domain/protector";
import { OBSTACULO_TORMENTA, rondaDragonSabana } from "./guardian";
import { DRAGON_SABANA_REAL, TALLA_DRAGON_SABANA } from "../data/dragon-sabana";

describe("el dragón guardián de la sabana", () => {
  const r = rondaDragonSabana();
  const dia = r.rondaS + r.descansoS;
  const estados = Array.from({ length: 1440 }, (_, i) => estadoDragon(r, (i / 1440) * dia * 2));

  it("tiene la talla de los protectores (la anaconda del 1)", () => {
    expect(aLaPar(TALLA_DRAGON_SABANA.largo)).toBe(true);
    expect(TALLA_DRAGON_SABANA.envergadura / TALLA_DRAGON_SABANA.largo).toBeCloseTo(DRAGON_SABANA_REAL.envergaduraM.value / DRAGON_SABANA_REAL.largoM.value, 6);
  });

  it("ronda por fuera de la tormenta de polvo: ni el cuerpo ni las alas entran en la sabana", () => {
    for (const e of estados)
      for (const p of puntosDragon(r, e)) expect(Math.hypot(p.x - OBSTACULO_TORMENTA.x, p.z - OBSTACULO_TORMENTA.z)).toBeGreaterThan(OBSTACULO_TORMENTA.r);
  });

  it("vuela bajo, como en la imagen, sin que la punta del ala toque la llanura", () => {
    let min = Infinity;
    for (const e of estados) for (const p of puntosDragon(r, e)) min = Math.min(min, p.y);
    expect(min).toBeGreaterThan(50);
    // Bajo: su cuerpo, a menos de 0,6 veces su largo sobre el suelo en la ronda.
    expect(r.altura).toBeLessThan(TALLA_DRAGON_SABANA.largo * 0.6);
  });

  it("su guardia es un baile: sube y baja, se aleja y vuelve, y juega en las crestas", () => {
    const ronda = estados.filter((e) => e.fase === "ronda");
    const ys = ronda.map((e) => e.en.y);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(0.08 * TALLA_DRAGON_SABANA.largo);
    expect(ronda.some((e) => e.pliegue > 0.5)).toBe(true);
    expect(ronda.some((e) => e.cabeceo < -0.1)).toBe(true);
    expect(estados.some((e) => e.fase === "descanso")).toBe(true);
  });
});
