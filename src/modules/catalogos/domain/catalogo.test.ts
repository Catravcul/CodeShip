import { describe, expect, it } from "vitest";
import { auditarCatalogo, enlaceDe, type EntradaCatalogo, type EnEscena } from "./catalogo";

const e = (over: Partial<EntradaCatalogo> = {}): EntradaCatalogo => ({
  tipo: "especie",
  id: "tortuga",
  nombre: "Tortuga gigante de Santa Cruz",
  etiqueta: "real",
  fuente: "Wikipedia, Chelonoidis porteri",
  enlace: "https://en.wikipedia.org/wiki/Chelonoidis_porteri",
  ...over,
});
const s = (id = "tortuga", tipo: EnEscena["tipo"] = "especie"): EnEscena => ({ tipo, id, donde: "la isla" });
const existe = (ruta: string) => ruta === "docs/design/dragon.md";

describe("el catálogo frente a la escena (D176)", () => {
  it("al día: nada que decir", () => {
    expect(auditarCatalogo([s()], [e()], existe)).toEqual([]);
  });

  it("falla si en la escena sale algo sin su entrada, y dice dónde sale", () => {
    const f = auditarCatalogo([s(), s("iguana-marina")], [e()], existe);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatch(/iguana-marina.*la isla/);
  });

  it("falla si el catálogo lista algo que ya no sale", () => {
    expect(auditarCatalogo([], [e()], existe)[0]).toMatch(/tortuga.*ya no sale/);
  });

  it("la misma id en otro tipo es otra cosa", () => {
    expect(auditarCatalogo([s("tortuga", "sitio")], [e()], existe)).toHaveLength(2);
  });

  it("falla si una entrada no tiene fuente, ni enlace, o su etiqueta no es de las cuatro", () => {
    expect(auditarCatalogo([s()], [e({ fuente: " " })], existe)[0]).toMatch(/sin fuente/);
    expect(auditarCatalogo([s()], [e({ enlace: "" })], existe)[0]).toMatch(/sin enlace/);
    expect(auditarCatalogo([s()], [e({ enlace: "wikipedia" })], existe)[0]).toMatch(/sin enlace/);
    expect(auditarCatalogo([s()], [e({ etiqueta: "supuesto" as never })], existe)[0]).toMatch(/etiqueta/);
  });

  it("el enlace puede ser un documento del repositorio, si existe", () => {
    expect(auditarCatalogo([s()], [e({ enlace: "docs/design/dragon.md" })], existe)).toEqual([]);
    expect(auditarCatalogo([s()], [e({ enlace: "docs/design/no-esta.md" })], existe)[0]).toMatch(/no existe/);
  });

  it("falla si una entrada está dos veces", () => {
    expect(auditarCatalogo([s()], [e(), e()], existe)[0]).toMatch(/dos veces/);
  });

  it("el enlace de un texto es su primera dirección web, sin la puntuación de detrás", () => {
    expect(enlaceDe("Wikipedia, https://en.wikipedia.org/wiki/Goblin_shark); y más")).toBe("https://en.wikipedia.org/wiki/Goblin_shark");
    expect(enlaceDe("GBIF https://gbif.org/species/5864208, el largo")).toBe("https://gbif.org/species/5864208");
    expect(enlaceDe("Jamieson 2015")).toBeUndefined();
  });
});
