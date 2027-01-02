// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import { EDIFICIOS } from "@modules/macrocosmos/data/ejercito";
import { SANTUARIOS_GUERRA, colosalesDe } from "@modules/macrocosmos/data/santuarios-guerra";
import { EDIFICIOS as EDIFICIOS_OASIS } from "@modules/oasis/data/oasis";
import { ARBOLES_POLO } from "@modules/polo/data/arboles-polo";
import { SITIOS_POLARES } from "@modules/polo/data/polares";
import { CATALOGO_EDIFICIOS } from "./adapters/three/catalogo-edificios";
import { FICHAS_EDIFICIOS, SANTUARIOS_CATALOGO } from "./edificios-catalogo";

/** Berón 2026-12-30: the buildings of every sanctuary in their catalogue, with its filter. */
describe("catálogo de edificios de todos los santuarios", () => {
  const de = (s: string) => FICHAS_EDIFICIOS.filter((e) => e.santuario === s);

  it("tiene a cada uno una sola vez, en un santuario del filtro que existe y con sus vistas distintas", () => {
    expect(new Set(FICHAS_EDIFICIOS.map((e) => e.id)).size).toBe(FICHAS_EDIFICIOS.length);
    expect(new Set(FICHAS_EDIFICIOS.map((e) => `${e.nombre}|${e.santuario}`)).size).toBe(FICHAS_EDIFICIOS.length);
    for (const s of SANTUARIOS_CATALOGO) {
      expect(ESCENARIOS.some((e) => e.id === s.id), s.id).toBe(true);
      expect(de(s.id).length, s.id).toBeGreaterThan(0);
    }
    expect(SANTUARIOS_CATALOGO.reduce((n, s) => n + de(s.id).length, 0)).toBe(FICHAS_EDIFICIOS.length);
    for (const e of FICHAS_EDIFICIOS) expect(new Set(e.vistas.map((v) => v.id)).size, e.id).toBe(e.vistas.length);
  });

  it("tiene los del mundo abierto: la Sabana, el Polo, el Terreno Polar y el oasis", () => {
    const abiertos = FICHAS_EDIFICIOS.filter((e) => e.vistas[0]!.id === "mundo").map((e) => e.id);
    for (const id of [...CATALOGO_EDIFICIOS.map((e) => e.id), ...ARBOLES_POLO.map((t) => `arbol-${t.id}`), ...SITIOS_POLARES.map((s) => s.modelo), ...EDIFICIOS_OASIS.map((e) => e.modelo)]) expect(abiertos).toContain(id);
  });

  it("tiene todos los que cada santuario levanta en la guerra, una vez cada uno", () => {
    for (const s of SANTUARIOS_GUERRA) {
      const suyos = EDIFICIOS.filter((e) => !e.nucleo || colosalesDe(s.escenario).includes(e.id));
      const donde = de(s.escenario).flatMap((e) => e.vistas.filter((v) => v.id === "guerra" && v.donde.startsWith("Las guerras")));
      expect(donde.length, s.escenario).toBe(suyos.length);
      // Those that stand in both are one entry with two views.
      for (const e of de(s.escenario)) if (e.id.startsWith("guerra-")) expect(e.vistas.length, e.id).toBe(1);
    }
    expect(de("sabana").filter((e) => e.vistas.length === 2).map((e) => e.id).sort()).toEqual(["SAB-001", "SAB-002", "SAB-003", "SAB-004", "SAB-005", "SAB-006"]);
    expect(de("polo-dragon").filter((e) => e.vistas.length === 2).length).toBe(SITIOS_POLARES.length + 1);
  });

  it("guarda los que las nubes tenían antes de sus láminas (Berón 2027-01-01)", () => {
    const antes = de("reino").filter((e) => e.nombre.endsWith("(anterior)"));
    expect(antes).toHaveLength(12);
    for (const e of antes) expect(e.vistas[0]!.donde.startsWith("Las guerras"), e.id).toBe(false);
  });

  it("no deja fuera ningún modelo de edificio que esté en public/modelos/guerra", () => {
    const usados = new Set([...SANTUARIOS_GUERRA.flatMap((s) => Object.values(s.modelos)), ...FICHAS_EDIFICIOS.map((e) => e.id)]);
    const otros = /^(heroe|gente-|wendigo|gigante|quimera|abominacion|titan-|tiranosaurio-colosal|dragon|ichthyotitan)|mini/;
    const modelos = (readdirSync("public/modelos/guerra") as string[]).filter((f) => f.endsWith(".glb.gz")).map((f) => f.replace(".glb.gz", ""));
    expect(modelos.filter((m) => !otros.test(m) && !usados.has(m))).toEqual([]);
    for (const s of SITIOS_POLARES) expect(existsSync(`public/modelos/polar/${s.modelo}.glb.gz`), s.id).toBe(true);
  });
});
