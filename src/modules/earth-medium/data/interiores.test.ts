import { describe, expect, it } from "vitest";
import { pruebaInteriores } from "@modules/nubes-abierto/domain/interiores.test-util";
import { ISLA_TIERRA, NODOS_TIERRA } from "./earth-medium";
import { GENTE_DENTRO, INTERIORES_TIERRA, PUERTA_TIERRA, PUESTOS_TIERRA } from "./interiores";

// (The Terminal has neither plate nor rooms yet.)
describe("los interiores de earth medio", () => {
  pruebaInteriores({ carpeta: "tierra", ids: NODOS_TIERRA.map((n) => n.id).filter((id) => id !== "terminal"), interiores: INTERIORES_TIERRA, puestos: PUESTOS_TIERRA, puertas: PUERTA_TIERRA, cuantas: 45 });

  it("caben en el jardín de su isla y hay gente en todas sus salas", () => {
    for (const [id, i] of Object.entries(INTERIORES_TIERRA)) {
      expect(i.radioM, id).toBeLessThan(ISLA_TIERRA.rz * 0.88);
      const con = new Set(PUESTOS_TIERRA[id]!.slice(0, GENTE_DENTRO).map((p) => p.sala));
      for (const s of i.salas) expect(con.has(s.id), `${id}:${s.id}`).toBe(true);
    }
  });
});
