// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INSIGNIAS } from "@modules/insignias/data/insignias";
import { JEFES } from "@modules/jefes/data/jefes";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { CATASTROFES, FORMAS } from "@modules/macrocosmos/data/catastrofe";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { PERSONAS_CATALOGO } from "./adapters/three/personas-animaciones";
import { BESTIAS, CATALOGO_GUARDIANES, figuraWendigo, santuarioDe } from "./guardianes-catalogo";

/** Berón 2026-12-27: a section for guardians, insignias and Wendigos, each once and with its shapes as modes. */
describe("catálogo de guardianes, insignias y Wendigos", () => {
  const de = (parte: string) => CATALOGO_GUARDIANES.filter((e) => e.parte === parte);

  it("tiene a cada uno una sola vez, en un santuario del juego y con sus modos distintos", () => {
    expect(new Set(CATALOGO_GUARDIANES.map((e) => e.id)).size).toBe(CATALOGO_GUARDIANES.length);
    expect(new Set(CATALOGO_GUARDIANES.map((e) => `${e.nombre}|${e.escenario}`)).size).toBe(CATALOGO_GUARDIANES.length);
    for (const e of CATALOGO_GUARDIANES) {
      expect(santuarioDe(e.escenario), e.id).not.toBe(e.escenario);
      expect(e.modos.length, e.id).toBeGreaterThan(0);
      expect(new Set(e.modos.map((m) => m.id)).size, e.id).toBe(e.modos.length);
    }
  });

  it("tiene su miniatura", () => {
    for (const e of CATALOGO_GUARDIANES) if ("imagen" in e.mini) expect(existsSync(`public/portada/guardian-${e.mini.imagen}.webp`), e.id).toBe(true);
  });

  it("tiene al guardián de cada santuario que lo tiene", () => {
    for (const l of LEY_ESCENARIOS) expect(de("guardianes").filter((e) => e.escenario === l.escenario && e.clase === "Guardián").length, l.escenario).toBe(l.guardian ? 1 : 0);
  });

  it("tiene al guardián catástrofe natural de cada santuario que lo tiene, esté o no en las guerras, con sus dos formas como modos", () => {
    for (const s of CATASTROFES) {
      const e = de("guardianes").find((x) => x.id === `catastrofe-${s.escenario}`);
      expect(e?.modos.map((m) => m.id), s.escenario).toEqual(FORMAS);
    }
  });

  it("tiene todas las insignias, con lo que se les hizo y su fuente", () => {
    expect(de("insignias").map((e) => e.id)).toEqual(INSIGNIAS.map((i) => i.id));
    for (const e of de("insignias")) expect(e.historia?.fuentes.length, e.id).toBeGreaterThan(0);
  });

  it("tiene la quimera de cada santuario en guerra, con lo que le da cada animal", () => {
    expect(de("quimeras").map((e) => e.escenario).sort()).toEqual(SANTUARIOS_GUERRA.map((s) => s.escenario).sort());
    for (const e of de("quimeras")) for (const [k] of e.modos[0]!.datos) expect(k, e.id).not.toMatch(/^[a-z-]+$/);
  });

  it("tiene a cada Wendigo con sus dos formas, y ninguno sale también entre las personas", () => {
    expect(de("wendigos").map((e) => e.id)).toEqual(JEFES.map((j) => j.id));
    for (const e of de("wendigos")) expect(e.modos.map((m) => m.nombre), e.id).toEqual(["Normal", "Desatada"]);
    for (const j of JEFES) expect(figuraWendigo(j, "liberada") ?? BESTIAS[j.id], j.id).toBeDefined();
    for (const p of PERSONAS_CATALOGO) expect(p.rotulo).not.toMatch(/wendigo/i);
  });
});
