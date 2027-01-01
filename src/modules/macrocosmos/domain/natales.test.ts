import { describe, expect, it } from "vitest";
import type { Nivel } from "../data/ejercito";
import { HUELLA_M } from "../data/natales";
import { altoDe } from "../data/partida";
import { gastaNatal, humanosDe, natalesDe, radioNatal } from "./natales";

const de = (clase: Nivel, nivel: Nivel = clase) => ({ clase, nivel });

describe("los hechizos pasivos de nacimiento (Berón 2027-01-01)", () => {
  it("la onda de impacto, desde quien nace en el 3, y el doble de sitio con cada nivel: 2, 4 y 8 humanos; 16 como mucho", () => {
    expect(([1, 2, 3, 4, 5, 6, 8] as const).map((n) => humanosDe(de(n), "impacto"))).toEqual([0, 0, 2, 4, 8, 16, 16]);
    expect(([1, 2, 3, 4, 5, 6] as const).map((n) => humanosDe(de(n), "proteccion"))).toEqual([0, 0, 0, 0, 8, 16]);
  });
  it("los héroes y los Wendigos llevan las dos en su versión mayor, desde el nivel 1", () => {
    for (const q of [{ ...de(1), heroe: {} }, { ...de(5, 1), secundario: {} }]) expect([humanosDe(q, "impacto"), humanosDe(q, "proteccion")]).toEqual([16, 16]);
  });
  it("los seres del mapa, por el nivel con que nacen: animal ninguno, quimera 2, abominación 8 y titán 16", () => {
    const ser = (grande?: "quimera" | "abominacion" | "titan") => ({ especie: "x", nivel: 5, ...(grande ? { grande } : {}) });
    expect([ser(), ser("quimera"), ser("abominacion"), ser("titan")].map((q) => [humanosDe(q, "impacto"), humanosDe(q, "proteccion")])).toEqual([[0, 0], [2, 0], [8, 8], [16, 16]]);
  });
  it("subir de nivel no da la que no se tenía, y agranda la que se tiene tanto como a la gente de ese nivel", () => {
    expect(natalesDe(de(2, 8))).toEqual([]);
    expect(gastaNatal(de(4, 8))).toBe(0);
    for (const n of [3, 8] as const) expect(radioNatal(de(3, n), "impacto")).toBeCloseTo(HUELLA_M * Math.SQRT2 * (altoDe(n) / altoDe(1)));
    // Twice the ground with each version.
    expect((radioNatal(de(4, 5), "impacto") / radioNatal(de(3, 5), "impacto")) ** 2).toBeCloseTo(2);
  });
  it("se leen en su marco, con lo que alcanzan y lo que quitan; la catástrofe alcanza lo que diga su forma", () => {
    expect(natalesDe(de(3)).map((h) => h.id)).toEqual(["onda-impacto"]);
    expect(natalesDe(de(5)).map((h) => h.da)).toEqual([expect.stringContaining("sitio para 8 humanos"), expect.stringContaining("36 de energía por segundo")]);
    expect(natalesDe({ ...de(4), forma: "gigante" })).toEqual([]);
  });
});
