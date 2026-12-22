import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { FiguraMorfologica } from "./morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import { ALTO_NOMADA_M, HOGARES_LENGAI } from "@modules/lengai/domain/hogares";

describe("la altura de los machos nómadas de la sabana", () => {
  it("es la de su figura dibujada y una décima más (la que usa su rodeo de los edificios-árbol)", () => {
    for (const h of HOGARES_LENGAI.filter((q) => (q.fuera ?? []).some((f) => f.modo === "nomada"))) {
      const m = morfologia(h.especie);
      expect(m, h.especie).toBeDefined();
      const alto = new THREE.Box3().setFromObject(new FiguraMorfologica(m!, { escala: 1 }).root).getSize(new THREE.Vector3()).y;
      expect(ALTO_NOMADA_M[h.especie], h.especie).toBeGreaterThanOrEqual(alto * 1.1 - 0.05);
      expect(ALTO_NOMADA_M[h.especie], h.especie).toBeLessThan(alto * 1.25);
    }
  });
});
