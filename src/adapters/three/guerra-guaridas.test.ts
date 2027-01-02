import { describe, expect, it } from "vitest";
import { HABITATS } from "@modules/macrocosmos/data/mapa";
import { SANTUARIOS_GUERRA, TIERRAS_ANTERIORES } from "@modules/macrocosmos/data/santuarios-guerra";
import { BIOMAS, PAISAJES } from "./guerra-campo";
import { GUARIDAS } from "./guerra-guaridas";

const hueco = HABITATS.huecos.findIndex((h) => h.nucleo === "guarida");

describe("las guaridas de las abominaciones (Berón 2026-12-31)", () => {
  it("cada hábitat de cada santuario tiene su suelo", () => {
    for (const s of [...SANTUARIOS_GUERRA, ...TIERRAS_ANTERIORES]) {
      expect(BIOMAS[s.escenario], s.escenario).toBeDefined();
      for (const h of s.habitats) expect(PAISAJES[h.id], h.id).toBeDefined();
    }
  });
  it.each(SANTUARIOS_GUERRA)("$escenario: la suya se reconoce de lejos, es solo suya y su pie cabe donde no se pisa", ({ habitats }) => {
    const { id } = habitats[hueco]!;
    const g = GUARIDAS[id]!();
    const p = g.attributes.position!;
    const { nucleoM } = HABITATS.huecos[hueco]!;
    let alto = 0;
    let pie = 0;
    for (let i = 0; i < p.count; i++) {
      alto = Math.max(alto, p.getY(i));
      if (p.getY(i) < 2) pie = Math.max(pie, Math.hypot(p.getX(i), p.getZ(i)));
    }
    expect(alto, id).toBeGreaterThan(12);
    expect(alto, id).toBeLessThan(26);
    expect(pie, id).toBeLessThan(nucleoM + 1.5);
    expect(p.count / 3, id).toBeLessThan(2500);
    expect(SANTUARIOS_GUERRA.filter((s) => s.habitats.some((h) => h.id === id))).toHaveLength(1);
  });
});
