import { PROTECTOR_S1 } from "@modules/sanctuary-one/application/personajes";
import { describe, expect, it } from "vitest";
// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { LEVELS } from "@modules/levels/data/levels";
import { auditarCatalogo } from "../domain/catalogo";
import { AREAS_DE_NIVEL, EN_ESCENA, type AreaCatalogo } from "./en-escena";
import { CATALOGOS } from "./catalogos";
import { documentoCatalogos } from "./documento";

declare const process: { env: Record<string, string | undefined> };
const DOC = "docs/design/catalogos.md";

/**
 * LA PRUEBA COMÚN DE LOS CATÁLOGOS (D176, T135; reglas.md §1.9): para cada santuario y cada área suya, lo que su escena
 * registra (de sus datos) y su catálogo coinciden, y cada entrada tiene fuente, enlace y etiqueta. Lo nuevo (una especie,
 * un sitio, un personaje, un santuario) cae aquí solo: basta con su entrada en `catalogos.ts`.
 */
describe("D176: los catálogos de cada santuario están al día con su escena", () => {
  const areas = Object.keys(EN_ESCENA) as AreaCatalogo[];

  for (const a of areas) {
    it(`${a}: cada cosa que sale tiene su entrada con fuente, enlace y etiqueta, y nada sobra`, () => {
      const fallos = auditarCatalogo(EN_ESCENA[a](), CATALOGOS[a], existsSync);
      expect(fallos, fallos.join("\n")).toEqual([]);
    });
  }

  it("cada área es de un nivel, y cada nivel con escena tiene sus áreas", () => {
    const deNivel = Object.values(AREAS_DE_NIVEL).flat();
    expect([...deNivel].sort()).toEqual([...areas].sort());
    for (const l of LEVELS.filter((x) => x.state !== "proximamente")) expect(AREAS_DE_NIVEL[l.id].length, l.id).toBeGreaterThan(0);
  });

  it("lo que se mira de verdad: especies, sitios y personajes de cada área", () => {
    const tiene = (a: AreaCatalogo, tipo: string, id: string) => CATALOGOS[a].some((e) => e.tipo === tipo && e.id === id);
    expect(tiene("s1", "especie", PROTECTOR_S1.especie)).toBe(true);
    expect(tiene("s1", "personaje", "Linduarda")).toBe(true);
    expect(tiene("s2-nave", "especie", "kraken")).toBe(true);
    expect(tiene("s2-fondo", "sitio", "volcan")).toBe(true);
    expect(tiene("s3-reino", "especie", "dragon")).toBe(true);
    expect(tiene("s3-isla", "especie", "tortuga")).toBe(true);
    expect(tiene("s8", "sitio", "delta-n")).toBe(true);
  });

  it("el documento está al día con los catálogos (CATALOGOS_ESCRIBIR=1 lo regenera)", () => {
    const want = documentoCatalogos();
    if (process.env.CATALOGOS_ESCRIBIR) writeFileSync(DOC, want);
    expect(existsSync(DOC)).toBe(true);
    expect(readFileSync(DOC, "utf8")).toBe(want);
  });
});
