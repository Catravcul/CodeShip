import { describe, expect, it } from "vitest";
import { MORFOLOGIAS } from "@modules/fauna/data/morfologia";
import { FAUNA_CRETACICA_MORF } from "@modules/fauna/data/morfologia/cretacicos";
import { FAUNA_CRETACICA, FLORA_CRETACICA, HABITATS_EARTH_MEDIO } from "./cretacico";

describe("earth medio: la fauna y la flora de Hell Creek", () => {
  it("cada animal tiene su figura, su tamaño real es el de ella, y vive en un hábitat del mapa", () => {
    expect(FAUNA_CRETACICA.map((a) => a.id).sort()).toEqual(FAUNA_CRETACICA_MORF.map((m) => m.id).sort());
    for (const a of FAUNA_CRETACICA) {
      expect(a.largo, a.id).toEqual(MORFOLOGIAS.find((m) => m.id === a.id)!.largo);
      expect(a.habitats.length, a.id).toBeGreaterThan(0);
      for (const h of a.habitats) expect(HABITATS_EARTH_MEDIO.map((x) => x.id), a.id).toContain(h);
    }
  });
  it("cada hábitat tiene animales y plantas, y ninguno se repite", () => {
    for (const h of HABITATS_EARTH_MEDIO) {
      expect(FAUNA_CRETACICA.filter((a) => a.habitats.includes(h.id)).length, h.id).toBeGreaterThan(1);
      expect(FLORA_CRETACICA.filter((p) => p.habitats.includes(h.id)).length, h.id).toBeGreaterThan(1);
    }
    for (const l of [FAUNA_CRETACICA, FLORA_CRETACICA]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
  });
  it("cada planta dice su alto y de dónde sale", () => {
    for (const p of FLORA_CRETACICA) {
      expect(p.alto.valor, p.id).toBeGreaterThan(0);
      expect(p.alto.fuente.texto.length, p.id).toBeGreaterThan(10);
      expect(p.fosil, p.id).toMatch(/https?:/);
    }
  });
});
