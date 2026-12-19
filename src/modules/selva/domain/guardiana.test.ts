import { describe, expect, it } from "vitest";
import { PERIMETRO_GUARDIANA, rutaGuardiana } from "./guardiana";
import { SOLIMOES } from "../data/mamiraua";
import { LIMITE_SELVA } from "@modules/protecciones/data/protecciones";
import { radioTopeCirculos } from "@modules/protecciones/domain/bosque-en-circulos";

describe("la ronda de la anaconda guardiana", () => {
  it("nada en el Solimões (ancho para sus 160 m) y vuela sobre la várzea, por encima de la barrera", () => {
    expect(SOLIMOES.anchoM).toBeGreaterThan(160 * 4);
    const puntos = Array.from({ length: 400 }, (_, i) => rutaGuardiana((i / 400) * PERIMETRO_GUARDIANA));
    const enRio = puntos.filter((p) => Math.abs(p.x - SOLIMOES.centroX) < SOLIMOES.anchoM / 2 - 80);
    expect(enRio.length).toBeGreaterThan(40);
    for (const p of enRio) expect(p.y).toBeLessThan(0);
    const sobre = puntos.filter((p) => Math.hypot(p.x, p.z) < 400);
    expect(sobre.length).toBeGreaterThan(0);
    for (const p of sobre) expect(p.y - 80).toBeGreaterThan(radioTopeCirculos(LIMITE_SELVA));
  });

  it("es una vuelta cerrada", () => {
    const a = rutaGuardiana(0);
    const b = rutaGuardiana(PERIMETRO_GUARDIANA);
    expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeLessThan(1e-6);
  });
});
