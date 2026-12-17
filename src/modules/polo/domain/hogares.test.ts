import { describe, expect, it } from "vitest";
import { FAUNA_POLO } from "../data/hinlopen";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { capacidad, dondeFuera, especiesSinHogar, hogaresPolo, LUGARES_DE } from "./hogares";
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

describe("fase 2: el padre fuera del hogar y el sitio de cada familia (Berón 2026-12-17 15:44)", () => {
  it("cada familia dice dónde está el padre; fuera de casa, cerca o nómada, siempre en sitios de su especie", () => {
    for (const h of hogaresPolo()) {
      expect(h.padre.length, h.especie).toBeGreaterThan(20);
      const enCasa = h.miembros.some((m) => /macho|padre/.test(m.rol));
      // The father is home or away (the humpback: a male apart; never both, never lost).
      expect(enCasa || h.fuera.length > 0, h.especie).toBe(true);
      for (const f of h.fuera) {
        const puntos = f.modo === "cerca" ? [dondeFuera(f, 0)] : Array.from({ length: 60 }, (_, i) => dondeFuera(f, (i / 60) * f.ruta!.vueltaMin));
        const bien = puntos.filter((p) => LUGARES_DE[h.especie]!.includes(lugar(p.x, p.z)) && Math.hypot(p.x, p.z) < LIMITE_POLO.radioCalma);
        expect(bien.length / puntos.length, `${h.especie} ${f.rol}`).toBeGreaterThanOrEqual(0.95);
      }
    }
  });

  it("cada hogar es lo bastante grande para su familia", () => {
    for (const h of hogaresPolo()) expect(capacidad(h).caben, `${h.especie}: ${capacidad(h).m2.toFixed(0)} m²`).toBeGreaterThanOrEqual(h.miembros.length);
  });
});
