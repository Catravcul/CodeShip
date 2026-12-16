import { describe, expect, it } from "vitest";
import { AREAS_FAUNA } from "./tallas-base";
import { GRUPOS_REALES } from "@modules/fauna/data/grupos-reales";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { enGrupoS3, gruposS1Fuera, gruposSabana, type GrupoEnEscena } from "./grupos-escena";

/**
 * N2 (Berón 2026-12-16 09:33: «la revisión de cada animal y packs/rebaños que pedí»): UNA PRUEBA para el grupo de cada
 * especie de base, en cada área (las de hoy y las futuras, del registro de tallas): su grupo real con fuente, y su
 * escena lo pone como vive (del tamaño de un grupo real, y solo con los suyos si es de grupo).
 */
const animales = Object.values(AREAS_FAUNA)
  .flatMap((a) => a ?? [])
  .flatMap((a) => a.especies().filter((e) => e.reino === "animal").map((e) => ({ area: a.id, id: e.id })));

const enRango = (gs: readonly GrupoEnEscena[]) => {
  for (const q of gs) {
    const r = GRUPOS_REALES[q.especie]!;
    // Uno aparte a propósito (el lobo solitario): solo, y dice por qué.
    if (q.aparte) {
      expect(q.n, q.donde).toBe(1);
      expect(q.aparte.length).toBeGreaterThan(20);
      continue;
    }
    expect(r, q.especie).toBeDefined();
    expect(q.n, `${q.especie} en ${q.donde}: ${q.n}, y en la naturaleza ${r.min}–${r.max} (${r.unidad})`).toBeGreaterThanOrEqual(r.min);
    expect(q.n, `${q.especie} en ${q.donde}: ${q.n}, y en la naturaleza ${r.min}–${r.max} (${r.unidad})`).toBeLessThanOrEqual(r.max);
  }
};

describe("N2: el grupo de cada especie, real y en escena", () => {
  it("cada especie de base de cada área tiene su grupo real, con fuente", () => {
    for (const a of animales) {
      const r = GRUPOS_REALES[a.id];
      expect(r, `${a.area}: ${a.id}`).toBeDefined();
      expect(r!.fuente.length, a.id).toBeGreaterThan(20);
      expect(r!.min, a.id).toBeLessThanOrEqual(r!.max);
    }
  });

  it("el 1, fuera: cada nido es un grupo del tamaño de los reales (los osos, cada osa con su osezno: no seis en una osera)", () => {
    enRango(gruposS1Fuera());
  });

  it("la sabana: cada especie en un grupo del tamaño de los reales (la manada de leones, el clan, la familia de elefantes, el rebaño), y junto", () => {
    const gs = gruposSabana();
    enRango(gs);
    // Junto: a unos pocos cuerpos unos de otros, nunca repartidos por todo su sitio (las gacelas estaban en 600 m).
    for (const q of gs) {
      const f = AREA2_S1.fauna.find((x) => x.id === q.especie)!;
      expect(q.radio, `${q.especie}: ${Math.round(q.radio)} m`).toBeLessThanOrEqual(Math.max(50, 5 * f.realM * AREA2_S1.fuera * Math.sqrt(q.n)));
    }
  });

  it("el 3: los que viven en colonia, bandada o grupo familiar andan con los suyos; los solitarios y territoriales, no", () => {
    const s3 = animales.filter((a) => a.area === "s3:isla");
    expect(s3.length).toBeGreaterThan(5);
    for (const a of s3) {
      const u = GRUPOS_REALES[a.id]!.unidad;
      const grupo = u === "colonia" || u === "rebaño" || u === "manada" || u === "familia" || u === "banco";
      expect(enGrupoS3(a.id), `${a.id} (${u})`).toBe(grupo);
    }
  });
});
