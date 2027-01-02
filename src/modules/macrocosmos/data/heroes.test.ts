import { describe, expect, it } from "vitest";
import { SANTUARIOS_GUERRA } from "./santuarios-guerra";
import { PERSONAS_MODELADAS, modeloDePersona } from "../../../adapters/three/persona-modelo";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { edificio } from "./ejercito";
import { PARTIDA } from "./partida";
import type { Nivel } from "./ejercito";
import { FORMACION, HEROE, HUMANOS_HEROE, LECCIONES, NEVAEH, precioFormacion } from "./heroes";

describe("los humanos que pueden ser el héroe (Berón 2026-12-27: «podemos ofrecer a todos los humanos que tenemos»)", () => {
  const figura = (h: (typeof HUMANOS_HEROE)[number]) => h.figura ?? h.nombre;
  it("están todos los del santuario y Doménica, una vez cada uno, menos Nevaeh, que no se juega", () => {
    expect([...HUMANOS_HEROE].map(figura).sort()).toEqual([...STAFF.filter((x) => x !== "Nevaeh"), "Doménica"].sort());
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
    for (const { id } of [...HUMANOS_HEROE, NEVAEH]) for (const f of [`portada/cara-${id}.webp`, `modelos/guerra/heroe-${id}.glb.gz`, `modelos/guerra/heroe-${id}-agua.glb.gz`]) expect(hay).toContain(`/public/${f}`);
    // And the Wendigos', for their button.
    for (const { jefes } of SANTUARIOS_GUERRA) for (const { modelo } of jefes ?? []) expect(hay).toContain(`/public/portada/cara-${modelo}.webp`);
  });
  it("las formaciones de los edificios bastan para cada nivel hasta el 7, también a quien aprende más despacio; el 8 lo dan justas las de Nevaeh", () => {
    for (const a of FORMACION) expect(edificio(a.edificio), a.id).toBeDefined();
    expect(new Set([...FORMACION, ...LECCIONES].map((a) => a.id)).size).toBe(FORMACION.length + LECCIONES.length);
    const da = (as: typeof FORMACION) => as.reduce((s, a) => s + a.da, 0);
    const pide = HEROE.niveles.slice(1).map((x, i) => x - HEROE.niveles[i]!);
    for (const x of pide.slice(0, 6)) expect(da(FORMACION) * HEROE.ritmo).toBeGreaterThan(x);
    // With what one starts with, the second.
    expect(da(FORMACION.filter((a) => !a.grado && PARTIDA.inicio.edificios.some((e) => e === a.edificio))) * HEROE.ritmo).toBeGreaterThanOrEqual(pide[0]!);
    expect(da(LECCIONES)).toBe(pide[6]);
  });
  it("cada formación cuesta más cuanto mayor es el nivel", () => {
    for (const a of FORMACION) {
      const cs = ([1, 2, 3, 4, 5, 6] as Nivel[]).map((n) => precioFormacion(a, n));
      for (const [i, c] of cs.entries()) expect([c.energia! > (cs[i - 1]?.energia ?? 0), c.alimentos! >= (cs[i - 1]?.alimentos ?? 1)], a.id).toEqual([true, true]);
    }
  });
});
