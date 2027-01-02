import { describe, expect, it } from "vitest";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { TALLA_UNIDAD, cuerpoMaestro, especieMaestro, figuraMaestro, maestro } from "./guerra-modelos";

const alto = (id: string, oficio?: "guerrero" | "adepto"): number => {
  const g = maestro(id, oficio);
  g.computeBoundingBox();
  return g.boundingBox!.max.y - g.boundingBox!.min.y;
};
const ancho = (id: string, oficio?: "guerrero" | "adepto"): number => {
  const g = maestro(id, oficio);
  g.computeBoundingBox();
  return g.boundingBox!.max.x - g.boundingBox!.min.x;
};

describe("los maestros de la guerra, nacidos de cualquier animal del mapa (Berón 2026-12-30 11:24)", () => {
  const especies = [...new Set(SANTUARIOS_GUERRA.flatMap((s) => s.habitats.flatMap((h) => h.fauna.map((f) => f.especie))))];

  it("se dibuja como el animal del que nació; sin ninguno, como uno de los de su santuario, siempre el mismo", () => {
    expect(especieMaestro({ id: 7, especie: "marmota" }, "sabana")).toBe("marmota");
    const suyo = especieMaestro({ id: 7 }, "sabana");
    expect(SANTUARIOS_GUERRA.find((s) => s.escenario === "sabana")!.maestros).toContain(suyo);
    expect(especieMaestro({ id: 7 }, "sabana")).toBe(suyo);
  });

  it.each(especies)("%s: su figura humana lleva la cabeza de su animal, y su cuerpo mide lo que el de todos", (e) => {
    expect(figuraMaestro(e).root.getObjectByName(`cabeza-${e}`), "la cabeza").toBeDefined();
    // The body is as tall as any master's: a head lower than a person's takes little off, and horns only add.
    expect(alto(e)).toBeGreaterThan(TALLA_UNIDAD.maestro * 0.85);
  });

  it("los cuernos y las astas se alzan sobre el cuerpo en vez de encogerlo, y las antenas no ensanchan la capa", () => {
    for (const e of ["markhor", "reno"]) expect(alto(e), e).toBeGreaterThan(TALLA_UNIDAD.maestro * 1.3);
    // The sorcerer's cape and staff go by the body's arms: the same on the shrimp, feelers and all, as on the lion.
    const c = cuerpoMaestro("adepto");
    const capa = (c.brazo * TALLA_UNIDAD.maestro) / c.alto;
    expect(ancho("leon", "adepto")).toBeLessThan(capa * 3);
    expect(Math.abs(ancho("gamba-cueva", "adepto") - ancho("leon", "adepto"))).toBeLessThan(capa * 2);
  });
});
