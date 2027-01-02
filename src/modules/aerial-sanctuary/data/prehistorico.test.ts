import { describe, expect, it } from "vitest";
import { DOBLE_MINIMO } from "@modules/fauna/application/tallas-base";
import { santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { FAUNA_PREHISTORICA, FLORA_PREHISTORICA, FUERA_PREHISTORICO } from "./prehistorico";

describe("las nubes prehistóricas (Berón 2027-01-01)", () => {
  it("su fauna y su flora, al doble de su tamaño real como mínimo (D173)", () => expect(FUERA_PREHISTORICO).toBeGreaterThanOrEqual(DOBLE_MINIMO));
  it("en su mapa de guerra viven todos sus insectos, y solo ellos", () => {
    const vive = new Set(santuarioGuerra("reino")!.habitats.flatMap((h) => h.fauna.map((f) => f.especie)));
    expect([...vive].sort()).toEqual([...FAUNA_PREHISTORICA].sort());
  });
  it("cada planta tiene su alto real, con fuente", () => {
    for (const f of FLORA_PREHISTORICA) {
      expect(f.alto.valor, f.id).toBeGreaterThan(1);
      expect(f.alto.fuente.texto.length, f.id).toBeGreaterThan(20);
    }
  });
});
