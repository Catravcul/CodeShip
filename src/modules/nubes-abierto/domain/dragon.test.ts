import { describe, expect, it } from "vitest";
import MEDIDAS from "@modules/nubes-modelos/data/medidas.json";
import { LIMITE_NUBES } from "@modules/protecciones/data/protecciones";
import { DRAGON_NUBES as D, NODOS } from "../data/nubes-abierto";
import { alturaVuelo, enVuelo } from "./dragon";

describe("el vuelo del dragón de gas", () => {
  const m = MEDIDAS.mantas.dragon;
  it("pasa por encima de todas las islas y de sus torres, sin tocarlas", () => {
    const cima = Math.max(...NODOS.map((n) => n.y + MEDIDAS.islas[n.id as keyof typeof MEDIDAS.islas].altoM));
    for (let a = 0; a < 6.3; a += 0.05) expect(alturaVuelo(a) - m.bajaM * D.k).toBeGreaterThan(cima + 15);
  });
  it("cabe entero dentro de la tormenta que cierra el sitio", () => {
    expect(D.r + (m.anchoM / 2) * D.k).toBeLessThan(LIMITE_NUBES.radioCalma);
  });
  it("es colosal (más de un kilómetro) y no se muerde la cola", () => {
    expect(m.largoM * D.k).toBeGreaterThan(1000);
    expect(m.largoM * D.k).toBeLessThan(Math.PI * D.r);
  });
  it("avanza hacia donde mira", () => {
    const [p, q, c] = [enVuelo(0), enVuelo(1), enVuelo(0, m.hastaX)];
    expect((q.x - p.x) * (c.x - p.x) + (q.z - p.z) * (c.z - p.z)).toBeGreaterThan(0);
    expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeCloseTo(D.ms, 1);
  });
});
