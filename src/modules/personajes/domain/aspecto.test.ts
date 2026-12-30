import { describe, expect, it } from "vitest";
import { BARBAS, BASES, COLORES_PELO, PELOS, SIN_PELO, TONOS } from "../data/piezas";
import { aspectoDe, peinadoDe } from "./aspecto";
import { normaliza } from "./receta";

describe("a recipe as the sculpted figure's look", () => {
  it("has a hairstyle for each of the catalogue's", () => {
    for (const { id: base } of BASES) for (const p of PELOS[base]) expect(peinadoDe(normaliza({ base, pelo: p.id })), `${base} ${p.id}`).toBeDefined();
    expect(peinadoDe(normaliza({ pelo: SIN_PELO }))).toBe("rapado");
  });
  it("keeps their colours, height and beard", () => {
    const a = aspectoDe(normaliza({ base: "hombre", alturaM: 1.92, tono: "t7", colorPelo: "rubio", barba: "corta" }));
    expect([a.height, a.beard, a.feminine]).toEqual([1.92, "completa", false]);
    expect(a.skin).toBe(TONOS.find((t) => t.id === "t7")!.color);
    expect(a.hair).toBe(COLORES_PELO.find((c) => c.id === "rubio")!.color);
  });
  it("shows every beard as hair on the face", () => {
    for (const b of BARBAS.slice(1)) {
      const a = aspectoDe(normaliza({ base: "hombre", barba: b.id }));
      expect(a.beard !== "ninguna" || a.moustache, b.id).toBe(true);
    }
  });
});
