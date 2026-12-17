import { describe, expect, it } from "vitest";
import { FAUNA_POLO } from "../data/hinlopen";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { especiesSinHogar, hogaresPolo } from "./hogares";
import { lugar } from "./hielo";

describe("una familia por animal, cada una en su hogar (Berón 2026-12-17 14:58)", () => {
  it("cada especie del polo tiene exactamente un hogar, con una familia de adulto y crías", () => {
    expect(especiesSinHogar()).toEqual([]);
    expect(hogaresPolo().length).toBe(FAUNA_POLO.length);
    for (const h of hogaresPolo()) {
      expect(h.miembros.length, h.especie).toBeGreaterThanOrEqual(2);
      expect(h.miembros.some((m) => m.escala >= 1), h.especie).toBe(true);
      expect(h.miembros.some((m) => m.escala < 1), h.especie).toBe(true);
      expect(h.fuente.length, h.especie).toBeGreaterThan(20);
    }
  });

  it("cada hogar está dentro de la barrera y en el sitio de su especie", () => {
    const donde: Record<string, string[]> = {
      "oso-polar": ["pedrera"],
      "foca-anillada": ["banquisa"],
      morsa: ["tempano"],
      beluga: ["mar"],
      ballena: ["mar"],
      orca: ["mar"],
      arao: ["acantilado", "pedrera"],
      "gaviota-marfil": ["glaciar"],
      "zorro-artico": ["pedrera"],
      reno: ["playa"],
    };
    for (const h of hogaresPolo()) {
      expect(Math.hypot(h.x, h.z), h.especie).toBeLessThan(LIMITE_POLO.radioCalma);
      expect(donde[h.especie], h.especie).toContain(lugar(h.x, h.z));
    }
  });
});
