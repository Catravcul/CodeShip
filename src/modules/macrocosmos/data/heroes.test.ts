import { describe, expect, it } from "vitest";
import { SANTUARIOS_GUERRA } from "./santuarios-guerra";
import { PERSONAS_MODELADAS, modeloDePersona } from "../../../adapters/three/persona-modelo";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { edificio } from "./ejercito";
import { FORMACION, HEROE, HUMANOS_HEROE } from "./heroes";

describe("los humanos que pueden ser el héroe (Berón 2026-12-27: «podemos ofrecer a todos los humanos que tenemos»)", () => {
  const figura = (h: (typeof HUMANOS_HEROE)[number]) => h.figura ?? h.nombre;
  it("están todos los del santuario y Doménica, una vez cada uno, y nadie más", () => {
    expect([...HUMANOS_HEROE].map(figura).sort()).toEqual([...STAFF, "Doménica"].sort());
    expect(new Set(HUMANOS_HEROE.map((h) => h.id)).size).toBe(HUMANOS_HEROE.length);
  });
  it("el id de quien tiene modelo es el de su modelo", () => {
    for (const h of HUMANOS_HEROE) {
      const m = modeloDePersona(figura(h));
      if (m) expect(h.id).toBe(m);
      else expect(PERSONAS_MODELADAS as readonly string[]).not.toContain(h.id);
    }
  });
  it("cada uno trae su cara para el selector y su figura ligera para el campo (tools/guerra/heroes.mjs)", () => {
    const hay = Object.keys(import.meta.glob(["/public/portada/cara-*.webp", "/public/modelos/guerra/heroe-*.glb.gz"]));
    for (const { id } of HUMANOS_HEROE) for (const f of [`portada/cara-${id}.webp`, `modelos/guerra/heroe-${id}.glb.gz`, `modelos/guerra/heroe-${id}-agua.glb.gz`]) expect(hay).toContain(`/public/${f}`);
    // And the Wendigos', for their button.
    for (const { jefes } of SANTUARIOS_GUERRA) for (const { modelo } of jefes ?? []) expect(hay).toContain(`/public/portada/cara-${modelo}.webp`);
  });
  it("cada actividad es de un edificio que existe; con todas no basta para el nivel 6: hacen falta los animales", () => {
    for (const a of FORMACION) expect(edificio(a.edificio), a.id).toBeDefined();
    expect(new Set(FORMACION.map((a) => a.id)).size).toBe(FORMACION.length);
    const total = FORMACION.reduce((s, a) => s + a.da, 0);
    expect(total).toBeLessThan(HEROE.niveles[5]);
    expect(total).toBeGreaterThan(HEROE.niveles[4]);
  });
});
